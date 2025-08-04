import api from './api';

// Description: Get current user profile
// Endpoint: GET /api/users/me
// Request: {}
// Response: { success: boolean, data: { _id: string, email: string, role: string, company?: string, address?: { street?: string, city?: string, state?: string, zipCode?: string, country?: string }, createdAt: string, lastLoginAt: string, isActive: boolean } }
export const getUserProfile = async () => {
  try {
    const response = await api.get('/api/users/me');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};