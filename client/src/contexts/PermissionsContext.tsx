import React, { createContext, useContext, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { getUserPermissions } from '@/utils/permissions';

interface PermissionsContextType {
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

const PermissionsContext = createContext<PermissionsContextType | undefined>(undefined);

interface PermissionsProviderProps {
  children: ReactNode;
}

export function PermissionsProvider({ children }: PermissionsProviderProps) {
  const { user } = useAuth();

  const hasPermission = (permission: string): boolean => {
    if (!user) {
      console.log('PermissionsContext: No user, denying permission', permission);
      return false;
    }

    const userPermissions = getUserPermissions(user.role);
    const result = userPermissions.includes(permission);
    
    console.log('PermissionsContext: Permission check', {
      user: user.email,
      role: user.role,
      permission,
      userPermissions,
      result
    });
    
    return result;
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    if (!user) {
      console.log('PermissionsContext: No user, denying any permissions', permissions);
      return false;
    }

    const result = permissions.some(permission => hasPermission(permission));
    console.log('PermissionsContext: Any permission check', {
      user: user.email,
      role: user.role,
      permissions,
      result
    });
    
    return result;
  };

  const hasAllPermissions = (permissions: string[]): boolean => {
    if (!user) {
      console.log('PermissionsContext: No user, denying all permissions', permissions);
      return false;
    }

    const result = permissions.every(permission => hasPermission(permission));
    console.log('PermissionsContext: All permissions check', {
      user: user.email,
      role: user.role,
      permissions,
      result
    });
    
    return result;
  };

  return (
    <PermissionsContext.Provider value={{ hasPermission, hasAnyPermission, hasAllPermissions }}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions(): PermissionsContextType {
  const context = useContext(PermissionsContext);
  if (context === undefined) {
    throw new Error('usePermissions must be used within a PermissionsProvider');
  }
  return context;
}