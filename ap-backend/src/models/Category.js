import { executeQuery } from '../config/database.js';

const serialize = (row) => row && { ...row, is_active: Boolean(row.is_active) };

const STATUS_WHERE = {
  active: 'WHERE c.is_active = true',
  inactive: 'WHERE c.is_active = false',
  all: '',
};

export async function list(status = 'active') {
  const rows = await executeQuery(
    `SELECT c.id, c.name, c.slug, c.description, c.image_url, c.is_active, c.created_at,
       (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = true) AS product_count
     FROM categories c ${STATUS_WHERE[status] ?? STATUS_WHERE.active} ORDER BY c.name`
  );
  return rows.map(serialize);
}

export const findById = async (id) =>
  serialize((await executeQuery('SELECT * FROM categories WHERE id = ? LIMIT 1', [id]))[0]) || null;

export const countActiveProducts = async (id) => {
  const [{ total }] = await executeQuery(
    'SELECT COUNT(*) AS total FROM products WHERE category_id = ? AND is_active = true',
    [id]
  );
  return total;
};

const COLUMNS = {
  name: 'name',
  slug: 'slug',
  description: 'description',
  imageUrl: 'image_url',
  isActive: 'is_active',
};

export async function create(data) {
  const entries = Object.entries(data).filter(([key]) => COLUMNS[key]);
  const columns = entries.map(([key]) => COLUMNS[key]);
  const result = await executeQuery(
    `INSERT INTO categories (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    entries.map(([, value]) => value)
  );
  return findById(result.insertId);
}

export async function update(id, data) {
  const entries = Object.entries(data).filter(([key]) => COLUMNS[key]);
  if (entries.length) {
    const sets = entries.map(([key]) => `${COLUMNS[key]} = ?`).join(', ');
    await executeQuery(`UPDATE categories SET ${sets} WHERE id = ?`, [
      ...entries.map(([, v]) => v),
      id,
    ]);
  }
  return findById(id);
}

// Soft delete keeps existing products pointing at a valid row
export const deactivate = (id) =>
  executeQuery('UPDATE categories SET is_active = false WHERE id = ?', [id]);
