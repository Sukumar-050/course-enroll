import api, { unwrapResponse } from './api.js';

export const authService = {
  async login(payload) {
    return unwrapResponse(await api.post('/auth/login', payload));
  },
  async register(payload) {
    return unwrapResponse(await api.post('/auth/register', payload));
  },
  async refresh() {
    return unwrapResponse(await api.post('/auth/refresh', {}));
  },
  async logout() {
    return unwrapResponse(await api.post('/auth/logout'));
  },
  async me() {
    return unwrapResponse(await api.get('/auth/me'));
  }
};

