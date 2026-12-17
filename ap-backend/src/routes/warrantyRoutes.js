import express from 'express';
import * as warranty from '../controllers/warrantyController.js';
import { authenticate, requireAdmin } from '../middleware/authMiddleware.js';
import { validate, validateQuery, validateParams } from '../middleware/validation.js';
import { warrantySchemas, idParam } from '../utils/validation.js';

const router = express.Router();

router.use(authenticate);

router.get('/', validateQuery(warrantySchemas.query), warranty.list);
router.post('/', validate(warrantySchemas.create), warranty.create);

// Must stay above /:id
router.get('/claims', warranty.listClaims);

router.get('/:id', validateParams(idParam), warranty.get);
router.put(
  '/:id',
  requireAdmin,
  validateParams(idParam),
  validate(warrantySchemas.update),
  warranty.update
);
router.delete('/:id', requireAdmin, validateParams(idParam), warranty.cancel);
router.post(
  '/:id/claim',
  validateParams(idParam),
  validate(warrantySchemas.claim),
  warranty.fileClaim
);

export default router;
