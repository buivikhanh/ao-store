import * as productService from '../services/productService.js';
import { asyncHandler, sendSuccess, parsePagination } from '../utils/errors.js';

const isAdmin = (req) => req.user?.role === 'admin';

export const list = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.validatedQuery);
  // Hidden products are only listed for admins who explicitly ask for them
  const status = isAdmin(req) ? req.validatedQuery.status || 'active' : 'active';
  const { rows, pagination } = await productService.list(req.validatedQuery, paging, status);
  sendSuccess(res, rows, { pagination });
});

export const get = asyncHandler(async (req, res) => {
  sendSuccess(res, await productService.get(req.params.id, isAdmin(req)));
});

export const related = asyncHandler(async (req, res) => {
  sendSuccess(res, await productService.related(req.params.id));
});

export const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await productService.create(req.body), {
    status: 201,
    message: 'Product created',
  });
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await productService.update(req.params.id, req.body), {
    message: 'Product updated',
  });
});

export const remove = asyncHandler(async (req, res) => {
  await productService.remove(req.params.id);
  sendSuccess(res, null, { message: 'Product deleted' });
});

export const listReviews = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.query);
  const { rows, pagination } = await productService.listReviews(req.params.id, paging);
  sendSuccess(res, rows, { pagination });
});

export const addReview = asyncHandler(async (req, res) => {
  await productService.addReview(req.params.id, req.user.id, req.body);
  sendSuccess(res, null, { status: 201, message: 'Review saved' });
});
