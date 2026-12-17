import { describe, test, expect, beforeAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import { createTestApp } from '../helpers/mockDb.js';

const state = {};
let ctx;
let customerAuth;
let otherAuth;

const product = (overrides = {}) => ({
  id: 1,
  name: 'Gaming Laptop',
  sku: 'APS-1',
  price: 1000000,
  discount_price: 900000,
  stock_quantity: 5,
  is_active: 1,
  images: '[]',
  specifications: '{}',
  warranty_months: 12,
  ...overrides,
});

const address = {
  fullName: 'Nguyen Van A',
  phone: '0901234567',
  address: '123 Nguyen Hue',
  city: 'Quan 1',
  province: 'TP. HCM',
};

beforeAll(async () => {
  ctx = await createTestApp([
    [/^SELECT p\.\* FROM products p WHERE p\.id IN/, () => state.products],
    [/FROM promo_codes WHERE code = \?/, () => (state.promo ? [state.promo] : [])],
    [
      /^INSERT INTO orders/,
      (params) => {
        state.orderParams = params;
        return { insertId: 100 };
      },
    ],
    [
      /^INSERT INTO order_items/,
      (params) => {
        state.items.push(params);
        return {};
      },
    ],
    [
      /^UPDATE products SET stock_quantity = stock_quantity - \?/,
      (params) => {
        state.stockUpdates.push(params);
        return {};
      },
    ],
    [
      /^UPDATE promo_codes SET used_count = used_count \+ 1/,
      () => {
        state.promoUsed = true;
        return {};
      },
    ],
    [
      /^SELECT \* FROM orders WHERE id = \?/,
      ([id]) => (state.order && state.order.id === id ? [state.order] : []),
    ],
    [/FROM order_items oi JOIN products p/, () => state.itemRows || []],
    [/^SELECT \* FROM payments|^SELECT id FROM payments|FROM payments WHERE order_id/, () => []],
  ]);
  customerAuth = { Authorization: `Bearer ${ctx.addUser(1)}` };
  otherAuth = { Authorization: `Bearer ${ctx.addUser(2)}` };
});

beforeEach(() => {
  state.products = [product()];
  state.promo = null;
  state.items = [];
  state.stockUpdates = [];
  state.promoUsed = false;
  state.order = null;
  state.itemRows = [];
});

describe('POST /api/orders', () => {
  test('prices the order on the server, ignoring any client supplied price', async () => {
    state.order = {
      id: 100,
      user_id: 1,
      status: 'pending',
      total: 1800000,
      shipping_address: '{}',
      billing_address: '{}',
    };
    const res = await request(ctx.app)
      .post('/api/orders')
      .set(customerAuth)
      .send({
        items: [{ productId: 1, quantity: 2, price: 1 }],
        shippingAddress: address,
        shippingMethod: 'standard',
        paymentMethod: 'cod',
      });

    expect(res.status).toBe(201);
    // [userId, orderNumber, subtotal, shippingCost, tax, total, promoCode, discount, ...]
    const [userId, orderNumber, subtotal, shipping, tax, total, promoCode, discount] =
      state.orderParams;
    expect(userId).toBe(1);
    expect(orderNumber).toMatch(/^ORD-\d{8}-[0-9A-F]{6}$/);
    expect(subtotal).toBe(1800000);
    expect(shipping).toBe(0); // free above the threshold
    expect(tax).toBe(180000);
    expect(total).toBe(1980000);
    expect(promoCode).toBeNull();
    expect(discount).toBe(0);
    expect(state.items[0].slice(1)).toEqual([1, 2, 1000000, 900000]);
    expect(state.stockUpdates).toEqual([[2, 1]]);
  });

  test('applies a percentage promo code and counts its usage', async () => {
    state.promo = {
      id: 3,
      code: 'SALE10',
      is_active: 1,
      discount_type: 'percent',
      discount_value: 10,
      min_order_value: 0,
      max_discount: 500000,
      usage_limit: null,
      used_count: 0,
      starts_at: null,
      expires_at: null,
    };
    state.order = {
      id: 100,
      user_id: 1,
      status: 'pending',
      shipping_address: '{}',
      billing_address: '{}',
    };
    const res = await request(ctx.app)
      .post('/api/orders')
      .set(customerAuth)
      .send({
        items: [{ productId: 1, quantity: 2 }],
        shippingAddress: address,
        promoCode: 'sale10',
      });

    expect(res.status).toBe(201);
    expect(state.orderParams[6]).toBe('SALE10');
    expect(state.orderParams[7]).toBe(180000);
    expect(state.orderParams[5]).toBe(1800000); // 1.8M + 0 shipping + 180k tax - 180k discount
    expect(state.promoUsed).toBe(true);
  });

  test('rejects an expired promo code', async () => {
    state.promo = {
      id: 3,
      code: 'OLD',
      is_active: 1,
      discount_type: 'fixed',
      discount_value: 5000,
      min_order_value: 0,
      max_discount: null,
      usage_limit: null,
      used_count: 0,
      starts_at: null,
      expires_at: '2020-01-01 00:00:00',
    };
    const res = await request(ctx.app)
      .post('/api/orders')
      .set(customerAuth)
      .send({ items: [{ productId: 1, quantity: 1 }], shippingAddress: address, promoCode: 'OLD' });
    expect(res.status).toBe(400);
    expect(state.items).toHaveLength(0);
  });

  test('refuses to oversell stock', async () => {
    state.products = [product({ stock_quantity: 1 })];
    const res = await request(ctx.app)
      .post('/api/orders')
      .set(customerAuth)
      .send({ items: [{ productId: 1, quantity: 2 }], shippingAddress: address });
    expect(res.status).toBe(409);
    expect(state.stockUpdates).toHaveLength(0);
  });

  test('refuses inactive or missing products', async () => {
    state.products = [product({ is_active: 0 })];
    const res = await request(ctx.app)
      .post('/api/orders')
      .set(customerAuth)
      .send({ items: [{ productId: 1, quantity: 1 }], shippingAddress: address });
    expect(res.status).toBe(400);
  });

  test('requires a valid shipping address', async () => {
    const res = await request(ctx.app)
      .post('/api/orders')
      .set(customerAuth)
      .send({ items: [{ productId: 1, quantity: 1 }], shippingAddress: { fullName: 'A' } });
    expect(res.status).toBe(400);
  });
});

describe('order ownership', () => {
  test("a customer cannot read or cancel someone else's order", async () => {
    state.order = {
      id: 100,
      user_id: 1,
      status: 'pending',
      shipping_address: '{}',
      billing_address: '{}',
    };
    expect((await request(ctx.app).get('/api/orders/100').set(otherAuth)).status).toBe(403);
    expect((await request(ctx.app).delete('/api/orders/100').set(otherAuth)).status).toBe(403);
    expect((await request(ctx.app).get('/api/orders/100/invoice').set(otherAuth)).status).toBe(403);
  });

  test('payments can only be made by the order owner', async () => {
    state.order = {
      id: 100,
      user_id: 1,
      status: 'pending',
      payment_status: 'pending',
      total: 1000,
    };
    const res = await request(ctx.app)
      .post('/api/payments/process')
      .set(otherAuth)
      .send({ orderId: 100, method: 'card' });
    expect(res.status).toBe(403);
  });

  test('payment requests never accept or store card data', async () => {
    const res = await request(ctx.app)
      .post('/api/payments/process')
      .set(customerAuth)
      .send({ orderId: 100, method: 'card', cardNumber: '4111111111111111', cardCVC: '123' });
    // The unknown card fields are stripped by validation before reaching any query
    const serialized = JSON.stringify(ctx.calls);
    expect(serialized).not.toContain('4111111111111111');
    expect(serialized).not.toContain('"123"');
    expect([201, 404, 403]).toContain(res.status);
  });
});

describe('shipping and promo helpers', () => {
  test('lists shipping methods and estimates cost', async () => {
    const methods = await request(ctx.app).get('/api/shipping/methods');
    expect(methods.body.data.map((m) => m.id)).toEqual(['standard', 'express']);

    const estimate = await request(ctx.app)
      .get('/api/shipping/estimate')
      .query({ method: 'standard', subtotal: 100000 });
    expect(estimate.body.data.cost).toBe(30000);
    const free = await request(ctx.app)
      .get('/api/shipping/estimate')
      .query({ method: 'standard', subtotal: 600000 });
    expect(free.body.data.cost).toBe(0);
    const express = await request(ctx.app)
      .get('/api/shipping/estimate')
      .query({ method: 'express', subtotal: 600000 });
    expect(express.body.data.cost).toBe(50000);
  });

  test('validates promo codes', async () => {
    state.promo = {
      id: 1,
      code: 'WELCOME50K',
      is_active: 1,
      discount_type: 'fixed',
      discount_value: 50000,
      min_order_value: 500000,
      max_discount: null,
      usage_limit: null,
      used_count: 0,
      starts_at: null,
      expires_at: null,
    };
    const ok = await request(ctx.app)
      .post('/api/promo/validate')
      .send({ code: 'welcome50k', subtotal: 600000 });
    expect(ok.status).toBe(200);
    expect(ok.body.data.discount).toBe(50000);

    const tooSmall = await request(ctx.app)
      .post('/api/promo/validate')
      .send({ code: 'welcome50k', subtotal: 100000 });
    expect(tooSmall.status).toBe(400);

    state.promo = null;
    const unknown = await request(ctx.app)
      .post('/api/promo/validate')
      .send({ code: 'NOPE', subtotal: 600000 });
    expect(unknown.status).toBe(400);
  });
});
