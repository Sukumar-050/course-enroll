import Notification from '../models/Notification.js';
import { getSocket } from '../socket/index.js';
import { getPagination } from '../utils/pagination.js';

function emitNotification(notification) {
  try {
    const io = getSocket();
    io.to(`user:${notification.recipient.toString()}`).emit('notification:new', notification);
  } catch (_error) {
    return null;
  }

  return null;
}

export async function createNotification(payload) {
  const notification = await Notification.create(payload);
  emitNotification(notification.toObject());
  return notification;
}

export async function createBulkNotifications(recipients, payloadBuilder) {
  if (!recipients.length) return [];

  const docs = recipients.map((recipient) => ({
    recipient,
    ...payloadBuilder(recipient)
  }));
  const notifications = await Notification.insertMany(docs, { ordered: false });

  notifications.forEach((notification) => emitNotification(notification.toObject()));

  return notifications;
}

export async function getUserNotifications(userId, query) {
  const { page, limit, skip } = getPagination(query);
  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments({ recipient: userId }),
    Notification.countDocuments({ recipient: userId, isRead: false })
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    },
    unreadCount
  };
}

export async function markNotificationRead(notificationId, userId) {
  return Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true },
    { new: true }
  ).lean();
}

export async function markAllNotificationsRead(userId) {
  await Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true });
  return { success: true };
}

