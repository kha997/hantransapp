import api from './api';

// Description: Get current user profile
// Endpoint: GET /api/users/me
// Request: {}
// Response: { success: boolean, data: User }
export const getCurrentUser = async () => {
  try {
    console.log('[USERS_API] Fetching current user profile...');
    const response = await api.get('/api/users/me');
    console.log('[USERS_API] Current user profile fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[USERS_API] Error fetching current user profile:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};