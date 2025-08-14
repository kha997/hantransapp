import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  console.log('[PROTECTED_ROUTE] ProtectedRoute check:', {
    user: user?.email || 'null',
    loading,
    hasUser: !!user,
    timestamp: new Date().toISOString()
  });

  // Show loading while checking authentication
  if (loading) {
    console.log('[PROTECTED_ROUTE] Still loading, showing loading state');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    console.log('[PROTECTED_ROUTE] No user found, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  console.log('[PROTECTED_ROUTE] User authenticated, rendering protected content');
  return <>{children}</>;
}