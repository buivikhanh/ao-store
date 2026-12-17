import * as Warranty from '../models/Warranty.js';
import * as Product from '../models/Product.js';
import * as Order from '../models/Order.js';
import { badRequest, conflict, forbidden, notFound, buildPagination } from '../utils/errors.js';

const isAdmin = (user) => user.role === 'admin';

export async function list(user, query, paging) {
  const { rows, total } = await Warranty.list(
    { userId: isAdmin(user) || user.role === 'staff' ? undefined : user.id, status: query.status },
    paging
  );
  return { rows, pagination: buildPagination(paging, total) };
}

export async function get(user, id) {
  const warranty = await Warranty.findById(id);
  if (!warranty) throw notFound('Warranty not found');
  if (warranty.user_id !== user.id && !isAdmin(user) && user.role !== 'staff') throw forbidden();
  return warranty;
}

// Customers register warranties for products in their own orders; admins can do it for anyone
export async function create(user, input) {
  const order = await Order.findById(input.orderId);
  if (!order) throw notFound('Order not found');
  const ownerId = isAdmin(user) && input.userId ? input.userId : user.id;
  if (order.user_id !== ownerId) throw forbidden();
  if (order.status === 'cancelled')
    throw badRequest('Cannot register a warranty for a cancelled order');

  const items = await Order.listItems(order.id);
  if (!items.some((item) => item.product_id === input.productId)) {
    throw badRequest('The product is not part of this order');
  }
  if (await Warranty.findForOrderProduct(order.id, input.productId)) {
    throw conflict('A warranty already exists for this product in the order');
  }

  const product = await Product.findById(input.productId, true);
  const warrantyPeriod =
    isAdmin(user) && input.warrantyPeriod ? input.warrantyPeriod : product.warranty_months;
  if (!warrantyPeriod || warrantyPeriod < 1) throw badRequest('This product has no warranty');

  return Warranty.create({
    orderId: order.id,
    productId: input.productId,
    userId: ownerId,
    warrantyType: isAdmin(user) ? input.warrantyType : 'standard',
    warrantyPeriod,
    coverage: input.coverage,
  });
}

export async function update(id, changes) {
  if (!(await Warranty.findById(id))) throw notFound('Warranty not found');
  return Warranty.update(id, changes);
}

export async function cancel(id) {
  if (!(await Warranty.findById(id))) throw notFound('Warranty not found');
  await Warranty.cancel(id);
}

export async function fileClaim(user, id, { issueDescription }) {
  const warranty = await get(user, id);
  if (warranty.user_id !== user.id) throw forbidden();
  if (warranty.status === 'expired') throw badRequest('This warranty has expired');
  const claim = await Warranty.createClaim({ warrantyId: id, userId: user.id, issueDescription });
  await Warranty.markClaimed(id);
  return claim;
}

export async function listClaims(user, paging) {
  const { rows, total } = await Warranty.listClaims(
    { userId: isAdmin(user) || user.role === 'staff' ? undefined : user.id },
    paging
  );
  return { rows, pagination: buildPagination(paging, total) };
}
