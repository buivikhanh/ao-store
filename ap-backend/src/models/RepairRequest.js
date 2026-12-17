import { executeQuery } from '../config/database.js';

const parseImages = (images) => {
  if (typeof images === 'string') {
    try {
      return JSON.parse(images);
    } catch {
      return [];
    }
  }
  return images || [];
};

// encrypted_data never leaves the model layer: services decrypt it only for authorized viewers
export function serializeRepair(row) {
  if (!row) return null;
  const {
    encrypted_data: _encrypted,
    product_name: name,
    product_sku: sku,
    product_images: productImages,
    center_name: centerName,
    center_address: centerAddress,
    center_city: centerCity,
    center_phone: centerPhone,
    payment_state: paymentState,
    ...rest
  } = row;
  return {
    ...rest,
    images: parseImages(row.images),
    is_encrypted: Boolean(row.is_encrypted),
    repair_type: row.service_center_id ? 'service-center' : 'self-repair',
    payment_status: paymentState || 'unpaid',
    product: { id: row.product_id, name, sku, image: parseImages(productImages)[0] || null },
    service_center: row.service_center_id
      ? {
          id: row.service_center_id,
          name: centerName,
          address: centerAddress,
          city: centerCity,
          phone: centerPhone,
        }
      : null,
  };
}

const SELECT_REPAIR = `
  SELECT r.*, p.name AS product_name, p.sku AS product_sku, p.images AS product_images,
         sc.name AS center_name, sc.address AS center_address, sc.city AS center_city, sc.phone AS center_phone,
         (SELECT pay.status FROM payments pay WHERE pay.repair_id = r.id AND pay.status IN ('paid', 'pending')
          ORDER BY pay.id DESC LIMIT 1) AS payment_state
  FROM repair_requests r
  JOIN products p ON p.id = r.product_id
  LEFT JOIN service_centers sc ON sc.id = r.service_center_id`;

