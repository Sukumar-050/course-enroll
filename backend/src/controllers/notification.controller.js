import asyncHandler from '../utils/asyncHandler.js';
import {
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from '../services/notification.service.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const result = await getUserNotifications(req.user._id, req.query);

  res.status(200).json({
    success: true,
    data: result
  });
});

export const readNotification = asyncHandler(async (req, res) => {
  const notification = await markNotificationRead(req.params.notificationId, req.user._id);

  res.status(200).json({
    success: true,
    data: notification
  });
});

export const readAllNotifications = asyncHandler(async (req, res) => {
  const result = await markAllNotificationsRead(req.user._id);

  res.status(200).json({
    success: true,
    data: result
  });
});

