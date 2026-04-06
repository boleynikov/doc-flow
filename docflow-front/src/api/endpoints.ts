export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/Auth/login',
    REGISTER: '/Auth/register',
  },
  ADMIN: {
    USERS: '/Admin/users',
    CREATE_USER: '/Admin/create-user',
    UPDATE_ROLES: '/Admin/update-roles',
    DELETE_USER: (userName: string) => `/Admin/delete-user/${userName}`,
  },
  DOCUMENTS: {
    BASE: '/Documents',
    // Можно добавлять динамические пути функцией
    GET_BY_ID: (id: string | number) => `/Documents/${id}`,
  },
  CHAT: {
    MESSAGES: '/Chat/messages',
  }
} as const; // as const делает объект неизменяемым (read-only)