import axios from 'axios';

export const TOKEN_KEY = 'zw_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired/invalid token while logged in -> let the AuthContext log the user out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new Event('zw:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const errMsg = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.';

export const imageUrl = (path) => {
  if (!path) return null;

  if (path.startsWith('http')) {
    return path;
  }

  return `${import.meta.env.VITE_SERVER_URL || ''}${path}`;
};
export default api;
