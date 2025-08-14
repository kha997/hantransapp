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

    console.log('PermissionsContext: Checking permission for user:', {
      email: user.email,
      role: user.role,
      permission: permission
    });

    const userPermissions = getUserPermissions(user.role);
    const result = userPermissions.includes(permission);

    console.log('PermissionsContext: Permission check result:', {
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

    console.log('PermissionsContext: Checking ANY permissions for user:', {
      email: user.email,
      role: user.role,
      permissions: permissions
    });

    const userPermissions = getUserPermissions(user.role);
    const result = permissions.some(permission => userPermissions.includes(permission));
    
    console.log('PermissionsContext: Any permission check result:', {
      user: user.email,
      role: user.role,
      permissions,
      userPermissions,
      result
    });

    return result;
  };

  const hasAllPermissions = (permissions: string[]): boolean => {
    if (!user) {
      console.log('PermissionsContext: No user, denying all permissions', permissions);
      return false;
    }

    console.log('PermissionsContext: Checking ALL permissions for user:', {
      email: user.email,
      role: user.role,
      permissions: permissions
    });

    const userPermissions = getUserPermissions(user.role);
    const result = permissions.every(permission => userPermissions.includes(permission));
    
    console.log('PermissionsContext: All permissions check result:', {
      user: user.email,
      role: user.role,
      permissions,
      userPermissions,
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