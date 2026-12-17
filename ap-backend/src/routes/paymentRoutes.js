import express from 'express';
import * as order from '../controllers/orderController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate, validateQuery } from '../middleware/validation.js';
import { paymentSchemas } from '../utils/validation.js';

// Mounted at /api: shipping, promo and payment endpoints
const router = express.Router();

router.get('/shipping/methods', order.shippingMethods);
router.get(
  '/shipping/estimate',
  validateQuery(paymentSchemas.shippingEstimate),
  order.shippingEstimate
);
router.post('/promo/validate', validate(paymentSchemas.promo), order.validatePromo);
router.post(
  '/payments/process',
  authenticate,
  validate(paymentSchemas.process),
  order.processPayment
);

export default router;
