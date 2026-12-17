import * as warrantyService from '../services/warrantyService.js';
import { asyncHandler, sendSuccess, parsePagination } from '../utils/errors.js';

export const list = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.validatedQuery);
  const { rows, pagination } = await warrantyService.list(req.user, req.validatedQuery, paging);
  sendSuccess(res, rows, { pagination });
});

export const get = asyncHandler(async (req, res) => {
  sendSuccess(res, await warrantyService.get(req.user, req.params.id));
});

export const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await warrantyService.create(req.user, req.body), {
    status: 201,
    message: 'Warranty registered',
  });
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await warrantyService.update(req.params.id, req.body), {
    message: 'Warranty updated',
  });
});

export const cancel = asyncHandler(async (req, res) => {
  await warrantyService.cancel(req.params.id);
  sendSuccess(res, null, { message: 'Warranty cancelled' });
});

export const listClaims = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.query);
  const { rows, pagination } = await warrantyService.listClaims(req.user, paging);
  sendSuccess(res, rows, { pagination });
});

export const fileClaim = asyncHandler(async (req, res) => {
  sendSuccess(res, await warrantyService.fileClaim(req.user, req.params.id, req.body), {
    status: 201,
    message: 'Warranty claim filed',
  });
});
