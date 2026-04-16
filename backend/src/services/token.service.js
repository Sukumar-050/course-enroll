import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export function signAccessToken(user) {
  return jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
    subject: user._id.toString(),
    expiresIn: env.JWT_ACCESS_EXPIRES_IN
  });
}

export function signRefreshToken(user) {
  return jwt.sign({ role: user.role }, env.JWT_REFRESH_SECRET, {
    subject: user._id.toString(),
    expiresIn: env.JWT_REFRESH_EXPIRES_IN
  });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

export async function hashRefreshToken(token) {
  return bcrypt.hash(token, 10);
}

export function compareRefreshToken(token, hashedToken) {
  if (!hashedToken) return false;
  return bcrypt.compare(token, hashedToken);
}

