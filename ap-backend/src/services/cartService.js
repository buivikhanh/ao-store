import * as Cart from '../models/Cart.js';
import * as Product from '../models/Product.js';
import { badRequest, notFound } from '../utils/errors.js';

const summarize = (items) => ({
  items,
  item_count: items.reduce((sum, item) => sum + item.quantity, 0),
  subtotal: items.reduce((sum, item) => sum + item.line_total, 0),
});

export async function getCart(userId) {
  return summarize(await Cart.listItems(userId));
}

async function assertPurchasable(productId, quantity) {
  const product = await Product.findById(productId);
  if (!product) throw notFound('Product not found');
  if (product.stock_quantity < quantity) {
    throw badRequest(`Only ${product.stock_quantity} item(s) of "${product.name}" left in stock`);
  }
  return product;
}

export async function addItem(userId, { productId, quantity }) {
  const existing = await Cart.findByProduct(userId, productId);
  await assertPurchasable(productId, (existing?.quantity || 0) + quantity);
  await Cart.addQuantity(userId, productId, quantity);
  return getCart(userId);
}

export async function updateItem(userId, itemId, quantity) {
  const item = await Cart.findItem(itemId, userId);
  if (!item) throw notFound('Cart item not found');
  await assertPurchasable(item.product_id, quantity);
  await Cart.setQuantity(itemId, userId, quantity);
  return getCart(userId);
}

export async function removeItem(userId, itemId) {
  if (!(await Cart.removeItem(itemId, userId))) throw notFound('Cart item not found');
  return getCart(userId);
}

export async function clear(userId) {
  await Cart.clear(userId);
}

// Checks stock and current prices for the given items (or the user's saved cart)
export async function validateCart(userId, items) {
  const entries = items?.length
    ? items
    : (await Cart.listItems(userId)).map((item) => ({
        productId: item.product_id,
        quantity: item.quantity,
      }));

  const products = await Product.findManyByIds(entries.map((entry) => entry.productId));
  const byId = new Map(products.map((product) => [product.id, product]));

  const results = entries.map(({ productId, quantity }) => {
    const product = byId.get(productId);
    const issues = [];
    if (!product || !product.is_active) issues.push('PRODUCT_UNAVAILABLE');
    else if (product.stock_quantity < quantity) issues.push('INSUFFICIENT_STOCK');
    return {
      productId,
      quantity,
      available: issues.length === 0,
      issues,
      stock: product?.stock_quantity ?? 0,
      currentPrice: product ? (product.discount_price ?? product.price) : null,
    };
  });
  return { valid: results.every((result) => result.available), items: results };
}

export async function addPurchasedItems(userId, items) {
  for (const { product_id: productId, quantity } of items) {
    const product = await Product.findById(productId);
    if (product && product.stock_quantity > 0) {
      await Cart.addQuantity(userId, productId, Math.min(quantity, product.stock_quantity));
    }
  }
  return getCart(userId);
}
