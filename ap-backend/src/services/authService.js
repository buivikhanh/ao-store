import crypto from 'crypto';
import config from '../config/env.js';
import * as User from '../models/User.js';
import { hashPassword, comparePassword } from '../utils/passwordHash.js';
import {
  signAccessToken,
  verifyAccessToken,
  signPurposeToken,
  verifyPurposeToken,
  decodeToken,
} from '../utils/tokenManager.js';
import { AppError, badRequest, conflict, unauthorized } from '../utils/errors.js';
import { sendMail } from './emailService.js';

// Compared against when the email is unknown so response time does not reveal valid accounts
const dummyHash = hashPassword('not-a-real-password');

async function startSession(user, context) {
  const sessionId = crypto.randomUUID();
  await User.createSession(sessionId, user.id, context.userAgent, context.ip);
  return { user: User.serializeUser(user), token: signAccessToken(user, sessionId) };
}

async function sendVerificationEmail(user) {
  const token = signPurposeToken('verify-email', user, '24h');
  await sendMail({
    to: user.email,
    subject: 'Xác thực email AP Store',
    text: `Xác thực email của bạn: ${config.appUrl}/verify-email?token=${token}`,
  });
}

export async function register({ email, password, fullName, phone }, context) {
  if (await User.findByEmail(email)) throw conflict('Email is already registered');
  const user = await User.create({
    email,
    passwordHash: await hashPassword(password),
    fullName,
    phone,
  });
  await sendVerificationEmail(user);
  return startSession(user, context);
}

export async function login({ email, password }, context) {
  const user = await User.findByEmail(email);
  const valid = await comparePassword(password, user ? user.password_hash : await dummyHash);
  if (!user || !valid)
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  if (!user.is_active)
    throw new AppError(403, 'ACCOUNT_DISABLED', 'This account has been disabled');
  return startSession(user, context);
}

export async function logout(user) {
  if (user.sessionId) await User.revokeSession(user.sessionId, user.id);
}

// Allows renewing a token that expired recently, as long as its session is still active
export async function refresh(token) {
  let payload;
  try {
    payload = verifyAccessToken(token, { ignoreExpiration: true });
  } catch {
    throw unauthorized('Invalid token');
  }
  const maxAgeSeconds = 30 * 24 * 60 * 60;
  if (!payload.sid || Date.now() / 1000 - payload.exp > maxAgeSeconds) {
    throw unauthorized('Token can no longer be refreshed');
  }
  const user = await User.findById(payload.userId);
  if (!user || !user.is_active || !(await User.isSessionActive(payload.sid, user.id))) {
    throw unauthorized('Session is no longer valid');
  }
  return { token: signAccessToken(user, payload.sid), user: User.serializeUser(user) };
}

async function userFromPurposeToken(purpose, token) {
  const decoded = decodeToken(token);
  const user = decoded?.userId ? await User.findById(decoded.userId) : null;
  if (!user) throw badRequest('Token is invalid or has expired');
  try {
    verifyPurposeToken(purpose, token, user);
  } catch {
    throw badRequest('Token is invalid or has expired');
  }
  return user;
}

export async function verifyEmail(token) {
  const user = await userFromPurposeToken('verify-email', token);
  await User.markEmailVerified(user.id);
}

export async function forgotPassword(email) {
  const user = await User.findByEmail(email);
  if (!user || !user.is_active) return;
  const token = signPurposeToken('reset-password', user, '1h');
  await sendMail({
    to: user.email,
    subject: 'Đặt lại mật khẩu AP Store',
    text: `Đặt lại mật khẩu (có hiệu lực 1 giờ): ${config.appUrl}/reset-password?token=${token}`,
  });
}

export async function resetPassword(token, newPassword) {
  const user = await userFromPurposeToken('reset-password', token);
  await User.updatePassword(user.id, await hashPassword(newPassword));
  await User.revokeOtherSessions(user.id, null);
}

export async function isEmailAvailable(email) {
  return !(await User.findByEmail(email));
}

export async function changePassword(userId, currentPassword, newPassword, keepSessionId) {
  const user = await User.findById(userId);
  if (!user || !(await comparePassword(currentPassword, user.password_hash))) {
    throw new AppError(400, 'INVALID_CREDENTIALS', 'Current password is incorrect');
  }
  await User.updatePassword(userId, await hashPassword(newPassword));
  await User.revokeOtherSessions(userId, keepSessionId);
}
