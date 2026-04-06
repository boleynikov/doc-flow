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
    BY_ID: (id: string | number) => `/Documents/${id}`,
    UPLOAD_AND_ANALYZE: `/Documents/upload-and-analyze`,
    Download: (id: string | number) => `/Documents/download/${id}`,
  },
  CHAT: {
    MESSAGES: '/Chat/messages',
  }
} as const; // as const делает объект неизменяемым (read-only)