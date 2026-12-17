import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isCredentialRequest = url.startsWith('/auth/login') || url.startsWith('/auth/register');
    // A rejected token means the session is over; wrong credentials are handled by the form
    if (error.response?.status === 401 && !isCredentialRequest && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Đã xảy ra lỗi, vui lòng thử lại') {
  const data = error?.response?.data;
  if (data?.details?.length) {
    return data.details.map((detail) => detail.message).join('. ');
  }
  if (data?.message) return data.message;
  if (error?.code === 'ERR_NETWORK') return 'Không kết nối được tới máy chủ';
  return fallback;
}

export default api;
