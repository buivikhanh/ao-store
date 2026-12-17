import * as orderService from '../services/orderService.js';
import * as paymentService from '../services/paymentService.js';
import { asyncHandler, sendSuccess, parsePagination } from '../utils/errors.js';

export const list = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.validatedQuery);
  const { rows, pagination } = await orderService.list(req.user, req.validatedQuery, paging);
  sendSuccess(res, rows, { pagination });
});

export const get = asyncHandler(async (req, res) => {
  sendSuccess(res, await orderService.get(req.user.id, req.user.role, req.params.orderId));
});

export const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await orderService.create(req.user.id, req.body), {
    status: 201,
    message: 'Order created',
  });
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await orderService.adminUpdate(req.params.orderId, req.body), {
    message: 'Order updated',
  });
});

export const cancel = asyncHandler(async (req, res) => {
  await orderService.cancel(req.user, req.params.orderId);
  sendSuccess(res, null, { message: 'Order cancelled' });
});

export const tracking = asyncHandler(async (req, res) => {
  sendSuccess(res, await orderService.tracking(req.user, req.params.orderId));
});

export const reorder = asyncHandler(async (req, res) => {
  sendSuccess(res, await orderService.reorder(req.user, req.params.orderId), {
    status: 201,
    message: 'Items added to cart',
  });
});

export const invoice = asyncHandler(async (req, res) => {
  const html = await orderService.invoiceHtml(req.user, req.params.orderId);
  res.type('html').send(html);
});

export const stats = asyncHandler(async (req, res) => {
  sendSuccess(res, await orderService.stats());
});

// Shipping & payments
export const shippingMethods = asyncHandler(async (req, res) => {
  sendSuccess(res, paymentService.shippingMethods());
});

export const shippingEstimate = asyncHandler(async (req, res) => {
  sendSuccess(res, paymentService.estimateShipping(req.validatedQuery));
});

export const processPayment = asyncHandler(async (req, res) => {
  sendSuccess(res, await paymentService.process(req.user, req.body), {
    status: 201,
    message: 'Payment recorded',
  });
});

export const validatePromo = asyncHandler(async (req, res) => {
  sendSuccess(res, await paymentService.validatePromo(req.body.code, req.body.subtotal));
});
