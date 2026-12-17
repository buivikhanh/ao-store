import crypto from 'crypto';
import { executeQuery } from '../config/database.js';

export const generateTransactionId = () =>
  `TXN-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

export async function create(
  { userId, orderId = null, repairId = null, amount, method, status },
  conn
) {
  const result = await executeQuery(
    'INSERT INTO payments (user_id, order_id, repair_id, amount, method, status, transaction_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [userId, orderId, repairId, amount, method, status, generateTransactionId()],
    conn
  );
  return findById(result.insertId, conn);
}

export const findById = async (id, conn) =>
  (await executeQuery('SELECT * FROM payments WHERE id = ?', [id], conn))[0] || null;

export const findPaidForRepair = async (repairId, conn) =>
  (
    await executeQuery(
      "SELECT * FROM payments WHERE repair_id = ? AND status IN ('paid', 'pending') LIMIT 1",
      [repairId],
      conn
    )
  )[0] || null;

export const findActiveForOrder = async (orderId, conn) =>
  (
    await executeQuery(
      "SELECT * FROM payments WHERE order_id = ? AND status IN ('paid', 'pending') LIMIT 1",
      [orderId],
      conn
    )
  )[0] || null;

export const setStatusForOrder = (orderId, status, conn) =>
  executeQuery(
    "UPDATE payments SET status = ? WHERE order_id = ? AND status <> 'failed'",
    [status, orderId],
    conn
  );

export const setStatusForRepair = (repairId, status, conn) =>
  executeQuery(
    "UPDATE payments SET status = ? WHERE repair_id = ? AND status <> 'failed'",
    [status, repairId],
    conn
  );
