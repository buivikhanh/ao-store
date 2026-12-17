import express from 'express';
import { REPAIR_SERVICE_CATALOG } from '../config/constants.js';
import { sendSuccess, notFound } from '../utils/errors.js';

// Catalog of service options. Hiring itself lives under /api/repairs/:id/hire-service.
const router = express.Router();

router.get('/', (req, res) => sendSuccess(res, REPAIR_SERVICE_CATALOG));

router.get('/:id', (req, res, next) => {
  const service = REPAIR_SERVICE_CATALOG.find((item) => item.id === req.params.id);
  return service ? sendSuccess(res, service) : next(notFound('Repair service not found'));
});

export default router;
