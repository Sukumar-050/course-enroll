import { refreshCookieOptions } from '../config/env.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshUserSession,
  registerUser
} from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const session = await registerUser(req.body);
  res.cookie('refreshToken', session.refreshToken, refreshCookieOptions);

  res.status(201).json({
    success: true,
    data: {
      accessToken: session.accessToken,
      user: session.user
    }
  });
});

export const login = asyncHandler(async (req, res) => {
  const session = await loginUser(req.body);
  res.cookie('refreshToken', session.refreshToken, refreshCookieOptions);

  res.status(200).json({
    success: true,
    data: {
      accessToken: session.accessToken,
      user: session.user
    }
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
  const session = await refreshUserSession(refreshToken);
  res.cookie('refreshToken', session.refreshToken, refreshCookieOptions);

  res.status(200).json({
    success: true,
    data: {
      accessToken: session.accessToken,
      user: session.user
    }
  });
});

export const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.user._id);
  res.clearCookie('refreshToken', refreshCookieOptions);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user._id);

  res.status(200).json({
    success: true,
    data: user
  });
});