export async function list(filters, { limit, offset }) {
  const where = [];
  const params = [];
  if (filters.userId) {
    where.push('r.user_id = ?');
    params.push(filters.userId);
  }
  if (filters.status) {
    where.push('r.status = ?');
    params.push(filters.status);
  }
  if (filters.repairType === 'self-repair') where.push('r.service_center_id IS NULL');
  if (filters.repairType === 'service-center') where.push('r.service_center_id IS NOT NULL');
  if (filters.technicianId) {
    where.push(
      "EXISTS (SELECT 1 FROM repair_services rs WHERE rs.repair_id = r.id AND rs.technician_id = ? AND rs.status <> 'cancelled')"
    );
    params.push(filters.technicianId);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [{ total }] = await executeQuery(
    `SELECT COUNT(*) AS total FROM repair_requests r ${whereSql}`,
    params
  );
  const rows = await executeQuery(
    `${SELECT_REPAIR} ${whereSql} ORDER BY r.created_at DESC, r.id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { rows: rows.map(serializeRepair), total };
}

// Raw row (including encrypted_data) for services that need it
export const findRaw = async (id, conn, lock = false) =>
  (
    await executeQuery(
      `SELECT * FROM repair_requests WHERE id = ? LIMIT 1 ${lock ? 'FOR UPDATE' : ''}`,
      [id],
      conn
    )
  )[0] || null;

export const findById = async (id, conn) =>
  serializeRepair((await executeQuery(`${SELECT_REPAIR} WHERE r.id = ? LIMIT 1`, [id], conn))[0]);

export async function insert(data, conn) {
  const result = await executeQuery(
    `INSERT INTO repair_requests (user_id, warranty_id, order_id, product_id, service_center_id, issue_description,
       issue_category, images, priority, is_encrypted, encrypted_data)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, true, ?)`,
    [
      data.userId,
      data.warrantyId || null,
      data.orderId,
      data.productId,
      data.serviceCenterId || null,
      data.issueDescription,
      data.issueCategory,
      JSON.stringify(data.images || []),
      data.priority,
      data.encryptedData,
    ],
    conn
  );
  return result.insertId;
}

const COLUMNS = {
  issueDescription: 'issue_description',
  issueCategory: 'issue_category',
  images: 'images',
  priority: 'priority',
  repairNotes: 'repair_notes',
  status: 'status',
  estimatedCompletionDate: 'estimated_completion_date',
  actualCompletionDate: 'actual_completion_date',
  repairCost: 'repair_cost',
  serviceCenterId: 'service_center_id',
  encryptedData: 'encrypted_data',
};

export async function update(id, changes, conn) {
  const entries = Object.entries(changes).filter(([key]) => COLUMNS[key]);
  if (!entries.length) return;
  const sets = entries.map(([key]) => `${COLUMNS[key]} = ?`).join(', ');
  await executeQuery(
    `UPDATE repair_requests SET ${sets} WHERE id = ?`,
    [...entries.map(([key, value]) => (key === 'images' ? JSON.stringify(value) : value)), id],
    conn
  );
}

export const stats = async () => {
  const byStatus = await executeQuery(
    'SELECT status, COUNT(*) AS count FROM repair_requests GROUP BY status'
  );
  const [totals] = await executeQuery(
    `SELECT COUNT(*) AS total_repairs,
            SUM(service_center_id IS NULL) AS self_repairs,
            SUM(service_center_id IS NOT NULL) AS service_center_repairs,
            COALESCE(SUM(CASE WHEN status = 'completed' THEN repair_cost END), 0) AS completed_revenue
     FROM repair_requests`
  );
  const counts = Object.fromEntries(byStatus.map((row) => [row.status, row.count]));
  return {
    total_repairs: totals.total_repairs,
    self_repairs: Number(totals.self_repairs) || 0,
    service_center_repairs: Number(totals.service_center_repairs) || 0,
    completed_revenue: totals.completed_revenue,
    pending: counts.pending || 0,
    accepted: counts.accepted || 0,
    in_progress: counts.in_progress || 0,
    completed: counts.completed || 0,
    rejected: counts.rejected || 0,
  };
};

// Items the user bought that can be sent for repair
export const listEligibleItems = (userId) =>
  executeQuery(
    `SELECT o.id AS order_id, o.order_number, p.id AS product_id, p.name, p.sku,
            w.id AS warranty_id, w.end_date AS warranty_end_date
     FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     JOIN products p ON p.id = oi.product_id
     LEFT JOIN warranties w ON w.order_id = o.id AND w.product_id = p.id
     WHERE o.user_id = ? AND o.status <> 'cancelled'
     ORDER BY o.created_at DESC, p.name`,
    [userId]
  );

export const findOrderItem = async (orderId, productId, conn) =>
  (
    await executeQuery(
      `SELECT o.id AS order_id, o.user_id, oi.product_id FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       WHERE o.id = ? AND oi.product_id = ? AND o.status <> 'cancelled' LIMIT 1`,
      [orderId, productId],
      conn
    )
  )[0] || null;

// Timeline
export const addTimeline = (repairId, { statusChange, description, notes, updatedBy }, conn) =>
  executeQuery(
    'INSERT INTO repair_timelines (repair_id, status_change, description, notes, updated_by) VALUES (?, ?, ?, ?, ?)',
    [repairId, statusChange, description || null, notes || null, updatedBy || null],
    conn
  );

export const listTimeline = (repairId) =>
  executeQuery(
    'SELECT id, repair_id, status_change, description, notes, updated_by, created_at FROM repair_timelines WHERE repair_id = ? ORDER BY created_at ASC, id ASC',
    [repairId]
  );

// Privacy audit log
export const logPrivacyAccess = (
  { repairId, userId, action, accessedBy, role, fields, ip, userAgent },
  conn
) =>
  executeQuery(
    `INSERT INTO privacy_logs (repair_id, user_id, action, accessed_by_user_id, accessed_by_role, field_accessed, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      repairId,
      userId,
      action,
      accessedBy || null,
      role,
      JSON.stringify(fields),
      ip || null,
      userAgent ? String(userAgent).slice(0, 500) : null,
    ],
    conn
  );
