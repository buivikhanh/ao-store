import { jest } from '@jest/globals';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
process.env.SMTP_HOST = '';

// Builds an in-memory stand-in for the MySQL layer. Handlers are [regex, fn(params, sql)] pairs,
// matched in order; the first match answers the query.
export async function createTestApp(handlers = []) {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  const users = {};
  const calls = [];
  const baseHandlers = [
    [
      /FROM user_sessions WHERE id = \? AND user_id = \? AND revoked_at IS NULL/,
      () => [{ id: 'sess' }],
    ],
    [/^SELECT \* FROM users WHERE id = \?/, ([id]) => (users[id] ? [users[id]] : [])],
  ];

  const executeQuery = jest.fn(async (sql, params = []) => {
    const normalized = sql.replace(/\s+/g, ' ').trim();
    calls.push({ sql: normalized, params });
    for (const [pattern, handler] of [...handlers, ...baseHandlers]) {
      if (pattern.test(normalized)) return handler(params, normalized);
    }
    throw new Error(`Unmocked SQL: ${normalized}`);
  });

  jest.unstable_mockModule('../../src/config/database.js', () => {
    const api = {
      initializeDatabase: jest.fn(),
      getPool: jest.fn(),
      executeQuery,
      withTransaction: async (work) => work({}),
    };
    return { ...api, default: api };
  });

  const { default: app } = await import('../../src/app.js');
  const { signAccessToken } = await import('../../src/utils/tokenManager.js');

  const addUser = (id, role = 'customer', extra = {}) => {
    users[id] = {
      id,
      email: `user${id}@example.com`,
      full_name: `User ${id}`,
      role,
      is_active: 1,
      password_hash: 'hash',
      ...extra,
    };
    return signAccessToken(users[id], 'sess');
  };

  return { app, executeQuery, calls, addUser };
}
