import asyncHandler from '../utils/asyncHandler.js';
import { getDashboardAnalytics } from '../services/analytics.service.js';

export const getOverviewAnalytics = asyncHandler(async (req, res) => {
  const analytics = await getDashboardAnalytics(req.user);

  res.status(200).json({
    success: true,
    data: analytics
  });
});
