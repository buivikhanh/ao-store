import { executeQuery } from '../config/database.js';

export const serializeUser = (row) =>
  row && {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    role: row.role,
    emailVerified: Boolean(row.email_verified),
    isActive: Boolean(row.is_active),
    twoFactorEnabled: Boolean(row.two_factor_enabled),
    createdAt: row.created_at,
  };

export const findById = async (id, conn) =>
  (await executeQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [id], conn))[0] || null;

export const findByEmail = async (email, conn) =>
  (await executeQuery('SELECT * FROM users WHERE email = ? LIMIT 1', [email], conn))[0] || null;

export async function create({ email, passwordHash, fullName, phone, role = 'customer' }) {
  const result = await executeQuery(
    'INSERT INTO users (email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?)',
    [email, passwordHash, fullName, phone || null, role]
  );
  return findById(result.insertId);
}

const PROFILE_COLUMNS = {
  fullName: 'full_name',
  phone: 'phone',
  avatarUrl: 'avatar_url',
  dateOfBirth: 'date_of_birth',
  gender: 'gender',
};

export async function updateProfile(id, changes) {
  const entries = Object.entries(changes).filter(([key]) => PROFILE_COLUMNS[key]);
  if (entries.length) {
    const sets = entries.map(([key]) => `${PROFILE_COLUMNS[key]} = ?`).join(', ');
    await executeQuery(`UPDATE users SET ${sets} WHERE id = ?`, [...entries.map(([, v]) => v), id]);
  }
  return findById(id);
}

export const updatePassword = (id, passwordHash) =>
  executeQuery('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);

export const markEmailVerified = (id) =>
  executeQuery('UPDATE users SET email_verified = true WHERE id = ?', [id]);

export const listByRole = (role) =>
  executeQuery('SELECT * FROM users WHERE role = ? AND is_active = true', [role]);

export async function listForAdmin({ role, status, search }, { limit, offset }) {
  const where = [];
  const params = [];
  if (role === 'staff-roles') {
    where.push("role <> 'customer'");
  } else if (role) {
    where.push('role = ?');
    params.push(role);
  }
  if (status) where.push(status === 'active' ? 'is_active = true' : 'is_active = false');
  if (search) {
    const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(full_name LIKE ? OR email LIKE ?)');
    params.push(like, like);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [{ total }] = await executeQuery(`SELECT COUNT(*) AS total FROM users ${whereSql}`, params);
  const rows = await executeQuery(
    `SELECT * FROM users ${whereSql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { rows, total };
}

export async function countActiveAdmins() {
  const [{ total }] = await executeQuery(
    "SELECT COUNT(*) AS total FROM users WHERE role = 'admin' AND is_active = true"
  );
  return total;
}

export async function adminUpdate(id, { role, isActive, fullName, phone }) {
  const sets = [];
  const params = [];
  if (role !== undefined) {
    sets.push('role = ?');
    params.push(role);
  }
  if (isActive !== undefined) {
    sets.push('is_active = ?');
    params.push(isActive);
  }
  if (fullName !== undefined) {
    sets.push('full_name = ?');
    params.push(fullName);
  }
  if (phone !== undefined) {
    sets.push('phone = ?');
    params.push(phone);
  }
  if (sets.length)
    await executeQuery(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
  return findById(id);
}

// Sessions
export const createSession = (id, userId, userAgent, ip) =>
  executeQuery(
    'INSERT INTO user_sessions (id, user_id, user_agent, ip_address) VALUES (?, ?, ?, ?)',
    [id, userId, userAgent ? String(userAgent).slice(0, 500) : null, ip || null]
  );

export async function isSessionActive(sessionId, userId) {
  const rows = await executeQuery(
    'SELECT id FROM user_sessions WHERE id = ? AND user_id = ? AND revoked_at IS NULL LIMIT 1',
    [sessionId, userId]
  );
  return rows.length > 0;
}

export const listSessions = (userId) =>
  executeQuery(
    'SELECT id, user_agent, ip_address, created_at, last_active_at FROM user_sessions WHERE user_id = ? AND revoked_at IS NULL ORDER BY last_active_at DESC',
    [userId]
  );

export async function revokeSession(sessionId, userId) {
  const result = await executeQuery(
    'UPDATE user_sessions SET revoked_at = NOW() WHERE id = ? AND user_id = ? AND revoked_at IS NULL',
    [sessionId, userId]
  );
  return result.affectedRows > 0;
}

export const revokeOtherSessions = (userId, keepSessionId) =>
  executeQuery(
    'UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND id <> ? AND revoked_at IS NULL',
    [userId, keepSessionId || '']
  );

export const touchSession = (sessionId) =>
  executeQuery('UPDATE user_sessions SET last_active_at = NOW() WHERE id = ?', [sessionId]);

// Addresses
export const listAddresses = (userId) =>
  executeQuery('SELECT * FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', [
    userId,
  ]);

export const findAddress = async (id, userId) =>
  (
    await executeQuery('SELECT * FROM user_addresses WHERE id = ? AND user_id = ?', [id, userId])
  )[0] || null;

const ADDRESS_COLUMNS = {
  fullName: 'full_name',
  phone: 'phone',
  address: 'address',
  city: 'city',
  province: 'province',
  postalCode: 'postal_code',
  isDefault: 'is_default',
};

export async function saveAddress(userId, data, addressId = null) {
  const entries = Object.entries(data).filter(([key]) => ADDRESS_COLUMNS[key]);
  if (data.isDefault) {
    await executeQuery('UPDATE user_addresses SET is_default = false WHERE user_id = ?', [userId]);
  }
  if (addressId) {
    const sets = entries.map(([key]) => `${ADDRESS_COLUMNS[key]} = ?`).join(', ');
    await executeQuery(`UPDATE user_addresses SET ${sets} WHERE id = ? AND user_id = ?`, [
      ...entries.map(([, v]) => v),
      addressId,
      userId,
    ]);
    return findAddress(addressId, userId);
  }
  const columns = ['user_id', ...entries.map(([key]) => ADDRESS_COLUMNS[key])];
  const result = await executeQuery(
    `INSERT INTO user_addresses (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    [userId, ...entries.map(([, v]) => v)]
  );
  return findAddress(result.insertId, userId);
}

export async function deleteAddress(id, userId) {
  const result = await executeQuery('DELETE FROM user_addresses WHERE id = ? AND user_id = ?', [
    id,
    userId,
  ]);
  return result.affectedRows > 0;
}

// Payment methods (only masked data is stored, never full card numbers)
export const listPaymentMethods = (userId) =>
  executeQuery(
    'SELECT * FROM user_payment_methods WHERE user_id = ? ORDER BY is_default DESC, id DESC',
    [userId]
  );

export async function addPaymentMethod(userId, data) {
  if (data.isDefault) {
    await executeQuery('UPDATE user_payment_methods SET is_default = false WHERE user_id = ?', [
      userId,
    ]);
  }
  const result = await executeQuery(
    'INSERT INTO user_payment_methods (user_id, type, provider, holder_name, last4, expiry_month, expiry_year, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      userId,
      data.type,
      data.provider || null,
      data.holderName || null,
      data.last4 || null,
      data.expiryMonth || null,
      data.expiryYear || null,
      Boolean(data.isDefault),
    ]
  );
  return (
    await executeQuery('SELECT * FROM user_payment_methods WHERE id = ?', [result.insertId])
  )[0];
}

export async function deletePaymentMethod(id, userId) {
  const result = await executeQuery(
    'DELETE FROM user_payment_methods WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
}
