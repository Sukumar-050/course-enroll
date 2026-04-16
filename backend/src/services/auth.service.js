import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import {
  compareRefreshToken,
  hashRefreshToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from './token.service.js';

function sanitizeRole(requestedRole) {
  return requestedRole === 'instructor' ? 'instructor' : 'student';
}

async function issueTokens(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.hashedRefreshToken = await hashRefreshToken(refreshToken);
  user.lastActiveAt = new Date();
  await user.save({ validateBeforeSave: false });

  const safeUser = await User.findById(user._id).lean();

  return { accessToken, refreshToken, user: safeUser };
}

export async function registerUser(payload) {
  const existingUser = await User.findOne({ email: payload.email.toLowerCase() });

  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({
    ...payload,
    role: sanitizeRole(payload.role),
    email: payload.email.toLowerCase()
  });

  return issueTokens(await User.findById(user._id).select('+hashedRefreshToken'));
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +hashedRefreshToken');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account is currently deactivated', 403);
  }

  return issueTokens(user);
}

export async function refreshUserSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new AppError('Refresh token is required', 401);
  }

  let decoded;

  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch (_error) {
    throw new AppError('Refresh token is invalid or expired', 401);
  }

  const user = await User.findById(decoded.sub).select('+hashedRefreshToken');

  if (!user || !user.isActive) {
    throw new AppError('User account is unavailable', 401);
  }

  const matches = await compareRefreshToken(rawRefreshToken, user.hashedRefreshToken);

  if (!matches) {
    throw new AppError('Refresh token no longer matches the active session', 401);
  }

  return issueTokens(user);
}

export async function logoutUser(userId) {
  await User.findByIdAndUpdate(userId, { hashedRefreshToken: null, lastActiveAt: new Date() });
}

export async function getCurrentUser(userId) {
  const user = await User.findByIdAndUpdate(userId, { lastActiveAt: new Date() }, { new: true }).lean();

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
}
