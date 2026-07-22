import axios, { AxiosError } from 'axios';
import type { ApiErrorBody } from '../types';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const client = axios.create({ baseURL });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (error: AxiosError<{ error?: { message?: string; details?: ApiErrorBody['details'] } }>) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.error?.message || error.message || 'Unexpected error';
    const details = error.response?.data?.error?.details;

    if (status === 401) {
      const isLogin = error.config?.url?.includes('/auth/login');
      if (!isLogin) {
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }

    return Promise.reject({ message, details, status } satisfies ApiErrorBody);
  }
);

export default client;
