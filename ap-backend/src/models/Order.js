import crypto from 'crypto';
import { executeQuery } from '../config/database.js';

const parseJson = (value) => {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

export const serializeOrder = (row) =>
  row && {
    ...row,
    shipping_address: parseJson(row.shipping_address),
    billing_address: parseJson(row.billing_address),
  };

export function generateOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `ORD-${date}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export async function insert(order, conn) {
  const result = await executeQuery(
    `INSERT INTO orders (user_id, order_number, status, subtotal, shipping_cost, tax, total, promo_code,
       discount_amount, shipping_address, billing_address, shipping_method, payment_method, payment_status, notes)
     VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
    [
      order.userId,
      order.orderNumber,
      order.subtotal,
      order.shippingCost,
      order.tax,
      order.total,
      order.promoCode || null,
      order.discountAmount,
      JSON.stringify(order.shippingAddress),
      JSON.stringify(order.billingAddress),
      order.shippingMethod,
      order.paymentMethod,
      order.notes || null,
    ],
    conn
  );
  return result.insertId;
}

export const insertItem = (orderId, item, conn) =>
  executeQuery(
    'INSERT INTO order_items (order_id, product_id, quantity, price, discount_price) VALUES (?, ?, ?, ?, ?)',
    [orderId, item.productId, item.quantity, item.price, item.discountPrice ?? null],
    conn
  );

export async function findById(id, conn, lock = false) {
  const rows = await executeQuery(
    `SELECT * FROM orders WHERE id = ? LIMIT 1 ${lock ? 'FOR UPDATE' : ''}`,
    [id],
    conn
  );
  return serializeOrder(rows[0]) || null;
}

export const listItems = (orderId, conn) =>
  executeQuery(
    `SELECT oi.id, oi.product_id, oi.quantity, oi.price, oi.discount_price,
            p.name, p.sku, p.images, p.warranty_months
     FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?`,
    [orderId],
    conn
  );

export async function list({ userId, status }, { limit, offset }) {
  const where = [];
  const params = [];
  if (userId) {
    where.push('o.user_id = ?');
    params.push(userId);
  }
  if (status) {
    where.push('o.status = ?');
    params.push(status);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [{ total }] = await executeQuery(
    `SELECT COUNT(*) AS total FROM orders o ${whereSql}`,
    params
  );
  const rows = await executeQuery(
    `SELECT o.*, (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = o.id) AS item_count
     FROM orders o ${whereSql} ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { rows: rows.map(serializeOrder), total };
}

const UPDATABLE = {
  status: 'status',
  paymentStatus: 'payment_status',
  trackingNumber: 'tracking_number',
  notes: 'notes',
};

export async function update(id, changes, conn) {
  const entries = Object.entries(changes).filter(([key]) => UPDATABLE[key]);
  if (!entries.length) return;
  const sets = entries.map(([key]) => `${UPDATABLE[key]} = ?`).join(', ');
  await executeQuery(
    `UPDATE orders SET ${sets} WHERE id = ?`,
    [...entries.map(([, v]) => v), id],
    conn
  );
}

export const stats = async () => {
  const byStatus = await executeQuery(
    'SELECT status, COUNT(*) AS count FROM orders GROUP BY status'
  );
  const [totals] = await executeQuery(
    `SELECT COUNT(*) AS total_orders,
            COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total END), 0) AS revenue,
            COALESCE(SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 END), 0) AS orders_today
     FROM orders`
  );
  return {
    ...totals,
    by_status: Object.fromEntries(byStatus.map((row) => [row.status, row.count])),
  };
};
