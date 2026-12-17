import { executeQuery } from '../config/database.js';

const serialize = (row) => row && { ...row, is_active: Boolean(row.is_active) };

export async function listAll(conn) {
  const rows = await executeQuery(
    'SELECT * FROM menu_items ORDER BY sort_order ASC, id ASC',
    [],
    conn
  );
  return rows.map(serialize);
}

export const findById = async (id, conn) =>
  serialize((await executeQuery('SELECT * FROM menu_items WHERE id = ? LIMIT 1', [id], conn))[0]) ||
  null;

export async function insert({ parentId, label, url, sortOrder, isActive }) {
  const result = await executeQuery(
    'INSERT INTO menu_items (parent_id, label, url, sort_order, is_active) VALUES (?, ?, ?, ?, ?)',
    [parentId ?? null, label, url || null, sortOrder, isActive ?? true]
  );
  return findById(result.insertId);
}

const COLUMNS = { parentId: 'parent_id', label: 'label', url: 'url', isActive: 'is_active' };

export async function update(id, changes) {
  const entries = Object.entries(changes).filter(([key]) => COLUMNS[key]);
  if (entries.length) {
    const sets = entries.map(([key]) => `${COLUMNS[key]} = ?`).join(', ');
    await executeQuery(`UPDATE menu_items SET ${sets} WHERE id = ?`, [
      ...entries.map(([key, value]) => (key === 'url' ? value || null : value)),
      id,
    ]);
  }
  return findById(id);
}

export const setSortOrder = (id, sortOrder, conn) =>
  executeQuery('UPDATE menu_items SET sort_order = ? WHERE id = ?', [sortOrder, id], conn);

// Children are removed by the ON DELETE CASCADE foreign key
export async function remove(id) {
  await executeQuery('DELETE FROM menu_items WHERE id = ?', [id]);
}
