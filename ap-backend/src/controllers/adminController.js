import * as adminService from '../services/adminService.js';
import { asyncHandler, sendSuccess, parsePagination } from '../utils/errors.js';

export const dashboard = asyncHandler(async (req, res) => {
  sendSuccess(res, await adminService.dashboard(req.user, req.validatedQuery.range));
});

export const listUsers = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.validatedQuery);
  const { rows, pagination } = await adminService.listUsers(req.validatedQuery, paging);
  sendSuccess(res, rows, { pagination });
});

export const createUser = asyncHandler(async (req, res) => {
  sendSuccess(res, await adminService.createUser(req.body), {
    status: 201,
    message: 'Account created',
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  sendSuccess(res, await adminService.updateUser(req.user, req.params.id, req.body), {
    message: 'Account updated',
  });
});

export const deactivateUser = asyncHandler(async (req, res) => {
  await adminService.deactivateUser(req.user, req.params.id);
  sendSuccess(res, null, { message: 'Account deactivated' });
});
