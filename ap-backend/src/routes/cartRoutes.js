import express from 'express';
import * as cart from '../controllers/cartController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate, validateParams } from '../middleware/validation.js';
import { cartSchemas } from '../utils/validation.js';
import Joi from 'joi';

const itemParam = Joi.object({ itemId: Joi.number().integer().positive().required() });

const router = express.Router();

router.use(authenticate);

router.get('/', cart.get);
router.post('/', validate(cartSchemas.add), cart.add);
router.post('/validate', validate(cartSchemas.validate), cart.validateCart);
router.delete('/', cart.clear);
router.put('/:itemId', validateParams(itemParam), validate(cartSchemas.update), cart.update);
router.delete('/:itemId', validateParams(itemParam), cart.remove);

export default router;
