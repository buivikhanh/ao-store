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

const effectiveStatus = (row) =>
  row.status === 'active' && new Date(row.end_date) < new Date() ? 'expired' : row.status;

export const serializeWarranty = (row) => {
  if (!row) return null;
  const { product_images: productImages, product_name: name, product_sku: sku, ...rest } = row;
  return {
    ...rest,
    status: effectiveStatus(row),
    product: { id: row.product_id, name, sku, image: parseImages(productImages)[0] || null },
  };
};

const SELECT_WARRANTY = `
  SELECT w.*, p.name AS product_name, p.sku AS product_sku, p.images AS product_images, o.order_number
  FROM warranties w
  JOIN products p ON p.id = w.product_id
  JOIN orders o ON o.id = w.order_id`;

const STATUS_FILTERS = {
  active: "w.status = 'active' AND w.end_date >= NOW()",
  expired: "(w.status = 'expired' OR (w.status = 'active' AND w.end_date < NOW()))",
  claimed: "w.status = 'claimed'",
};

export async function list({ userId, status }, { limit, offset }) {
  const where = [];
  const params = [];
  if (userId) {
    where.push('w.user_id = ?');
    params.push(userId);
  }
  if (status) where.push(STATUS_FILTERS[status]);
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [{ total }] = await executeQuery(
    `SELECT COUNT(*) AS total FROM warranties w ${whereSql}`,
    params
  );
  const rows = await executeQuery(
    `${SELECT_WARRANTY} ${whereSql} ORDER BY w.end_date ASC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { rows: rows.map(serializeWarranty), total };
}

export async function findById(id, conn) {
  const rows = await executeQuery(`${SELECT_WARRANTY} WHERE w.id = ? LIMIT 1`, [id], conn);
  return serializeWarranty(rows[0]);
}

export const findForOrderProduct = async (orderId, productId, conn) =>
  (
    await executeQuery(
      'SELECT id FROM warranties WHERE order_id = ? AND product_id = ? LIMIT 1',
      [orderId, productId],
      conn
    )
  )[0] || null;

export async function create(
  { orderId, productId, userId, warrantyType, warrantyPeriod, coverage },
  conn
) {
  const result = await executeQuery(
    `INSERT INTO warranties (order_id, product_id, user_id, warranty_type, warranty_period, start_date, end_date, coverage)
     VALUES (?, ?, ?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? MONTH), ?)`,
    [orderId, productId, userId, warrantyType, warrantyPeriod, warrantyPeriod, coverage || null],
    conn
  );
  return findById(result.insertId, conn);
}

const COLUMNS = {
  warrantyType: 'warranty_type',
  status: 'status',
  endDate: 'end_date',
  coverage: 'coverage',
};

export async function update(id, changes) {
  const entries = Object.entries(changes).filter(([key]) => COLUMNS[key]);
  if (entries.length) {
    const sets = entries.map(([key]) => `${COLUMNS[key]} = ?`).join(', ');
    await executeQuery(`UPDATE warranties SET ${sets} WHERE id = ?`, [
      ...entries.map(([, v]) => v),
      id,
    ]);
  }
  return findById(id);
}

export const cancel = (id) =>
  executeQuery("UPDATE warranties SET status = 'expired', end_date = NOW() WHERE id = ?", [id]);

export const markClaimed = (id) =>
  executeQuery("UPDATE warranties SET status = 'claimed' WHERE id = ?", [id]);

// Claims
export async function createClaim({ warrantyId, userId, issueDescription }) {
  const result = await executeQuery(
    'INSERT INTO warranty_claims (warranty_id, user_id, issue_description) VALUES (?, ?, ?)',
    [warrantyId, userId, issueDescription]
  );
  return (await executeQuery('SELECT * FROM warranty_claims WHERE id = ?', [result.insertId]))[0];
}

export async function listClaims({ userId }, { limit, offset }) {
  const params = userId ? [userId] : [];
  const whereSql = userId ? 'WHERE c.user_id = ?' : '';
  const [{ total }] = await executeQuery(
    `SELECT COUNT(*) AS total FROM warranty_claims c ${whereSql}`,
    params
  );
  const rows = await executeQuery(
    `SELECT c.id, c.warranty_id, c.issue_description, c.status, c.repair_id, c.created_at,
            w.warranty_type, w.warranty_period, w.start_date, w.end_date, w.coverage, w.product_id,
            p.name AS product_name, p.sku AS product_sku, p.images AS product_images
     FROM warranty_claims c
     JOIN warranties w ON w.id = c.warranty_id
     JOIN products p ON p.id = w.product_id
     ${whereSql} ORDER BY c.created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return {
    rows: rows.map(
      ({ product_images: images, product_name: name, product_sku: sku, ...claim }) => ({
        ...claim,
        product: { id: claim.product_id, name, sku, image: parseImages(images)[0] || null },
      })
    ),
    total,
  };
}
