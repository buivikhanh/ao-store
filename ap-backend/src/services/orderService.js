import { withTransaction } from '../config/database.js';
import { SHIPPING } from '../config/constants.js';
import * as Order from '../models/Order.js';
import * as Product from '../models/Product.js';
import * as Promo from '../models/Promo.js';
import * as Cart from '../models/Cart.js';
import * as Payment from '../models/Payment.js';
import * as Warranty from '../models/Warranty.js';
import * as cartService from './cartService.js';
import { badRequest, conflict, forbidden, notFound, buildPagination } from '../utils/errors.js';

const MAX_AMOUNT = 99999999.99;

export function calculateShipping(method, subtotal) {
  if (method === 'express') return SHIPPING.METHODS.find((m) => m.id === 'express').cost;
  return subtotal > SHIPPING.FREE_THRESHOLD
    ? 0
    : SHIPPING.METHODS.find((m) => m.id === 'standard').cost;
}

export function calculatePromoDiscount(promo, subtotal, now = new Date()) {
  if (!promo || !promo.is_active) throw badRequest('Promo code is not valid');
  if (promo.starts_at && new Date(promo.starts_at) > now)
    throw badRequest('Promo code is not active yet');
  if (promo.expires_at && new Date(promo.expires_at) < now)
    throw badRequest('Promo code has expired');
  if (promo.usage_limit !== null && promo.used_count >= promo.usage_limit) {
    throw badRequest('Promo code has reached its usage limit');
  }
  if (subtotal < promo.min_order_value) {
    throw badRequest(`Order must be at least ${promo.min_order_value} to use this code`);
  }
  let discount =
    promo.discount_type === 'percent'
      ? (subtotal * promo.discount_value) / 100
      : promo.discount_value;
  if (promo.max_discount !== null && promo.max_discount !== undefined) {
    discount = Math.min(discount, promo.max_discount);
  }
  return Math.round(Math.min(discount, subtotal));
}

export function calculateTotals({ subtotal, shippingMethod, discount = 0 }) {
  const shippingCost = calculateShipping(shippingMethod, subtotal);
  const tax = Math.round(subtotal * SHIPPING.TAX_RATE);
  const total = Math.max(0, subtotal + shippingCost + tax - discount);
  return { subtotal, shippingCost, tax, discountAmount: discount, total };
}

function mergeItems(items) {
  const merged = new Map();
  for (const { productId, quantity } of items) {
    merged.set(productId, (merged.get(productId) || 0) + quantity);
  }
  return [...merged]
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((a, b) => a.productId - b.productId);
}

export async function create(userId, input) {
  const fromCart = !input.items?.length;
  const requested = fromCart
    ? (await Cart.listItems(userId)).map((item) => ({
        productId: item.product_id,
        quantity: item.quantity,
      }))
    : input.items;
  if (!requested.length) throw badRequest('Order has no items');
  const items = mergeItems(requested);

  const orderId = await withTransaction(async (conn) => {
    const products = await Product.findManyByIds(
      items.map((item) => item.productId),
      conn,
      true
    );
    const byId = new Map(products.map((product) => [product.id, product]));

    const lines = items.map(({ productId, quantity }) => {
      const product = byId.get(productId);
      if (!product || !product.is_active) throw badRequest(`Product ${productId} is not available`);
      if (product.stock_quantity < quantity) {
        throw conflict(`Only ${product.stock_quantity} item(s) of "${product.name}" left in stock`);
      }
      return { productId, quantity, price: product.price, discountPrice: product.discount_price };
    });

    const subtotal = lines.reduce(
      (sum, line) => sum + (line.discountPrice ?? line.price) * line.quantity,
      0
    );

    let discount = 0;
    let promoCode = null;
    if (input.promoCode) {
      const promo = await Promo.findByCode(input.promoCode, conn, true);
      discount = calculatePromoDiscount(promo, subtotal);
      promoCode = promo.code;
      await Promo.incrementUsage(promo.id, conn);
    }

    const totals = calculateTotals({ subtotal, shippingMethod: input.shippingMethod, discount });
    if (totals.total > MAX_AMOUNT) throw badRequest('Order total is too large');

    const id = await Order.insert(
      {
        userId,
        orderNumber: Order.generateOrderNumber(),
        ...totals,
        promoCode,
        shippingAddress: input.shippingAddress,
        billingAddress: input.billingAddress || input.shippingAddress,
        shippingMethod: input.shippingMethod,
        paymentMethod: input.paymentMethod,
        notes: input.notes,
      },
      conn
    );

    for (const line of lines) {
      await Order.insertItem(id, line, conn);
      await Product.decrementStock(line.productId, line.quantity, conn);
    }
    if (fromCart) await Cart.clear(userId, conn);
    return id;
  });

  return get(userId, 'customer', orderId);
}

export async function list(user, query, paging) {
  const { rows, total } = await Order.list(
    { userId: user.role === 'admin' ? undefined : user.id, status: query.status },
    paging
  );
  return { rows, pagination: buildPagination(paging, total) };
}

