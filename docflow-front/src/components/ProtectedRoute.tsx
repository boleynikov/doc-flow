// src/components/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';

type Props = {
  permission?: string;
}

export const ProtectedRoute = ({ permission }: Props) => {
  const { token, hasPermission } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};