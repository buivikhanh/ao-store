import { describe, test, expect, beforeAll } from '@jest/globals';
import request from 'supertest';
import { createTestApp } from '../helpers/mockDb.js';
import { hashPassword } from '../../src/utils/passwordHash.js';

const state = { emailRow: null, productRows: [] };
let ctx;

beforeAll(async () => {
  const passwordHash = await hashPassword('correct-password');
  state.emailRow = {
    id: 5,
    email: 'jane@example.com',
    password_hash: passwordHash,
    role: 'customer',
    is_active: 1,
    full_name: 'Jane',
  };

  ctx = await createTestApp([
    [
      /^SELECT \* FROM users WHERE email = \?/,
      ([email]) => (state.emailRow && state.emailRow.email === email ? [state.emailRow] : []),
    ],
    [/^INSERT INTO users/, () => ({ insertId: 9 })],
    [/^INSERT INTO user_sessions/, () => ({})],
    [/^SELECT COUNT\(\*\) AS total FROM products p/, () => [{ total: 25 }]],
    [/^SELECT p\.\*, c\.name AS category_name/, () => state.productRows],
    [/^SELECT COUNT\(\*\) AS total FROM warranty_claims/, () => [{ total: 0 }]],
    [/FROM warranty_claims c JOIN warranties/, () => []],
  ]);
});

describe('platform basics', () => {
  test('health check responds ok', async () => {
    const res = await request(ctx.app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('unknown endpoints return the standard error body', async () => {
    const res = await request(ctx.app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, code: 'NOT_FOUND' });
  });

  test('sets security headers', async () => {
    const res = await request(ctx.app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('malformed JSON is a 400, not a 500', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('authentication', () => {
  test('register rejects invalid input with field details', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ email: 'nope', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_INPUT');
    expect(res.body.details.map((d) => d.field)).toEqual(
      expect.arrayContaining(['email', 'password', 'fullName'])
    );
  });

  test('register creates an account, a session and returns a token without leaking the hash', async () => {
    ctx.addUser(9, 'customer', { email: 'new@example.com', full_name: 'New User' });
    const res = await request(ctx.app).post('/api/auth/register').send({
      email: 'New@Example.com',
      password: 'password123',
      fullName: 'New User',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({ id: 9, fullName: 'New User', role: 'customer' });
    expect(JSON.stringify(res.body)).not.toContain('password_hash');

    const insert = ctx.calls.find((call) => call.sql.startsWith('INSERT INTO users'));
    expect(insert.params[0]).toBe('new@example.com');
    expect(insert.params[1]).toMatch(/^\$2[aby]\$/);
    expect(insert.params).not.toContain('admin');
  });

  test('register rejects an email that is already taken', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ email: 'jane@example.com', password: 'password123', fullName: 'Jane Doe' });
    expect(res.status).toBe(409);
  });

  test('login fails with the same error for unknown email and wrong password', async () => {
    const unknown = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'ghost@example.com', password: 'whatever1' });
    const wrong = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'jane@example.com', password: 'wrong-password' });
    expect(unknown.status).toBe(401);
    expect(wrong.status).toBe(401);
    expect(unknown.body.code).toBe('INVALID_CREDENTIALS');
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  test('login returns a token that opens protected routes', async () => {
    ctx.addUser(5, 'customer', { email: 'jane@example.com', full_name: 'Jane' });
    const login = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'jane@example.com', password: 'correct-password' });
    expect(login.status).toBe(200);

    const profile = await request(ctx.app)
      .get('/api/user/profile')
      .set('Authorization', `Bearer ${login.body.data.token}`);
    expect(profile.status).toBe(200);
    expect(profile.body.data.email).toBe('jane@example.com');
  });
});

describe('access control', () => {
  test('protected routes require a token', async () => {
    for (const path of [
      '/api/user/profile',
      '/api/cart',
      '/api/orders',
      '/api/repairs',
      '/api/warranties',
    ]) {
      const res = await request(ctx.app).get(path);
      expect(res.status).toBe(401);
    }
  });

  test('a tampered token is rejected', async () => {
    const token = ctx.addUser(21);
    const res = await request(ctx.app).get('/api/cart').set('Authorization', `Bearer ${token}x`);
    expect(res.status).toBe(401);
  });

  test('customers cannot use admin endpoints', async () => {
    const token = ctx.addUser(22, 'customer');
    const auth = { Authorization: `Bearer ${token}` };
    expect((await request(ctx.app).post('/api/products').set(auth).send({})).status).toBe(403);
    expect((await request(ctx.app).delete('/api/products/1').set(auth)).status).toBe(403);
    expect((await request(ctx.app).get('/api/repairs/admin/stats').set(auth)).status).toBe(403);
    expect((await request(ctx.app).put('/api/repairs/1/assign').set(auth).send({})).status).toBe(
      403
    );
    expect((await request(ctx.app).get('/api/orders/admin/stats').set(auth)).status).toBe(403);
  });
});

describe('products', () => {
  test('lists products with filters, pagination and a standard envelope', async () => {
    state.productRows = [
      {
        id: 1,
        name: 'Laptop',
        price: 100,
        images: '["a.jpg"]',
        specifications: '{}',
        is_active: 1,
      },
    ];
    const res = await request(ctx.app).get(
      '/api/products?category=laptop&minPrice=100&inStock=true&page=2&limit=10&sort=price_asc'
    );

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0]).toMatchObject({ id: 1, images: ['a.jpg'] });
    expect(res.body.pagination).toEqual({ page: 2, limit: 10, total: 25, totalPages: 3 });

    const query = ctx.calls
      .filter((call) => call.sql.startsWith('SELECT p.*, c.name AS category_name'))
      .pop();
    expect(query.sql).toContain('c.slug = ?');
    expect(query.sql).toContain('p.stock_quantity > 0');
    expect(query.sql).toContain('ORDER BY COALESCE(p.discount_price, p.price) ASC');
    expect(query.params).toEqual(['laptop', 100, 10, 10]);
  });

  test('search terms are passed as parameters, never concatenated into SQL', async () => {
    const attack = "'; DROP TABLE products; --";
    await request(ctx.app).get('/api/products').query({ search: attack });
    const query = ctx.calls
      .filter((call) => call.sql.startsWith('SELECT p.*, c.name AS category_name'))
      .pop();
    expect(query.sql).not.toContain('DROP TABLE');
    expect(query.params).toContain(`%${attack}%`);
  });

  test('rejects invalid query values', async () => {
    const res = await request(ctx.app).get('/api/products?sort=hack&limit=1000');
    expect(res.status).toBe(400);
  });
});

describe('route ordering', () => {
  test('fixed paths are not captured by /:id', async () => {
    const token = ctx.addUser(31);
    const claims = await request(ctx.app)
      .get('/api/warranties/claims')
      .set('Authorization', `Bearer ${token}`);
    expect(claims.status).not.toBe(400);
    const near = await request(ctx.app).get('/api/service-centers/near');
    expect(near.status).toBe(400); // validated as /near (coordinates required), not treated as id "near"
    expect(JSON.stringify(near.body.details)).toContain('latitude');
  });
});
