import * as serviceCenterService from '../services/serviceCenterService.js';
import { asyncHandler, sendSuccess, parsePagination } from '../utils/errors.js';

const isAdmin = (req) => req.user?.role === 'admin';

export const list = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.validatedQuery, { defaultLimit: 20 });
  const { rows, pagination } = await serviceCenterService.list(
    req.validatedQuery,
    paging,
    isAdmin(req)
  );
  sendSuccess(res, rows, { pagination });
});

export const near = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.validatedQuery, { defaultLimit: 20 });
  sendSuccess(res, await serviceCenterService.near(req.validatedQuery, paging));
});

export const get = asyncHandler(async (req, res) => {
  sendSuccess(res, await serviceCenterService.get(req.params.id, isAdmin(req)));
});

export const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await serviceCenterService.create(req.body), {
    status: 201,
    message: 'Service center created',
  });
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await serviceCenterService.update(req.params.id, req.body), {
    message: 'Service center updated',
  });
});

export const remove = asyncHandler(async (req, res) => {
  await serviceCenterService.remove(req.params.id);
  sendSuccess(res, null, { message: 'Service center deleted' });
});

export const listReviews = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.query);
  const { rows, pagination } = await serviceCenterService.listReviews(req.params.id, paging);
  sendSuccess(res, rows, { pagination });
});

export const addReview = asyncHandler(async (req, res) => {
  await serviceCenterService.addReview(req.params.id, req.user.id, req.body);
  sendSuccess(res, null, { status: 201, message: 'Review saved' });
});
