import express from 'express';
import * as user from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate, validateParams } from '../middleware/validation.js';
import { userSchemas, idParam } from '../utils/validation.js';

const router = express.Router();

router.use(authenticate);

router.get('/profile', user.getProfile);
router.put('/profile', validate(userSchemas.updateProfile), user.updateProfile);
router.put('/change-password', validate(userSchemas.changePassword), user.changePassword);

router.get('/addresses', user.listAddresses);
router.post('/addresses', validate(userSchemas.address), user.addAddress);
router.put(
  '/addresses/:id',
  validateParams(idParam),
  validate(userSchemas.address),
  user.updateAddress
);
router.delete('/addresses/:id', validateParams(idParam), user.deleteAddress);

router.get('/payment-methods', user.listPaymentMethods);
router.post('/payment-methods', validate(userSchemas.paymentMethod), user.addPaymentMethod);
router.delete('/payment-methods/:id', validateParams(idParam), user.deletePaymentMethod);

router.get('/sessions', user.listSessions);
router.delete('/sessions/:id', user.deleteSession);

export default router;
