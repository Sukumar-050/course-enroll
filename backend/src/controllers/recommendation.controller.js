import asyncHandler from '../utils/asyncHandler.js';
import { getRecommendationsForUser } from '../services/recommendation.service.js';

export const myRecommendations = asyncHandler(async (req, res) => {
  const recommendations = await getRecommendationsForUser(req.user._id);

  res.status(200).json({
    success: true,
    data: recommendations
  });
});

