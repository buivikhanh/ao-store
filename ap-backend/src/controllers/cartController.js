import * as cartService from '../services/cartService.js';
import { asyncHandler, sendSuccess } from '../utils/errors.js';

export const get = asyncHandler(async (req, res) => {
  sendSuccess(res, await cartService.getCart(req.user.id));
});

export const add = asyncHandler(async (req, res) => {
  sendSuccess(res, await cartService.addItem(req.user.id, req.body), {
    status: 201,
    message: 'Item added to cart',
  });
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await cartService.updateItem(req.user.id, req.params.itemId, req.body.quantity),
    {
      message: 'Cart item updated',
    }
  );
});

export const remove = asyncHandler(async (req, res) => {
  sendSuccess(res, await cartService.removeItem(req.user.id, req.params.itemId), {
    message: 'Item removed',
  });
});

export const clear = asyncHandler(async (req, res) => {
  await cartService.clear(req.user.id);
  sendSuccess(res, null, { message: 'Cart cleared' });
});

export const validateCart = asyncHandler(async (req, res) => {
  sendSuccess(res, await cartService.validateCart(req.user.id, req.body.items));
});
