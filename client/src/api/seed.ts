import api from './api';

// Description: Seed admin user
// Endpoint: POST /api/seed/admin
// Request: {}
// Response: { success: boolean, data: object, message: string }
export const seedAdminUser = async () => {
  try {
    console.log('Frontend API: Seeding admin user');
    const response = await api.post('/api/seed/admin');
    console.log('Frontend API: Admin user seeding response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Admin user seeding failed:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Seed pricing rules
// Endpoint: POST /api/seed/pricing
// Request: {}
// Response: { success: boolean, data: object, message: string }
export const seedPricingRules = async () => {
  try {
    console.log('Frontend API: Seeding pricing rules');
    const response = await api.post('/api/seed/pricing');
    console.log('Frontend API: Pricing rules seeding response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Pricing rules seeding failed:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Seed sample data (clients, contractors, orders)
// Endpoint: POST /api/seed/sample-data
// Request: {}
// Response: { success: boolean, data: object, message: string }
export const seedSampleData = async () => {
  try {
    console.log('Frontend API: Seeding sample data');
    const response = await api.post('/api/seed/sample-data');
    console.log('Frontend API: Sample data seeding response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Sample data seeding failed:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Seed all data (admin, pricing, sample data)
// Endpoint: POST /api/seed/all
// Request: {}
// Response: { success: boolean, data: object, message: string }
export const seedAllData = async () => {
  try {
    console.log('Frontend API: Seeding all data');
    const response = await api.post('/api/seed/all');
    console.log('Frontend API: All data seeding response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: All data seeding failed:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};