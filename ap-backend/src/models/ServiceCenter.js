import { executeQuery } from '../config/database.js';

const parseJson = (value, fallback) => {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const serialize = (row) =>
  row && {
    ...row,
    opening_hours: parseJson(row.opening_hours, {}),
    services: parseJson(row.services, []),
    is_active: Boolean(row.is_active),
  };

// Manager details are intentionally not exposed
const PUBLIC_COLUMNS =
  'sc.id, sc.name, sc.address, sc.city, sc.province, sc.postal_code, sc.latitude, sc.longitude, sc.phone, sc.email, sc.opening_hours, sc.services, sc.rating, sc.review_count, sc.is_active';

export async function list(filters, { limit, offset }, includeInactive = false) {
  const where = [];
  const params = [];
  if (!includeInactive) where.push('sc.is_active = true');
  if (filters.city) {
    where.push('sc.city = ?');
    params.push(filters.city);
  }
  if (filters.province) {
    where.push('sc.province = ?');
    params.push(filters.province);
  }
  if (filters.search) {
    const like = `%${filters.search.replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(sc.name LIKE ? OR sc.address LIKE ? OR sc.city LIKE ?)');
    params.push(like, like, like);
  }
  if (filters.minRating !== undefined) {
    where.push('sc.rating >= ?');
    params.push(filters.minRating);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const order = filters.sort === 'name' ? 'sc.name ASC' : 'sc.rating DESC, sc.review_count DESC';
  const [{ total }] = await executeQuery(
    `SELECT COUNT(*) AS total FROM service_centers sc ${whereSql}`,
    params
  );
  const rows = await executeQuery(
    `SELECT ${PUBLIC_COLUMNS} FROM service_centers sc ${whereSql} ORDER BY ${order} LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { rows: rows.map(serialize), total };
}

// Haversine distance in km
export async function listNear(latitude, longitude, radius, { limit, offset }) {
  const distance = `(6371 * ACOS(LEAST(1, COS(RADIANS(?)) * COS(RADIANS(sc.latitude)) * COS(RADIANS(sc.longitude) - RADIANS(?)) + SIN(RADIANS(?)) * SIN(RADIANS(sc.latitude)))))`;
  const rows = await executeQuery(
    `SELECT * FROM (
       SELECT ${PUBLIC_COLUMNS}, ${distance} AS distance_km
       FROM service_centers sc
       WHERE sc.is_active = true AND sc.latitude IS NOT NULL AND sc.longitude IS NOT NULL
     ) nearby WHERE distance_km <= ? ORDER BY distance_km ASC LIMIT ? OFFSET ?`,
    [latitude, longitude, latitude, radius, limit, offset]
  );
  return rows.map((row) => ({
    ...serialize(row),
    distance_km: Math.round(row.distance_km * 100) / 100,
  }));
}

export const findById = async (id, includeInactive = false, conn) =>
  serialize(
    (
      await executeQuery(
        `SELECT ${PUBLIC_COLUMNS} FROM service_centers sc WHERE sc.id = ? ${includeInactive ? '' : 'AND sc.is_active = true'} LIMIT 1`,
        [id],
        conn
      )
    )[0]
  ) || null;

const COLUMNS = {
  name: 'name',
  address: 'address',
  city: 'city',
  province: 'province',
  postalCode: 'postal_code',
  latitude: 'latitude',
  longitude: 'longitude',
  phone: 'phone',
  email: 'email',
  openingHours: 'opening_hours',
  services: 'services',
  managerId: 'manager_id',
  isActive: 'is_active',
};

const toDb = (key, value) =>
  key === 'openingHours' || key === 'services' ? JSON.stringify(value) : value;

export async function create(data) {
  const entries = Object.entries(data).filter(([key]) => COLUMNS[key]);
  const columns = entries.map(([key]) => COLUMNS[key]);
  const result = await executeQuery(
    `INSERT INTO service_centers (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    entries.map(([key, value]) => toDb(key, value))
  );
  return findById(result.insertId, true);
}

export async function update(id, data) {
  const entries = Object.entries(data).filter(([key]) => COLUMNS[key]);
  if (entries.length) {
    const sets = entries.map(([key]) => `${COLUMNS[key]} = ?`).join(', ');
    await executeQuery(`UPDATE service_centers SET ${sets} WHERE id = ?`, [
      ...entries.map(([key, value]) => toDb(key, value)),
      id,
    ]);
  }
  return findById(id, true);
}

export const deactivate = (id) =>
  executeQuery('UPDATE service_centers SET is_active = false WHERE id = ?', [id]);

export async function listReviews(centerId, { limit, offset }) {
  const [{ total }] = await executeQuery(
    'SELECT COUNT(*) AS total FROM service_center_reviews WHERE service_center_id = ?',
    [centerId]
  );
  const rows = await executeQuery(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.full_name AS user_name
     FROM service_center_reviews r JOIN users u ON u.id = r.user_id
     WHERE r.service_center_id = ? ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
    [centerId, limit, offset]
  );
  return { rows, total };
}

export async function hasCompletedRepair(centerId, userId) {
  const rows = await executeQuery(
    "SELECT id FROM repair_requests WHERE service_center_id = ? AND user_id = ? AND status = 'completed' LIMIT 1",
    [centerId, userId]
  );
  return rows.length > 0;
}

export async function addReview({ centerId, userId, repairId = null, rating, comment }, conn) {
  const result = await executeQuery(
    'INSERT INTO service_center_reviews (service_center_id, user_id, repair_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
    [centerId, userId, repairId, rating, comment || null],
    conn
  );
  await executeQuery(
    `UPDATE service_centers sc SET
       rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM service_center_reviews WHERE service_center_id = sc.id), 0),
       review_count = (SELECT COUNT(*) FROM service_center_reviews WHERE service_center_id = sc.id)
     WHERE sc.id = ?`,
    [centerId],
    conn
  );
  return result.insertId;
}
