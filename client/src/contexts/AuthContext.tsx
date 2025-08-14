import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { login as apiLogin, logout as apiLogout, register as apiRegister } from '@/api/auth'

console.log('[AUTH_CONTEXT] AuthContext.tsx file loading...');

interface User {
  _id: string
  email: string
  role: string
  name?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (userData: any) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  console.log('[AUTH_CONTEXT] AuthProvider function called');
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  console.log('[AUTH_CONTEXT] Current state - user:', user, 'loading:', loading);

  useEffect(() => {
    console.log('[AUTH_CONTEXT] useEffect called - checking for stored token');
    const token = localStorage.getItem('accessToken')
    
    if (token) {
      console.log('[AUTH_CONTEXT] Token found:', token.substring(0, 50) + '...');
      try {
        // Split token and decode payload
        const tokenParts = token.split('.');
        if (tokenParts.length !== 3) {
          console.error('[AUTH_CONTEXT] Invalid token format - not 3 parts');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setLoading(false);
          return;
        }

        const payload = JSON.parse(atob(tokenParts[1]));
        console.log('[AUTH_CONTEXT] Decoded token payload:', payload);

        // Construct user object with proper validation
        const userData: User = {
          _id: payload.userId || payload.id || payload._id,
          email: payload.email,
          role: payload.role,
          name: payload.name
        };

        console.log('[AUTH_CONTEXT] Constructed user data:', userData);

        // Validate required fields
        if (!userData._id || !userData.email || !userData.role) {
          console.error('[AUTH_CONTEXT] Invalid token payload - missing required fields:', {
            hasId: !!userData._id,
            hasEmail: !!userData.email,
            hasRole: !!userData.role
          });
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setLoading(false);
          return;
        }

        setUser(userData);
        console.log('[AUTH_CONTEXT] User set from token successfully:', userData);
      } catch (error) {
        console.error('[AUTH_CONTEXT] Error parsing token:', error);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    } else {
      console.log('[AUTH_CONTEXT] No token found');
    }
    
    setLoading(false);
    console.log('[AUTH_CONTEXT] Loading set to false');
  }, [])

  const login = async (email: string, password: string) => {
    console.log('[AUTH_CONTEXT] Login called for email:', email);
    try {
      const response = await apiLogin(email, password)
      console.log('[AUTH_CONTEXT] Login API response:', response);

      if (response.user && response.accessToken) {
        // Ensure user object has all required fields
        const userData: User = {
          _id: response.user._id || response.user.id,
          email: response.user.email,
          role: response.user.role,
          name: response.user.name
        };

        console.log('[AUTH_CONTEXT] Setting user from login response:', userData);
        setUser(userData);
        
        localStorage.setItem('accessToken', response.accessToken);
        if (response.refreshToken) {
          localStorage.setItem('refreshToken', response.refreshToken);
        }
        console.log('[AUTH_CONTEXT] Login successful, user set');
      } else {
        console.error('[AUTH_CONTEXT] Invalid login response - missing user or token');
        throw new Error('Invalid login response');
      }
    } catch (error) {
      console.error('[AUTH_CONTEXT] Login error:', error);
      throw error
    }
  }

  const register = async (userData: any) => {
    console.log('[AUTH_CONTEXT] Register called for:', userData.email);
    try {
      const response = await apiRegister(userData)
      console.log('[AUTH_CONTEXT] Register API response:', response);

      if (response.user && response.accessToken) {
        // Ensure user object has all required fields
        const userObj: User = {
          _id: response.user._id || response.user.id,
          email: response.user.email,
          role: response.user.role,
          name: response.user.name
        };

        console.log('[AUTH_CONTEXT] Setting user from register response:', userObj);
        setUser(userObj);
        
        localStorage.setItem('accessToken', response.accessToken);
        console.log('[AUTH_CONTEXT] Registration successful, user set');
      } else {
        console.error('[AUTH_CONTEXT] Invalid register response - missing user or token');
        throw new Error('Invalid registration response');
      }
    } catch (error) {
      console.error('[AUTH_CONTEXT] Register error:', error);
      throw error
    }
  }

  const logout = () => {
    console.log('[AUTH_CONTEXT] Logout called');
    try {
      apiLogout()
      setUser(null)
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      console.log('[AUTH_CONTEXT] Logout successful');
    } catch (error) {
      console.error('[AUTH_CONTEXT] Logout error:', error);
    }
  }

  const value = {
    user,
    login,
    register,
    logout,
    loading
  }

  console.log('[AUTH_CONTEXT] AuthProvider rendering with value:', {
    user: user ? { _id: user._id, email: user.email, role: user.role } : null,
    loading
  });

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  console.log('[AUTH_CONTEXT] useAuth called');
  const context = useContext(AuthContext)
  if (context === undefined) {
    console.error('[AUTH_CONTEXT] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider')
  }
  console.log('[AUTH_CONTEXT] useAuth returning context with user:', 
    context.user ? { _id: context.user._id, email: context.user.email, role: context.user.role } : null
  );
  return context
}

console.log('[AUTH_CONTEXT] AuthContext.tsx file loaded successfully');