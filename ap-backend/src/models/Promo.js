import { executeQuery } from '../config/database.js';

export const findByCode = async (code, conn, lock = false) =>
  (
    await executeQuery(
      `SELECT * FROM promo_codes WHERE code = ? LIMIT 1 ${lock ? 'FOR UPDATE' : ''}`,
      [code.toUpperCase()],
      conn
    )
  )[0] || null;

export const incrementUsage = (id, conn) =>
  executeQuery('UPDATE promo_codes SET used_count = used_count + 1 WHERE id = ?', [id], conn);

export const decrementUsage = (code, conn) =>
  executeQuery(
    'UPDATE promo_codes SET used_count = GREATEST(used_count - 1, 0) WHERE code = ?',
    [code],
    conn
  );
