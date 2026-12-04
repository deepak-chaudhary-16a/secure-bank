import axios from 'axios';

const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use((c) => {
  const t = localStorage.getItem('nb-token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && localStorage.getItem('nb-token')) {
    localStorage.removeItem('nb-token');
    window.location.href = '/login';
  }
  e.message = e.response?.data?.message || (e.request ? 'Cannot reach server. Is the backend running?' : e.message);
  return Promise.reject(e);
});
export default api;
