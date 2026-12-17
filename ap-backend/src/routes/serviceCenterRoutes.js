import express from 'express';
import * as center from '../controllers/serviceCenterController.js';
import { authenticate, optionalAuth, requireAdmin } from '../middleware/authMiddleware.js';
import { validate, validateQuery, validateParams } from '../middleware/validation.js';
import { serviceCenterSchemas, idParam } from '../utils/validation.js';

const router = express.Router();

router.get('/', optionalAuth, validateQuery(serviceCenterSchemas.query), center.list);
router.post('/', authenticate, requireAdmin, validate(serviceCenterSchemas.create), center.create);

// Must stay above /:id
router.get('/near', validateQuery(serviceCenterSchemas.near), center.near);

router.get('/:id', optionalAuth, validateParams(idParam), center.get);
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validateParams(idParam),
  validate(serviceCenterSchemas.update),
  center.update
);
router.delete('/:id', authenticate, requireAdmin, validateParams(idParam), center.remove);

router.get('/:id/reviews', validateParams(idParam), center.listReviews);
router.post(
  '/:id/review',
  authenticate,
  validateParams(idParam),
  validate(serviceCenterSchemas.review),
  center.addReview
);

export default router;
