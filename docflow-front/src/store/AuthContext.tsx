import { createContext, useContext, useState } from 'react';
import { jwtDecode } from 'jwt-decode';

type AuthContextType = {
  token: string | null;
  user: any;
  login: (token: string) => void;
  logout: () => void;
  hasPermission: (perm: string) => boolean;
}

const AuthContext = createContext<AuthContextType>(null!);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const user: any = token ? jwtDecode(token) : null;

  const login = (newToken: string) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const hasPermission = (perm: string) => {
    if (!user?.permission) return false;
    const perms = Array.isArray(user.permission) ? user.permission : [user.permission];
    return perms.includes(perm) || perms.includes('admin.all');
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);