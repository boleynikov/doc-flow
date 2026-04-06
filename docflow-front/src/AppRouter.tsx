// src/AppRouter.tsx
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { MainLayout } from './components/MainLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { UsersPage } from './pages/admin/UsersPage';
import { DocumentsPage } from './pages/documents/DocumentsPage';

const UnauthorizedPage = () => <div>403 - Доступ заборонено</div>;

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />, 
    children: [
      {
        element: <MainLayout><Outlet /></MainLayout>,
        children: [
          { path: '/', element: <Navigate to="/documents" replace /> },
          { 
            path: '/documents', 
            element: <DocumentsPage /> 
          },
          { 
            path: '/admin/users', 
            element: <ProtectedRoute permission="admin.all" />,
            children: [{ index: true, element: <UsersPage /> }]
          },
        ],
      },
    ],
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  }
]);

export const AppRouter = () => <RouterProvider router={router} />;