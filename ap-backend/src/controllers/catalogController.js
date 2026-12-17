import * as catalogService from '../services/catalogService.js';
import { asyncHandler, sendSuccess } from '../utils/errors.js';

// Builds the five handlers for one catalog kind ("category" or "brand")
export function catalogController(kind) {
  return {
    list: asyncHandler(async (req, res) => {
      // Hidden entries are only listed for admins who ask for them
      const status = req.user?.role === 'admin' ? req.validatedQuery.status || 'active' : 'active';
      sendSuccess(res, await catalogService.list(kind, status));
    }),
    create: asyncHandler(async (req, res) => {
      sendSuccess(res, await catalogService.create(kind, req.body), {
        status: 201,
        message: 'Created',
      });
    }),
    update: asyncHandler(async (req, res) => {
      sendSuccess(res, await catalogService.update(kind, req.params.id, req.body), {
        message: 'Updated',
      });
    }),
    remove: asyncHandler(async (req, res) => {
      await catalogService.remove(kind, req.params.id);
      sendSuccess(res, null, { message: 'Deleted' });
    }),
  };
}

export const categoryController = catalogController('category');
export const brandController = catalogController('brand');