async function loadAccessible(user, orderId, conn) {
  const order = await Order.findById(orderId, conn);
  if (!order) throw notFound('Order not found');
  if (order.user_id !== user.id && user.role !== 'admin') throw forbidden();
  return order;
}

export async function get(userId, role, orderId) {
  const order = await loadAccessible({ id: userId, role }, orderId);
  const items = await Order.listItems(orderId);
  return {
    ...order,
    items: items.map(({ images, ...item }) => ({
      ...item,
      image: (Array.isArray(images) ? images : [])[0] || null,
    })),
  };
}

async function restockAndCancel(order, conn) {
  const items = await Order.listItems(order.id, conn);
  for (const item of items) await Product.incrementStock(item.product_id, item.quantity, conn);
  if (order.promo_code) await Promo.decrementUsage(order.promo_code, conn);
  await Order.update(order.id, { status: 'cancelled' }, conn);
  // A paid order is flagged as refunded on the payment record
  await Payment.setStatusForOrder(
    order.id,
    order.payment_status === 'paid' ? 'refunded' : 'failed',
    conn
  );
}

export async function cancel(user, orderId) {
  await withTransaction(async (conn) => {
    const order = await Order.findById(orderId, conn, true);
    if (!order) throw notFound('Order not found');
    if (order.user_id !== user.id && user.role !== 'admin') throw forbidden();
    if (!['pending', 'processing'].includes(order.status)) {
      throw badRequest(`An order that is ${order.status} cannot be cancelled`);
    }
    await restockAndCancel(order, conn);
  });
}

// Warranties are issued automatically once an order is delivered
async function issueWarranties(order, conn) {
  const items = await Order.listItems(order.id, conn);
  for (const item of items) {
    if (
      item.warranty_months > 0 &&
      !(await Warranty.findForOrderProduct(order.id, item.product_id, conn))
    ) {
      await Warranty.create(
        {
          orderId: order.id,
          productId: item.product_id,
          userId: order.user_id,
          warrantyType: 'standard',
          warrantyPeriod: item.warranty_months,
        },
        conn
      );
    }
  }
}

export async function adminUpdate(orderId, changes) {
  await withTransaction(async (conn) => {
    const order = await Order.findById(orderId, conn, true);
    if (!order) throw notFound('Order not found');
    if (order.status === 'cancelled') throw badRequest('A cancelled order cannot be changed');

    if (changes.status === 'cancelled') {
      await restockAndCancel(order, conn);
    } else {
      await Order.update(orderId, changes, conn);
      if (changes.paymentStatus === 'paid') await Payment.setStatusForOrder(orderId, 'paid', conn);
      if (changes.status === 'delivered') await issueWarranties(order, conn);
    }
  });
  return get(0, 'admin', orderId);
}

export async function tracking(user, orderId) {
  const order = await loadAccessible(user, orderId);
  const updates = [{ status: 'pending', at: order.created_at }];
  if (order.status !== 'pending') updates.push({ status: order.status, at: order.updated_at });
  return {
    order_id: order.id,
    order_number: order.order_number,
    status: order.status,
    payment_status: order.payment_status,
    tracking_number: order.tracking_number,
    updates,
  };
}

export async function reorder(user, orderId) {
  const order = await loadAccessible(user, orderId);
  const items = await Order.listItems(order.id);
  return cartService.addPurchasedItems(user.id, items);
}

export const stats = () => Order.stats();

const escapeHtml = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );
const money = (value) => `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;

export async function invoiceHtml(user, orderId) {
  const order = await get(user.id, user.role, orderId);
  const address = order.shipping_address || {};
  const rows = order.items
    .map(
      (
        item
      ) => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.sku)}</td><td>${item.quantity}</td>
      <td>${money(item.discount_price ?? item.price)}</td><td>${money((item.discount_price ?? item.price) * item.quantity)}</td></tr>`
    )
    .join('');
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Hóa đơn ${escapeHtml(order.order_number)}</title>
<style>body{font-family:Segoe UI,Arial,sans-serif;max-width:800px;margin:24px auto;color:#1f2937}table{width:100%;border-collapse:collapse}
td,th{border-bottom:1px solid #e5e7eb;padding:8px;text-align:left}.total td{font-weight:bold}</style></head><body>
<h1>AP Store - Hóa đơn ${escapeHtml(order.order_number)}</h1>
<p>Ngày đặt: ${escapeHtml(new Date(order.created_at).toLocaleDateString('vi-VN'))}<br>
Khách hàng: ${escapeHtml(address.fullName)}<br>Địa chỉ: ${escapeHtml(address.address)}, ${escapeHtml(address.city)}, ${escapeHtml(address.province)}</p>
<table><thead><tr><th>Sản phẩm</th><th>SKU</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>${rows}</tbody></table>
<table class="total"><tr><td>Tạm tính</td><td>${money(order.subtotal)}</td></tr>
<tr><td>Phí giao hàng</td><td>${money(order.shipping_cost)}</td></tr>
<tr><td>Thuế</td><td>${money(order.tax)}</td></tr>
<tr><td>Giảm giá</td><td>-${money(order.discount_amount)}</td></tr>
<tr><td>Tổng cộng</td><td>${money(order.total)}</td></tr></table></body></html>`;
}
