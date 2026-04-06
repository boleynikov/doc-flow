import axios from 'axios';

// 1. Создаем экземпляр с базовыми настройками
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5148/api', // Замени на свой порт
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. Интерцептор ЗАПРОСА (Request)
// Добавляет токен в каждый исходящий запрос
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 3. Интерцептор ОТВЕТА (Response)
// Ловит ошибки (например, если токен протух)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Если сервер вернул 401 (Unauthorized), разлогиниваем пользователя
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      // Можно сделать редирект на логин через window.location
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;