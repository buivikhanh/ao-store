import { describe, test, expect, beforeAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import { createTestApp } from '../helpers/mockDb.js';
import { slugify } from '../../src/utils/slug.js';

const state = {};
let ctx;
let admin;
let customer;

beforeAll(async () => {
  ctx = await createTestApp([
    [
      /^SELECT c\.id, c\.name, c\.slug.* FROM categories c/,
      (params, sql) => {
        state.listSql = sql;
        return [{ id: 1, name: 'Laptop', slug: 'laptop', is_active: 1, product_count: 3 }];
      },
    ],
    [
      /^SELECT b\.id, b\.name.* FROM brands b/,
      (params, sql) => {
        state.listSql = sql;
        return [{ id: 1, name: 'ASUS', is_active: 1, product_count: 2 }];
      },
    ],
    [/^SELECT \* FROM categories WHERE id = \?/, () => (state.category ? [state.category] : [])],
    [/^SELECT \* FROM brands WHERE id = \?/, () => (state.brand ? [state.brand] : [])],
    [
      /^SELECT COUNT\(\*\) AS total FROM products WHERE category_id/,
      () => [{ total: state.inUse }],
    ],
    [/^SELECT COUNT\(\*\) AS total FROM products WHERE brand_id/, () => [{ total: state.inUse }]],
    [
      /^INSERT INTO categories/,
      (params, sql) => {
        if (state.duplicate) throw Object.assign(new Error('dup'), { code: 'ER_DUP_ENTRY' });
        state.insert = { sql, params };
        state.category = { id: 9, name: params[0], slug: params[1], is_active: 1 };
        return { insertId: 9 };
      },
    ],
    [
      /^INSERT INTO brands/,
      (params, sql) => {
        state.insert = { sql, params };
        state.brand = { id: 8, name: params[0], is_active: 1 };
        return { insertId: 8 };
      },
    ],
    [
      /^UPDATE (categories|brands) SET is_active = false/,
      (params, sql) => {
        state.deactivated = sql;
        return {};
      },
    ],
    [
      /^UPDATE (categories|brands) SET/,
      (params, sql) => {
        state.update = { sql, params };
        return {};
      },
    ],
  ]);
  admin = { Authorization: `Bearer ${ctx.addUser(1, 'admin')}` };
  customer = { Authorization: `Bearer ${ctx.addUser(2, 'customer')}` };
});

beforeEach(() => {
  state.category = { id: 9, name: 'Laptop', slug: 'laptop', is_active: 1 };
  state.brand = { id: 8, name: 'ASUS', is_active: 1 };
  state.inUse = 0;
  state.duplicate = false;
  state.insert = null;
  state.update = null;
  state.deactivated = null;
});

describe('slugify', () => {
  test.each([
    ['Điện thoại - Tablet', 'dien-thoai-tablet'],
    ['PC - Máy tính bộ', 'pc-may-tinh-bo'],
    ['  Gaming   Gear!! ', 'gaming-gear'],
    ['Đồ chơi', 'do-choi'],
    ['???', ''],
  ])('%s -> %s', (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe.each([
  ['categories', { name: 'Máy tính bảng' }],
  ['brands', { name: 'Dell' }],
])('/api/%s management', (path, payload) => {
  test('anyone can list, but only active entries', async () => {
    const res = await request(ctx.app).get(`/api/${path}?status=all`);
    expect(res.status).toBe(200);
    expect(res.body.data[0].product_count).toBeGreaterThan(0);
    expect(state.listSql).toMatch(/WHERE [cb]\.is_active = true/);
  });

  test('admins can also list hidden entries', async () => {
    await request(ctx.app).get(`/api/${path}?status=all`).set(admin);
    expect(state.listSql).not.toMatch(/WHERE [cb]\.is_active/);
    await request(ctx.app).get(`/api/${path}?status=inactive`).set(admin);
    expect(state.listSql).toMatch(/WHERE [cb]\.is_active = false/);
  });

  test('customers and visitors cannot create, edit or delete', async () => {
    expect((await request(ctx.app).post(`/api/${path}`).send(payload)).status).toBe(401);
    for (const headers of [customer]) {
      expect((await request(ctx.app).post(`/api/${path}`).set(headers).send(payload)).status).toBe(
        403
      );
      expect((await request(ctx.app).put(`/api/${path}/9`).set(headers).send(payload)).status).toBe(
        403
      );
      expect((await request(ctx.app).delete(`/api/${path}/9`).set(headers)).status).toBe(403);
    }
  });

  test('validates input', async () => {
    expect((await request(ctx.app).post(`/api/${path}`).set(admin).send({})).status).toBe(400);
    const badUrl = await request(ctx.app)
      .post(`/api/${path}`)
      .set(admin)
      .send({ ...payload, [path === 'brands' ? 'website' : 'imageUrl']: 'not a url' });
    expect(badUrl.status).toBe(400);
    expect(state.insert).toBeNull();
  });

  test('update is partial and 404s for unknown ids', async () => {
    const ok = await request(ctx.app).put(`/api/${path}/9`).set(admin).send({ name: 'Renamed' });
    expect(ok.status).toBe(200);
    expect(state.update.params).toEqual(['Renamed', 9]);

    state.category = null;
    state.brand = null;
    expect(
      (await request(ctx.app).put(`/api/${path}/999`).set(admin).send({ name: 'Xy' })).status
    ).toBe(404);
  });

  test('delete is a soft delete', async () => {
    const res = await request(ctx.app).delete(`/api/${path}/9`).set(admin);
    expect(res.status).toBe(200);
    expect(state.deactivated).toContain(`UPDATE ${path} SET is_active = false`);
  });

  test('an entry used by visible products cannot be deleted or hidden', async () => {
    state.inUse = 4;
    const del = await request(ctx.app).delete(`/api/${path}/9`).set(admin);
    expect(del.status).toBe(409);
    expect(del.body.message).toMatch(/4 product/);
    const hide = await request(ctx.app).put(`/api/${path}/9`).set(admin).send({ isActive: false });
    expect(hide.status).toBe(409);
    expect(state.deactivated).toBeNull();
    expect(state.update).toBeNull();
  });

  test('an already hidden entry can be restored even if products reference it', async () => {
    state.category = { id: 9, name: 'Old', slug: 'old', is_active: 0 };
    state.brand = { id: 8, name: 'Old', is_active: 0 };
    state.inUse = 4;
    const res = await request(ctx.app).put(`/api/${path}/9`).set(admin).send({ isActive: true });
    expect(res.status).toBe(200);
  });
});

describe('categories', () => {
  test('the slug is generated from the Vietnamese name when omitted', async () => {
    const res = await request(ctx.app)
      .post('/api/categories')
      .set(admin)
      .send({ name: 'Máy tính bảng' });
    expect(res.status).toBe(201);
    expect(state.insert.params).toEqual(['Máy tính bảng', 'may-tinh-bang']);
  });

  test('a custom slug must be url-safe', async () => {
    const bad = await request(ctx.app)
      .post('/api/categories')
      .set(admin)
      .send({ name: 'Phụ kiện', slug: 'Bad Slug!' });
    expect(bad.status).toBe(400);
    const ok = await request(ctx.app)
      .post('/api/categories')
      .set(admin)
      .send({ name: 'Phụ kiện', slug: 'phu-kien-moi' });
    expect(ok.status).toBe(201);
    expect(state.insert.params[1]).toBe('phu-kien-moi');
  });

  test('a duplicate name or slug is a 409', async () => {
    state.duplicate = true;
    const res = await request(ctx.app).post('/api/categories').set(admin).send({ name: 'Laptop' });
    expect(res.status).toBe(409);
  });

  test('a name that cannot form a slug asks for one explicitly', async () => {
    const res = await request(ctx.app).post('/api/categories').set(admin).send({ name: '???' });
    expect(res.status).toBe(400);
  });
});

describe('brands', () => {
  test('creates a brand with logo and website', async () => {
    const res = await request(ctx.app)
      .post('/api/brands')
      .set(admin)
      .send({ name: 'Dell', website: 'https://dell.com', logoUrl: 'https://dell.com/logo.png' });
    expect(res.status).toBe(201);
    expect(state.insert.sql).toContain('INSERT INTO brands (name');
    expect(state.insert.sql).toMatch(/logo_url/);
    expect(state.insert.sql).toMatch(/website/);
    expect(state.insert.params).toEqual(
      expect.arrayContaining(['Dell', 'https://dell.com/logo.png', 'https://dell.com'])
    );
  });
});
