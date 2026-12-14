import axios from 'axios';

// Base address of the Express server, read from .env (Vite exposes VITE_* variables)
export const SERVER_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// One shared Axios instance for the whole app
const api = axios.create({
  baseURL: `${SERVER_URL}/api`
});

// Request interceptor: attach the JWT from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dinesync_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: if the token is expired/invalid (401), log the user out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('dinesync_token');
      localStorage.removeItem('dinesync_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Turns any Axios error into a readable message for the UI
export const getErrorMessage = (error) => {
  const data = error.response?.data;
  if (data?.errors?.length) {
    return data.errors.map((e) => e.message).join(', ');
  }
  return data?.message || error.message || 'Something went wrong';
};

export default api;
