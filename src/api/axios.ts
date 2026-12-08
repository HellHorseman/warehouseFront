import axios from 'axios';
import { useAuthStore } from '../store/authStore';

// Если мы в режиме разработки (Vite), используем localhost:8080
// Если в продакшене (собранный билд), используем относительный путь /api (Nginx проксирует)
const isDev = import.meta.env.DEV;
const baseURL = isDev ? 'http://localhost:8080/api' : '/api';

export const api = axios.create({
    baseURL,
});

api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Если токен невалиден или истек (401 или 403) — разлогиниваем
        if (error.response?.status === 401 || error.response?.status === 403) {
            useAuthStore.getState().logout();
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);