import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL});
api.interceptors.request.use(cfg => {
    const token = localStorage.getItem('token');
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
    return cfg;
});

api.interceptors.response.use(response => response, err => {
    if(err.response?.status === 401 && !location.pathname.includes("/login")) {
        localStorage.removeItem('token');
        location.href = '/login';
    }
    return Promise.reject(err);
}) 

export default api;