import api, { unwrapResponse } from './api.js';

export const courseService = {
  async list(params) {
    return unwrapResponse(await api.get('/courses', { params }));
  },
  async get(courseId) {
    return unwrapResponse(await api.get(`/courses/${courseId}`));
  },
  async create(payload) {
    return unwrapResponse(await api.post('/courses', payload));
  },
  async update(courseId, payload) {
    return unwrapResponse(await api.patch(`/courses/${courseId}`, payload));
  },
  async remove(courseId) {
    return unwrapResponse(await api.delete(`/courses/${courseId}`));
  },
  async announce(courseId, payload) {
    return unwrapResponse(await api.post(`/courses/${courseId}/announcements`, payload));
  },
  async roster(courseId) {
    return unwrapResponse(await api.get(`/courses/${courseId}/roster`));
  }
};

