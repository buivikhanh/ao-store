import * as menuService from '../services/menuService.js';
import { asyncHandler, sendSuccess } from '../utils/errors.js';

export const publicTree = asyncHandler(async (req, res) => {
  sendSuccess(res, await menuService.publicTree());
});

export const adminTree = asyncHandler(async (req, res) => {
  sendSuccess(res, await menuService.adminTree());
});

export const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await menuService.create(req.body), {
    status: 201,
    message: 'Menu item created',
  });
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await menuService.update(req.params.id, req.body), {
    message: 'Menu item updated',
  });
});

export const remove = asyncHandler(async (req, res) => {
  await menuService.remove(req.params.id);
  sendSuccess(res, null, { message: 'Menu item deleted' });
});

export const move = asyncHandler(async (req, res) => {
  sendSuccess(res, await menuService.move(req.params.id, req.body.direction));
});
