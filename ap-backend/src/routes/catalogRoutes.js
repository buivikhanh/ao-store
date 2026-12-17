import express from 'express';
import { categoryController, brandController } from '../controllers/catalogController.js';
import { authenticate, optionalAuth, requireAdmin } from '../middleware/authMiddleware.js';
import { validate, validateQuery, validateParams } from '../middleware/validation.js';
import { catalogSchemas, idParam } from '../utils/validation.js';

function buildRouter(controller, schemas) {
  const router = express.Router();
  router.get('/', optionalAuth, validateQuery(catalogSchemas.query), controller.list);
  router.post('/', authenticate, requireAdmin, validate(schemas.create), controller.create);
  router.put(
    '/:id',
    authenticate,
    requireAdmin,
    validateParams(idParam),
    validate(schemas.update),
    controller.update
  );
  router.delete('/:id', authenticate, requireAdmin, validateParams(idParam), controller.remove);
  return router;
}

export const categoryRoutes = buildRouter(categoryController, catalogSchemas.category);
export const brandRoutes = buildRouter(brandController, catalogSchemas.brand);
