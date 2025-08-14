import api from './api';

console.log('[AUTH_API] Auth API module loading...');

// Description: User login with email and password
// Endpoint: POST /api/auth/login
// Request: { email: string, password: string }
// Response: { success: boolean, user: User, accessToken: string, refreshToken?: string }
export const login = async (email: string, password: string) => {
  console.log('[AUTH_API] Login attempt with credentials:', { 
    email: email, 
    password: '***',
    emailType: typeof email,
    emailLength: email?.length,
    emailValue: email
  });

  if (!email || !password) {
    console.error('[AUTH_API] Missing email or password:', { 
      hasEmail: !!email, 
      hasPassword: !!password,
      emailValue: email,
      passwordValue: password ? '***' : 'undefined'
    });
    throw new Error('Email and password are required');
  }

  const requestBody = {
    email: email,
    password: password
  };

  console.log('[AUTH_API] Making login API request with:', { 
    email: requestBody.email,
    password: '***',
    requestBodyKeys: Object.keys(requestBody),
    fullRequestBody: { ...requestBody, password: '***' }
  });

  try {
    const response = await api.post('/api/auth/login', requestBody);
    console.log('[AUTH_API] Login response received:', { 
      success: response.data?.success,
      hasUser: !!response.data?.user,
      hasToken: !!response.data?.accessToken 
    });
    return response.data;
  } catch (error: any) {
    console.error('[AUTH_API] Login error:', error);
    console.error('[AUTH_API] Error details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: User logout
// Endpoint: POST /api/auth/logout
// Request: {}
// Response: { success: boolean, message: string }
export const logout = async () => {
  console.log('[AUTH_API] Logout attempt');
  try {
    const response = await api.post('/api/auth/logout');
    console.log('[AUTH_API] Logout response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[AUTH_API] Logout error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: User registration
// Endpoint: POST /api/auth/register
// Request: { name: string, email: string, password: string, role?: string }
// Response: { success: boolean, user: User, accessToken: string }
export const register = async (userData: { name: string; email: string; password: string; role?: string }) => {
  console.log('[AUTH_API] Register attempt for:', { 
    email: userData.email, 
    name: userData.name,
    role: userData.role 
  });
  try {
    const response = await api.post('/api/auth/register', userData);
    console.log('[AUTH_API] Register response received:', { 
      success: response.data?.success,
      hasUser: !!response.data?.user,
      hasToken: !!response.data?.accessToken 
    });
    return response.data;
  } catch (error: any) {
    console.error('[AUTH_API] Register error:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

console.log('[AUTH_API] Auth API module loaded successfully');