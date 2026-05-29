import axios from 'axios';
import type { IApiResponse } from '@clotheshub/shared';

const api = axios.create({
  baseURL: 'http://localhost:3000/api/merchant',
  timeout: 10000,
});

// Request interceptor: attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('merchant_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: unified error handling
api.interceptors.response.use(
  (response) => {
    const data = response.data as IApiResponse<unknown>;
    if (data.code !== 0) {
      return Promise.reject(new Error(data.message || '请求失败'));
    }
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('merchant_token');
      localStorage.removeItem('merchant_user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data?.message || error.message);
  }
);

export default api;
