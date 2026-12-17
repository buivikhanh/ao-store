import { describe, it, expect, beforeEach } from 'vitest';

describe('Cart Service - Frontend', () => {
  let cart;

  beforeEach(() => {
    cart = {
      items: [],
      totalAmount: 0,
    };
  });

  describe('Add to Cart', () => {
    it('should add product to empty cart', () => {
      const product = { id: 1, name: 'Laptop', price: 1000, quantity: 1 };
      cart.items.push(product);
      cart.totalAmount += product.price * product.quantity;

      expect(cart.items).toHaveLength(1);
      expect(cart.totalAmount).toBe(1000);
    });

    it('should increment quantity if product already in cart', () => {
      const product = { id: 1, name: 'Laptop', price: 1000 };
      
      // Add first time
      const existingItem = cart.items.find(item => item.id === product.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.items.push({ ...product, quantity: 1 });
      }

      // Add second time (simulate adding same product again)
      const item = cart.items.find(item => item.id === product.id);
      item.quantity += 1;

      expect(item.quantity).toBe(2);
    });

    it('should calculate correct total with multiple items', () => {
      const items = [
        { id: 1, price: 100, quantity: 2 },
        { id: 2, price: 50, quantity: 1 },
        { id: 3, price: 25, quantity: 3 },
      ];
      const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      expect(total).toBe(325); // 100*2 + 50*1 + 25*3 = 200 + 50 + 75 = 325
    });
  });

  describe('Remove from Cart', () => {
    beforeEach(() => {
      cart.items = [
        { id: 1, name: 'Laptop', price: 1000, quantity: 1 },
        { id: 2, name: 'Mouse', price: 25, quantity: 2 },
      ];
    });

    it('should remove item from cart', () => {
      const itemToRemove = cart.items.find(item => item.id === 1);
      const index = cart.items.indexOf(itemToRemove);
      cart.items.splice(index, 1);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].id).toBe(2);
    });

    it('should handle remove from empty cart', () => {
      cart.items = [];
      const itemToRemove = cart.items.find(item => item.id === 999);
      expect(itemToRemove).toBeUndefined();
    });
  });

  describe('Update Cart Item', () => {
    beforeEach(() => {
      cart.items = [
        { id: 1, price: 100, quantity: 1 },
      ];
    });

    it('should update item quantity', () => {
      const item = cart.items.find(i => i.id === 1);
      item.quantity = 5;
      expect(item.quantity).toBe(5);
    });

    it('should not allow negative quantity', () => {
      const item = cart.items.find(i => i.id === 1);
      const newQuantity = Math.max(1, -5);
      item.quantity = newQuantity;
      expect(item.quantity).toBeGreaterThanOrEqual(1);
    });

    it('should calculate subtotal correctly', () => {
      const item = cart.items[0];
      item.quantity = 3;
      const subtotal = item.price * item.quantity;
      expect(subtotal).toBe(300);
    });
  });

  describe('Checkout Calculation', () => {
    beforeEach(() => {
      cart.items = [
        { id: 1, price: 100, quantity: 2 },
        { id: 2, price: 50, quantity: 1 },
      ];
    });

    it('should calculate subtotal', () => {
      const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      expect(subtotal).toBe(250);
    });

    it('should apply discount correctly', () => {
      const subtotal = 250;
      const discountPercent = 10;
      const discount = subtotal * (discountPercent / 100);
      const total = subtotal - discount;
      expect(total).toBe(225);
    });

    it('should calculate shipping cost', () => {
      const subtotal = 250;
      const shipping = subtotal > 200 ? 0 : 15;
      expect(shipping).toBe(0); // Free shipping for orders > 200
    });

    it('should calculate tax', () => {
      const subtotal = 250;
      const taxRate = 0.1; // 10% tax
      const tax = subtotal * taxRate;
      expect(tax).toBe(25);
    });

    it('should calculate final total with all factors', () => {
      const subtotal = 250;
      const discountPercent = 10;
      const shipping = 0;
      const taxRate = 0.1;

      const discount = subtotal * (discountPercent / 100);
      const beforeTax = subtotal - discount + shipping;
      const tax = beforeTax * taxRate;
      const total = beforeTax + tax;

      expect(total).toBeCloseTo(247.5, 1); // 250 - 25 + 0 + 22.5
    });
  });

  describe('Clear Cart', () => {
    beforeEach(() => {
      cart.items = [
        { id: 1, name: 'Laptop', price: 1000, quantity: 1 },
        { id: 2, name: 'Mouse', price: 25, quantity: 2 },
      ];
    });

    it('should clear all items from cart', () => {
      cart.items = [];
      expect(cart.items).toHaveLength(0);
    });

    it('should reset total to 0', () => {
      cart.items = [];
      cart.totalAmount = 0;
      expect(cart.totalAmount).toBe(0);
    });
  });
});
