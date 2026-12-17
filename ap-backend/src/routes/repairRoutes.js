import express from 'express';
import * as repair from '../controllers/repairController.js';
import { authenticate, requireAdmin, requireStaff } from '../middleware/authMiddleware.js';
import { validate, validateQuery, positiveIntParam } from '../middleware/validation.js';
import { repairSchemas } from '../utils/validation.js';

const router = express.Router();

router.use(authenticate);

router.get('/', validateQuery(repairSchemas.query), repair.list);
router.post('/', validate(repairSchemas.create), repair.create);

// Fixed paths must stay above /:id
router.get('/eligible-items', repair.eligibleItems);
router.get('/staff/pending', requireStaff, repair.listPending);
router.get('/admin/all', requireAdmin, validateQuery(repairSchemas.query), repair.list);
router.get('/admin/dashboard', requireAdmin, validateQuery(repairSchemas.query), repair.list);
router.get('/admin/stats', requireAdmin, repair.stats);

router.param('id', positiveIntParam);

router.get('/:id', repair.get);
router.put('/:id', validate(repairSchemas.update), repair.update);
router.delete('/:id', repair.cancel);
router.put('/:id/details', requireStaff, validate(repairSchemas.details), repair.updateDetails);

router.get('/:id/timeline', repair.getTimeline);
router.post('/:id/timeline', validate(repairSchemas.timeline), repair.addTimeline);
router.put('/:id/status', validate(repairSchemas.status), repair.changeStatus);
router.put('/:id/cost', requireAdmin, validate(repairSchemas.cost), repair.setCost);
router.put('/:id/payment', validate(repairSchemas.payment), repair.pay);
router.put('/:id/rate', validate(repairSchemas.rate), repair.rate);

router.put('/:id/assign', requireAdmin, validate(repairSchemas.assign), repair.assign);
router.put(
  '/:id/technician',
  requireAdmin,
  validate(repairSchemas.technician),
  repair.assignTechnician
);

router.post('/:id/hire-service', validate(repairSchemas.hireService), repair.hireService);
router.get('/:id/service-status', repair.getServiceStatus);
router.put(
  '/:id/service-status',
  validate(repairSchemas.serviceStatus),
  repair.updateServiceStatus
);
router.post('/:id/cancel-service', repair.cancelService);

export default router;
