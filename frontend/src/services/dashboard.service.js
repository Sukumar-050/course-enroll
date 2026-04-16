import api, { unwrapResponse } from './api.js';

export const dashboardService = {
  async analytics() {
    return unwrapResponse(await api.get('/analytics/overview'));
  },
  async notifications(params) {
    return unwrapResponse(await api.get('/notifications', { params }));
  },
  async markNotificationRead(notificationId) {
    return unwrapResponse(await api.patch(`/notifications/${notificationId}/read`));
  },
  async markAllNotificationsRead() {
    return unwrapResponse(await api.patch('/notifications/read-all'));
  },
  async recommendations() {
    return unwrapResponse(await api.get('/recommendations/me'));
  },
  async leaderboard() {
    return unwrapResponse(await api.get('/users/leaderboard'));
  },
  async users(params) {
    return unwrapResponse(await api.get('/users', { params }));
  },
  async updateUser(userId, payload) {
    return unwrapResponse(await api.patch(`/users/${userId}`, payload));
  }
};

