import { executeQuery } from '../config/database.js';

const serialize = (row) => row && { ...row, is_active: Boolean(row.is_active) };

const STATUS_WHERE = {
  active: 'WHERE b.is_active = true',
  inactive: 'WHERE b.is_active = false',
  all: '',
};

export async function list(status = 'active') {
  const rows = await executeQuery(
    `SELECT b.id, b.name, b.logo_url, b.website, b.is_active, b.created_at,
       (SELECT COUNT(*) FROM products p WHERE p.brand_id = b.id AND p.is_active = true) AS product_count
     FROM brands b ${STATUS_WHERE[status] ?? STATUS_WHERE.active} ORDER BY b.name`
  );
  return rows.map(serialize);
}

export const findById = async (id) =>
  serialize((await executeQuery('SELECT * FROM brands WHERE id = ? LIMIT 1', [id]))[0]) || null;

export const countActiveProducts = async (id) => {
  const [{ total }] = await executeQuery(
    'SELECT COUNT(*) AS total FROM products WHERE brand_id = ? AND is_active = true',
    [id]
  );
  return total;
};

const COLUMNS = { name: 'name', logoUrl: 'logo_url', website: 'website', isActive: 'is_active' };

export async function create(data) {
  const entries = Object.entries(data).filter(([key]) => COLUMNS[key]);
  const columns = entries.map(([key]) => COLUMNS[key]);
  const result = await executeQuery(
    `INSERT INTO brands (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    entries.map(([, value]) => value)
  );
  return findById(result.insertId);
}

export async function update(id, data) {
  const entries = Object.entries(data).filter(([key]) => COLUMNS[key]);
  if (entries.length) {
    const sets = entries.map(([key]) => `${COLUMNS[key]} = ?`).join(', ');
    await executeQuery(`UPDATE brands SET ${sets} WHERE id = ?`, [
      ...entries.map(([, v]) => v),
      id,
    ]);
  }
  return findById(id);
}

export const deactivate = (id) =>
  executeQuery('UPDATE brands SET is_active = false WHERE id = ?', [id]);
