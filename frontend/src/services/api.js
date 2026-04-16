import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

let accessToken = localStorage.getItem('lms_access_token') || '';
let refreshPromise = null;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token) {
  accessToken = token || '';

  if (accessToken) {
    localStorage.setItem('lms_access_token', accessToken);
  } else {
    localStorage.removeItem('lms_access_token');
  }
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {};
    const isAuthEndpoint =
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/register') ||
      originalRequest.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        refreshPromise =
          refreshPromise ||
          axios
            .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true })
            .then((response) => response.data.data.accessToken)
            .finally(() => {
              refreshPromise = null;
            });

        const nextToken = await refreshPromise;
        setAccessToken(nextToken);
        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${nextToken}`
        };

        return api(originalRequest);
      } catch (refreshError) {
        setAccessToken('');
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export function unwrapResponse(response) {
  return response.data.data;
}

export default api;

