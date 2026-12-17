import express from 'express';
import * as product from '../controllers/productController.js';
import { authenticate, optionalAuth, requireAdmin } from '../middleware/authMiddleware.js';
import { validate, validateQuery, validateParams } from '../middleware/validation.js';
import { productSchemas, idParam } from '../utils/validation.js';

const router = express.Router();

router.get('/', optionalAuth, validateQuery(productSchemas.query), product.list);
router.post('/', authenticate, requireAdmin, validate(productSchemas.create), product.create);

router.get('/:id', optionalAuth, validateParams(idParam), product.get);
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validateParams(idParam),
  validate(productSchemas.update),
  product.update
);
router.delete('/:id', authenticate, requireAdmin, validateParams(idParam), product.remove);

router.get('/:id/related', validateParams(idParam), product.related);
router.get('/:id/reviews', validateParams(idParam), product.listReviews);
router.post(
  '/:id/reviews',
  authenticate,
  validateParams(idParam),
  validate(productSchemas.review),
  product.addReview
);

export default router;
