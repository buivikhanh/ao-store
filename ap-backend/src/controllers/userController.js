import * as User from '../models/User.js';
import * as authService from '../services/authService.js';
import { asyncHandler, sendSuccess, notFound, badRequest } from '../utils/errors.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  sendSuccess(res, User.serializeUser(user));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.updateProfile(req.user.id, req.body);
  sendSuccess(res, User.serializeUser(user), { message: 'Profile updated' });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(req.user.id, currentPassword, newPassword, req.user.sessionId);
  sendSuccess(res, null, { message: 'Password changed successfully' });
});

export const listAddresses = asyncHandler(async (req, res) => {
  sendSuccess(res, await User.listAddresses(req.user.id));
});

export const addAddress = asyncHandler(async (req, res) => {
  sendSuccess(res, await User.saveAddress(req.user.id, req.body), { status: 201 });
});

export const updateAddress = asyncHandler(async (req, res) => {
  if (!(await User.findAddress(req.params.id, req.user.id))) throw notFound('Address not found');
  sendSuccess(res, await User.saveAddress(req.user.id, req.body, req.params.id));
});

export const deleteAddress = asyncHandler(async (req, res) => {
  if (!(await User.deleteAddress(req.params.id, req.user.id))) throw notFound('Address not found');
  sendSuccess(res, null, { message: 'Address deleted' });
});

export const listPaymentMethods = asyncHandler(async (req, res) => {
  sendSuccess(res, await User.listPaymentMethods(req.user.id));
});

export const addPaymentMethod = asyncHandler(async (req, res) => {
  const { cardNumber, ...rest } = req.body;
  if (rest.type === 'card' && !cardNumber)
    throw badRequest('cardNumber is required for card payment methods');
  const last4 = cardNumber ? cardNumber.replace(/\s/g, '').slice(-4) : null;
  sendSuccess(res, await User.addPaymentMethod(req.user.id, { ...rest, last4 }), { status: 201 });
});

export const deletePaymentMethod = asyncHandler(async (req, res) => {
  if (!(await User.deletePaymentMethod(req.params.id, req.user.id)))
    throw notFound('Payment method not found');
  sendSuccess(res, null, { message: 'Payment method deleted' });
});

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await User.listSessions(req.user.id);
  sendSuccess(
    res,
    sessions.map((session) => ({ ...session, current: session.id === req.user.sessionId }))
  );
});

export const deleteSession = asyncHandler(async (req, res) => {
  if (!(await User.revokeSession(req.params.id, req.user.id))) throw notFound('Session not found');
  sendSuccess(res, null, { message: 'Session logged out' });
});
