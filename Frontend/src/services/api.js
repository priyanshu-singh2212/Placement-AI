import axios from 'axios';

const rawUrl = (import.meta.env.VITE_API_URL || 'https://placement-ai-nuap.onrender.com').replace(/\/+$/, '');
const baseURL = rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`;

const API = axios.create({ baseURL });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const blocked = status === 403 && /blocked/i.test(error.response.data?.message);
    if (localStorage.getItem('token') && (status === 401 || blocked)) {
      window.dispatchEvent(new CustomEvent('session-ended', { detail: error.response.data?.message }));
    }
    return Promise.reject(error);
  }
);

export const errorText = (e) =>
  e.response?.data?.message || 'Cannot reach the server. Check that the backend is running.';

export default API;
