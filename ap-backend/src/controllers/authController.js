import * as authService from '../services/authService.js';
import { asyncHandler, sendSuccess, unauthorized } from '../utils/errors.js';

const context = (req) => ({ ip: req.ip, userAgent: req.get('user-agent') });

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body, context(req));
  sendSuccess(res, result, { status: 201, message: 'Registration successful' });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body, context(req));
  sendSuccess(res, result, { message: 'Login successful' });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user);
  sendSuccess(res, null, { message: 'Logout successful' });
});

// Accepts an expired token, so it cannot sit behind the regular authenticate middleware
export const refresh = asyncHandler(async (req, res) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw unauthorized('No token provided');
  sendSuccess(res, await authService.refresh(header.slice(7).trim()));
});

export const verifyEmail = asyncHandler(async (req, res) => {
  await authService.verifyEmail(req.body.token);
  sendSuccess(res, null, { message: 'Email verified successfully' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  sendSuccess(res, null, { message: 'If the email exists, a reset link has been sent' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.newPassword);
  sendSuccess(res, null, { message: 'Password has been reset' });
});

export const checkEmail = asyncHandler(async (req, res) => {
  sendSuccess(res, { available: await authService.isEmailAvailable(req.validatedQuery.email) });
});
