import asyncHandler from '../utils/asyncHandler.js';
import { getLeaderboard, listUsers, updateUser } from '../services/user.service.js';

export const listPlatformUsers = asyncHandler(async (req, res) => {
  const result = await listUsers(req.query);

  res.status(200).json({
    success: true,
    data: result
  });
});

export const updatePlatformUser = asyncHandler(async (req, res) => {
  const user = await updateUser(req.params.userId, req.body);

  res.status(200).json({
    success: true,
    data: user
  });
});

export const leaderboard = asyncHandler(async (_req, res) => {
  const items = await getLeaderboard();

  res.status(200).json({
    success: true,
    data: items
  });
});

