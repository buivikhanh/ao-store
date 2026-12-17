import { describe, test, expect, beforeAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import { createTestApp } from '../helpers/mockDb.js';

const state = {};
let ctx;
let admin;
let customer;

const row = (overrides = {}) => ({
  id: 12,
  sku: 'SKU-12',
  name: 'Gaming Laptop',
  price: 1000000,
  discount_price: null,
  category_id: 2,
  stock_quantity: 5,
  images: '["https://example.com/a.jpg"]',
  specifications: '{"RAM":"16GB"}',
  is_active: 1,
  ...overrides,
});

beforeAll(async () => {
  ctx = await createTestApp([
    [/^SELECT \* FROM categories WHERE id = \?/, () => [{ id: 2, name: 'Laptop', is_active: 1 }]],
    [/^SELECT \* FROM brands WHERE id = \?/, () => [{ id: 3, name: 'ASUS', is_active: 1 }]],
    [/^SELECT COUNT\(\*\) AS total FROM products p/, () => [{ total: 1 }]],
    [
      /^SELECT p\.\*, c\.name AS category_name.* WHERE p\.id = \?/,
      () => (state.product ? [state.product] : []),
    ],
    [/^SELECT p\.\*, c\.name AS category_name/, () => [row()]],
    [
      /^INSERT INTO products/,
      (params) => {
        state.insert = params;
        state.product = row();
        return { insertId: 12 };
      },
    ],
    [
      /^UPDATE products SET is_active = false/,
      (params) => {
        state.deactivated = params;
        return {};
      },
    ],
    [
      /^UPDATE products SET/,
      (params) => {
        state.update = params;
        return {};
      },
    ],
  ]);
  admin = { Authorization: `Bearer ${ctx.addUser(1, 'admin')}` };
  customer = { Authorization: `Bearer ${ctx.addUser(2, 'customer')}` };
});

beforeEach(() => {
  state.product = row();
  state.insert = null;
  state.update = null;
  state.deactivated = null;
  ctx.calls.length = 0;
});

const valid = {
  sku: 'SKU-12',
  name: 'Gaming Laptop',
  price: 1000000,
  discountPrice: 900000,
  categoryId: 2,
  brandId: 3,
  stockQuantity: 5,
  warrantyMonths: 24,
  images: ['https://example.com/a.jpg'],
  specifications: { RAM: '16GB' },
};

describe('create product (admin)', () => {
  test('stores camelCase input in the right columns, with JSON columns serialized', async () => {
    const res = await request(ctx.app).post('/api/products').set(admin).send(valid);
    expect(res.status).toBe(201);
    const insert = ctx.calls.find((call) => call.sql.startsWith('INSERT INTO products'));
    expect(insert.sql).toContain('discount_price');
    expect(insert.sql).toContain('category_id');
    expect(insert.params).toContain('["https://example.com/a.jpg"]');
    expect(insert.params).toContain('{"RAM":"16GB"}');
    expect(res.body.data.images).toEqual(['https://example.com/a.jpg']);
  });

  test('rejects missing and invalid fields with field details', async () => {
    const res = await request(ctx.app)
      .post('/api/products')
      .set(admin)
      .send({ name: 'x', price: -5, categoryId: 'abc', images: ['not-a-url'] });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toEqual(
      expect.arrayContaining(['sku', 'price', 'categoryId', 'images.0'])
    );
    expect(state.insert).toBeNull();
  });

  test('rejects a discount that is not lower than the price', async () => {
    const res = await request(ctx.app)
      .post('/api/products')
      .set(admin)
      .send({ ...valid, discountPrice: 1000000 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/discountPrice/);
  });

  test('ignores unknown fields so rating/review_count cannot be forged', async () => {
    await request(ctx.app)
      .post('/api/products')
      .set(admin)
      .send({ ...valid, rating: 5, review_count: 999, id: 1 });
    const insert = ctx.calls.find((call) => call.sql.startsWith('INSERT INTO products'));
    expect(insert.sql).not.toContain('rating');
    expect(insert.sql).not.toContain('review_count');
  });

  test('customers cannot create, edit or delete products', async () => {
    expect((await request(ctx.app).post('/api/products').set(customer).send(valid)).status).toBe(
      403
    );
    expect(
      (await request(ctx.app).put('/api/products/12').set(customer).send({ name: 'Hack' })).status
    ).toBe(403);
    expect((await request(ctx.app).delete('/api/products/12').set(customer)).status).toBe(403);
  });
});

describe('update and delete product (admin)', () => {
  test('partial update changes only the given columns', async () => {
    const res = await request(ctx.app)
      .put('/api/products/12')
      .set(admin)
      .send({ stockQuantity: 9 });
    expect(res.status).toBe(200);
    const update = ctx.calls.find((call) =>
      call.sql.startsWith('UPDATE products SET stock_quantity')
    );
    expect(update.sql).toBe('UPDATE products SET stock_quantity = ? WHERE id = ?');
    expect(update.params).toEqual([9, 12]);
  });

  test('a discount is checked against the stored price', async () => {
    state.product = row({ price: 500000 });
    const res = await request(ctx.app)
      .put('/api/products/12')
      .set(admin)
      .send({ discountPrice: 600000 });
    expect(res.status).toBe(400);
    expect(state.update).toBeNull();
  });

  test('clearing the discount with null is allowed', async () => {
    state.product = row({ price: 500000, discount_price: 400000 });
    const res = await request(ctx.app)
      .put('/api/products/12')
      .set(admin)
      .send({ discountPrice: null });
    expect(res.status).toBe(200);
  });

  test('delete is a soft delete so orders and warranties keep their product', async () => {
    const res = await request(ctx.app).delete('/api/products/12').set(admin);
    expect(res.status).toBe(200);
    expect(state.deactivated).toEqual([12]);
    expect(ctx.calls.some((call) => /^DELETE FROM products/.test(call.sql))).toBe(false);
  });

  test('editing or deleting a missing product gives 404', async () => {
    state.product = null;
    expect(
      (await request(ctx.app).put('/api/products/999').set(admin).send({ name: 'Nope' })).status
    ).toBe(404);
    expect((await request(ctx.app).delete('/api/products/999').set(admin)).status).toBe(404);
  });
});

describe('visibility of hidden products', () => {
  const listSql = () =>
    ctx.calls.filter((call) => call.sql.startsWith('SELECT p.*, c.name AS category_name')).pop()
      .sql;

  test('the public list only shows active products, even if status=all is requested', async () => {
    await request(ctx.app).get('/api/products?status=all');
    expect(listSql()).toContain('p.is_active = true');
  });

  test('admins see active products by default and hidden ones on request', async () => {
    await request(ctx.app).get('/api/products').set(admin);
    expect(listSql()).toContain('p.is_active = true');

    await request(ctx.app).get('/api/products?status=inactive').set(admin);
    expect(listSql()).toContain('p.is_active = false');

    await request(ctx.app).get('/api/products?status=all').set(admin);
    expect(listSql()).not.toContain('is_active');
  });

  test('a hidden product detail page is 404 for the public and visible to admins', async () => {
    const find = ctx.calls;
    await request(ctx.app).get('/api/products/12');
    const publicQuery = find.filter((call) => call.sql.includes('WHERE p.id = ?')).pop();
    expect(publicQuery.sql).toContain('p.is_active = true');

    await request(ctx.app).get('/api/products/12').set(admin);
    const adminQuery = find.filter((call) => call.sql.includes('WHERE p.id = ?')).pop();
    expect(adminQuery.sql).not.toContain('is_active');
  });
});
