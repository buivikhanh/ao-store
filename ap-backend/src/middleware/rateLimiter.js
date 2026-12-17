import rateLimit from 'express-rate-limit';
import config from '../config/env.js';

const limiter = ({ windowMs, max }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => config.env === 'test',
    handler: (req, res) =>
      res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        message: 'Too many requests, please try again later',
        error: 'Too many requests, please try again later',
      }),
  });

export const apiLimiter = limiter({ windowMs: 15 * 60 * 1000, max: 1000 });
// Stricter limit for credential endpoints to slow down brute force attempts
export const authLimiter = limiter({ windowMs: 15 * 60 * 1000, max: 30 });
