import express from 'express';
import * as admin from '../controllers/adminController.js';
import * as menu from '../controllers/menuController.js';
import { authenticate, requireAdmin, requireRole } from '../middleware/authMiddleware.js';
import { validate, validateQuery, validateParams } from '../middleware/validation.js';
import { adminSchemas, menuSchemas, idParam } from '../utils/validation.js';

const router = express.Router();

router.use(authenticate);

// Business roles each get a dashboard scoped to what they may see
router.get(
  '/dashboard',
  requireRole('admin', 'staff', 'technician'),
  validateQuery(adminSchemas.dashboard),
  admin.dashboard
);

router.get('/users', requireAdmin, validateQuery(adminSchemas.listUsers), admin.listUsers);
router.post('/users', requireAdmin, validate(adminSchemas.createUser), admin.createUser);
router.put(
  '/users/:id',
  requireAdmin,
  validateParams(idParam),
  validate(adminSchemas.updateUser),
  admin.updateUser
);
router.delete('/users/:id', requireAdmin, validateParams(idParam), admin.deactivateUser);

// Storefront menu management (admin)
router.get('/menus', requireAdmin, menu.adminTree);
router.post('/menus', requireAdmin, validate(menuSchemas.create), menu.create);
router.put(
  '/menus/:id',
  requireAdmin,
  validateParams(idParam),
  validate(menuSchemas.update),
  menu.update
);
router.post(
  '/menus/:id/move',
  requireAdmin,
  validateParams(idParam),
  validate(menuSchemas.move),
  menu.move
);
router.delete('/menus/:id', requireAdmin, validateParams(idParam), menu.remove);

export default router;
