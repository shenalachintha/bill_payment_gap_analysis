import axios from 'axios';
import { isJwtExpired } from '../utils/authToken';

const normalizeBaseUrl = (value) => value.replace(/\/+$/, '');

const apiBaseUrl = normalizeBaseUrl(
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:5000/api'
);

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request Interceptor: Attach JWT Token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('leco_token');
    if (token && !isJwtExpired(token)) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      localStorage.removeItem('leco_token');
      localStorage.removeItem('leco_user');
      if (config.headers?.Authorization) {
        delete config.headers.Authorization;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global handling of unauthorized or server errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('leco_token');
      localStorage.removeItem('leco_user');
      // Redirect to login or dispatch auth error if needed in future phase
    }
    return Promise.reject(error);
  }
);

export default apiClient;
