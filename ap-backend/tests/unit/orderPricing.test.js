import { describe, test, expect } from '@jest/globals';
import {
  calculateShipping,
  calculateTotals,
  calculatePromoDiscount,
} from '../../src/services/orderService.js';

const promo = (overrides = {}) => ({
  is_active: 1,
  discount_type: 'percent',
  discount_value: 10,
  min_order_value: 0,
  max_discount: null,
  usage_limit: null,
  used_count: 0,
  starts_at: null,
  expires_at: null,
  ...overrides,
});

describe('shipping and totals', () => {
  test('standard shipping is free only above 500,000', () => {
    expect(calculateShipping('standard', 500000)).toBe(30000);
    expect(calculateShipping('standard', 500001)).toBe(0);
    expect(calculateShipping('express', 9000000)).toBe(50000);
  });

  test('total = subtotal + shipping + 10% tax - discount', () => {
    expect(
      calculateTotals({ subtotal: 200000, shippingMethod: 'standard', discount: 10000 })
    ).toEqual({
      subtotal: 200000,
      shippingCost: 30000,
      tax: 20000,
      discountAmount: 10000,
      total: 240000,
    });
  });

  test('total never goes below zero', () => {
    expect(
      calculateTotals({ subtotal: 1000, shippingMethod: 'standard', discount: 1000 }).total
    ).toBeGreaterThanOrEqual(0);
  });
});

describe('promo codes', () => {
  test('percent discounts respect the maximum', () => {
    expect(calculatePromoDiscount(promo({ max_discount: 50000 }), 1000000)).toBe(50000);
    expect(calculatePromoDiscount(promo(), 1000000)).toBe(100000);
  });

  test('fixed discounts never exceed the subtotal', () => {
    expect(
      calculatePromoDiscount(promo({ discount_type: 'fixed', discount_value: 500000 }), 200000)
    ).toBe(200000);
  });

  test.each([
    ['missing', null],
    ['inactive', promo({ is_active: 0 })],
    ['expired', promo({ expires_at: '2020-01-01' })],
    ['not started', promo({ starts_at: '2999-01-01' })],
    ['used up', promo({ usage_limit: 5, used_count: 5 })],
    ['below minimum', promo({ min_order_value: 1000000 })],
  ])('rejects %s codes', (_label, code) => {
    expect(() => calculatePromoDiscount(code, 100000)).toThrow();
  });
});
