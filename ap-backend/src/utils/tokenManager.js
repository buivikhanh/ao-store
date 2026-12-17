import jwt from 'jsonwebtoken';
import config from '../config/env.js';

export function signAccessToken(user, sessionId) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role, sid: sessionId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

export const verifyAccessToken = (token, options = {}) =>
  jwt.verify(token, config.jwt.secret, options);

// One-time tokens (email verification, password reset) are bound to a per-user secret
// so they stop working once the user's state changes (e.g. password updated).
export function signPurposeToken(purpose, user, expiresIn) {
  const secret = `${config.jwt.secret}:${purpose}:${user.password_hash}`;
  return jwt.sign({ userId: user.id, purpose }, secret, { expiresIn });
}

export function verifyPurposeToken(purpose, token, user) {
  const secret = `${config.jwt.secret}:${purpose}:${user.password_hash}`;
  const payload = jwt.verify(token, secret);
  if (payload.purpose !== purpose || payload.userId !== user.id) {
    throw new Error('Token purpose mismatch');
  }
  return payload;
}

export const decodeToken = (token) => jwt.decode(token);
