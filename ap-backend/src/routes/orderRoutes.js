import express from 'express';
import Joi from 'joi';
import * as order from '../controllers/orderController.js';
import { authenticate, requireAdmin } from '../middleware/authMiddleware.js';
import { validate, validateQuery, validateParams } from '../middleware/validation.js';
import { orderSchemas } from '../utils/validation.js';

const orderParam = Joi.object({ orderId: Joi.number().integer().positive().required() });

const router = express.Router();

router.use(authenticate);

router.get('/', validateQuery(orderSchemas.query), order.list);
router.post('/', validate(orderSchemas.create), order.create);
router.get('/admin/stats', requireAdmin, order.stats);

router.get('/:orderId', validateParams(orderParam), order.get);
router.put(
  '/:orderId',
  requireAdmin,
  validateParams(orderParam),
  validate(orderSchemas.update),
  order.update
);
router.delete('/:orderId', validateParams(orderParam), order.cancel);
router.get('/:orderId/tracking', validateParams(orderParam), order.tracking);
router.post('/:orderId/reorder', validateParams(orderParam), order.reorder);
router.get('/:orderId/invoice', validateParams(orderParam), order.invoice);

export default router;
