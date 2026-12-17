import { verifyAccessToken } from '../utils/tokenManager.js';
import { unauthorized, forbidden, asyncHandler } from '../utils/errors.js';
import * as User from '../models/User.js';

const extractToken = (req) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
};

async function resolveUser(token) {
  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw unauthorized('Invalid or expired token');
  }

  if (payload.sid && !(await User.isSessionActive(payload.sid, payload.userId))) {
    throw unauthorized('Session has been revoked');
  }
  const user = await User.findById(payload.userId);
  if (!user || !user.is_active) throw unauthorized('Account is not available');
  return { id: user.id, email: user.email, role: user.role, sessionId: payload.sid };
}

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) throw unauthorized('No token provided');
  req.user = await resolveUser(token);
  next();
});

// Attaches req.user when a valid token is present, otherwise continues anonymously
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = await resolveUser(token);
    } catch {
      req.user = undefined;
    }
  }
  next();
});

export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    return next();
  };

export const requireAdmin = requireRole('admin');
export const requireStaff = requireRole('staff', 'admin');
