import { executeQuery } from '../config/database.js';

const SELECT_SERVICE = `
  SELECT rs.*, sc.name AS center_name, sc.phone AS center_phone, t.full_name AS technician_name
  FROM repair_services rs
  JOIN service_centers sc ON sc.id = rs.service_center_id
  LEFT JOIN users t ON t.id = rs.technician_id`;

const serialize = (row) =>
  row && {
    ...row,
    pickup_included: Boolean(row.pickup_included),
    delivery_included: Boolean(row.delivery_included),
  };

export const findLatest = async (repairId, conn) =>
  serialize(
    (
      await executeQuery(
        `${SELECT_SERVICE} WHERE rs.repair_id = ? ORDER BY rs.id DESC LIMIT 1`,
        [repairId],
        conn
      )
    )[0]
  ) || null;

export async function findActive(repairId, conn) {
  const rows = await executeQuery(
    `${SELECT_SERVICE} WHERE rs.repair_id = ? AND rs.status NOT IN ('cancelled', 'completed') ORDER BY rs.id DESC LIMIT 1`,
    [repairId],
    conn
  );
  return serialize(rows[0]) || null;
}

export async function insert(repairId, data, conn) {
  const result = await executeQuery(
    `INSERT INTO repair_services (repair_id, service_type, service_center_id, hired_at, pickup_included, delivery_included,
       pickup_address, delivery_address, pickup_scheduled_date, delivery_scheduled_date, notes)
     VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?)`,
    [
      repairId,
      data.serviceType || 'standard',
      data.serviceCenterId,
      Boolean(data.pickupIncluded),
      Boolean(data.deliveryIncluded),
      data.pickupAddress || null,
      data.deliveryAddress || null,
      data.pickupScheduledDate || null,
      data.deliveryScheduledDate || null,
      data.notes || null,
    ],
    conn
  );
  return result.insertId;
}

const COLUMNS = {
  serviceType: 'service_type',
  serviceCenterId: 'service_center_id',
  technicianId: 'technician_id',
  status: 'status',
  serviceCost: 'service_cost',
  estimatedCompletion: 'estimated_completion',
  notes: 'notes',
};

export async function update(id, changes, conn) {
  const entries = Object.entries(changes).filter(([key]) => COLUMNS[key]);
  if (!entries.length) return;
  const sets = entries.map(([key]) => `${COLUMNS[key]} = ?`).join(', ');
  await executeQuery(
    `UPDATE repair_services SET ${sets} WHERE id = ?`,
    [...entries.map(([, v]) => v), id],
    conn
  );
}

export const isAssignedTechnician = async (repairId, technicianId, conn) =>
  (
    await executeQuery(
      "SELECT id FROM repair_services WHERE repair_id = ? AND technician_id = ? AND status <> 'cancelled' LIMIT 1",
      [repairId, technicianId],
      conn
    )
  ).length > 0;
