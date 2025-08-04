import { ReactNode } from 'react';
import { usePermissions } from '@/contexts/PermissionsContext';
import { useAuth } from '@/contexts/AuthContext';
import { BlankPage } from '@/pages/BlankPage';

interface PermissionProtectedRouteProps {
  children: ReactNode;
  requiredPermissions: string[];
}

export function PermissionProtectedRoute({ children, requiredPermissions }: PermissionProtectedRouteProps) {
  const { hasAnyPermission } = usePermissions();
  const { user, loading } = useAuth();

  console.log('PermissionProtectedRoute: Checking permissions', {
    user: user?.email,
    userRole: user?.role,
    requiredPermissions,
    loading
  });

  if (loading) {
    console.log('PermissionProtectedRoute: Still loading user data');
    return <div>Loading...</div>;
  }

  if (!user) {
    console.log('PermissionProtectedRoute: No user found');
    return <BlankPage />;
  }

  const hasPermission = hasAnyPermission(requiredPermissions);
  console.log('PermissionProtectedRoute: Permission check result', {
    hasPermission,
    requiredPermissions
  });

  if (!hasPermission) {
    console.log('PermissionProtectedRoute: Access denied - insufficient permissions');
    return <BlankPage />;
  }

  console.log('PermissionProtectedRoute: Access granted');
  return <>{children}</>;
}