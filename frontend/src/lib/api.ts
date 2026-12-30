import axios from 'axios';

export const API_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';
const TOKEN_KEY: string = import.meta.env.VITE_TOKEN_KEY || 'chat_token';

export const tokenStore = {
  key: TOKEN_KEY,
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 20000 });

// The backend reads a `token` header, not `Authorization`.
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.set('token', token);
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  const message: string = error.response?.data?.message ?? (error.response ? `Server error (${error.response.status})` : 'Cannot reach the server. Try again.');
  // Bad or expired tokens come back as 500, so match on the message.
  if (tokenStore.get() && /jwt|invalid (token|signature)/i.test(message)) {
    tokenStore.clear();
    window.location.assign('/login');
  }
  return Promise.reject(new Error(message));
});
