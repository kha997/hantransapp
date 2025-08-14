import api from './api';
import { getContractorRates } from './rates';

export interface Contractor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  languagePairs: Array<{
    source: string;
    target: string;
  }>;
  specializations: string[];
  certifications: string[];
  ratePerWord: number;
  ratePerPage: number;
  qualityRating: number;
  deadlineCompliance: number;
  totalJobsCompleted: number;
  totalEarnings: number;
  availability: 'available' | 'busy' | 'unavailable';
  lastActive: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  rates?: any[];
}

// Single source of truth for contractor mock data
const MOCK_CONTRACTORS_DATA = {
  '1': {
    _id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    languagePairs: [
      { source: 'en', target: 'vi' },
      { source: 'vi', target: 'en' }
    ],
    languages: ['en-vi', 'vi-en'], // Keep for fallback
    specializations: ['legal', 'medical'],
    certifications: ['Legal Translation Certificate', 'Medical Translation Certificate'],
    ratePerWord: 0.10,
    ratePerPage: 25.00,
    availability: 'available',
    qualityRating: 4.8,
    deadlineCompliance: 95,
    totalJobsCompleted: 45,
    totalEarnings: 12500,
    lastActive: '2024-01-15T10:30:00Z',
    notes: 'Experienced legal and medical translator',
    completedTasks: 45,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  '2': {
    _id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    phone: '+1234567891',
    languagePairs: [
      { source: 'zh', target: 'en' },
      { source: 'en', target: 'zh' }
    ],
    languages: ['zh-en', 'en-zh'], // Keep for fallback
    specializations: ['technical', 'business'],
    certifications: ['Technical Translation Certificate'],
    ratePerWord: 0.11,
    ratePerPage: 28.00,
    availability: 'busy',
    qualityRating: 4.9,
    deadlineCompliance: 98,
    totalJobsCompleted: 62,
    totalEarnings: 18750,
    lastActive: '2024-01-14T15:45:00Z',
    notes: 'Specialist in technical and business translations',
    completedTasks: 62,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
};

// Description: Get all contractors with their rates
// Endpoint: GET /api/contractors
// Request: { page?: number, limit?: number, search?: string }
// Response: { contractors: Array<Contractor>, pagination: { page: number, limit: number, total: number, pages: number } }
export const getContractors = async (params?: any) => {
  // Mocking the response with rates included
  return new Promise(async (resolve) => {
    setTimeout(async () => {
      console.log('[CONTRACTORS_API] getContractors - Using centralized mock data');
      
      // Use the centralized mock data
      const mockContractors = Object.values(MOCK_CONTRACTORS_DATA);

      // Get current rates for each contractor from the same store used by rates functions
      for (let contractor of mockContractors) {
        try {
          console.log('[CONTRACTORS_API] Getting rates for contractor:', contractor._id);
          const ratesResponse = await getContractorRates(contractor._id) as any;
          contractor.rates = ratesResponse.rates || [];
          console.log('[CONTRACTORS_API] Contractor', contractor._id, 'has', contractor.rates.length, 'rates');
        } catch (error) {
          console.error('[CONTRACTORS_API] Error getting rates for contractor', contractor._id, ':', error);
          contractor.rates = [];
        }
      }

      console.log('[CONTRACTORS_API] Returning contractors with updated rates');
      resolve({
        contractors: mockContractors,
        pagination: {
          page: 1,
          limit: 10,
          total: mockContractors.length,
          pages: 1
        }
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get('/api/contractors', { params });
  // } catch (error) {
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Description: Create a new contractor
// Endpoint: POST /api/contractors
// Request: Omit<Contractor, '_id' | 'createdAt' | 'updatedAt' | 'totalJobsCompleted' | 'totalEarnings'>
// Response: { success: boolean, contractor: Contractor, message: string }
export const createContractor = async (contractorData: any) => {
  try {
    console.log('[CONTRACTORS_API] Creating contractor with data:', contractorData);
    const response = await api.post('/api/contractors', contractorData);
    console.log('[CONTRACTORS_API] Contractor created successfully:', response.data);
    return {
      success: response.data.success,
      contractor: response.data.data.contractor,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('[CONTRACTORS_API] Error creating contractor:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update contractor information
// Endpoint: PUT /api/contractors/:id
// Request: Partial<Contractor>
// Response: { success: boolean, message: string }
export const updateContractor = async (contractorId: string, contractorData: any) => {
  try {
    console.log('[CONTRACTORS_API] Updating contractor:', contractorId, 'with data:', contractorData);
    const response = await api.put(`/api/contractors/${contractorId}`, contractorData);
    console.log('[CONTRACTORS_API] Contractor updated successfully:', response.data);
    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('[CONTRACTORS_API] Error updating contractor:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get contractor by ID
// Endpoint: GET /api/contractors/:id
// Request: {}
// Response: { contractor: Contractor }
export const getContractorById = async (contractorId: string) => {
  // Mocking the response using centralized mock data
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('[CONTRACTORS_API] getContractorById - Using centralized mock data for ID:', contractorId);

      // Use the centralized mock data
      const contractor = MOCK_CONTRACTORS_DATA[contractorId];
      if (!contractor) {
        throw new Error('Contractor not found');
      }

      console.log('[CONTRACTORS_API] Contractor found:', contractor.name);
      resolve({
        contractor: { ...contractor } // Create a copy to avoid mutations
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   console.log('[CONTRACTORS_API] Fetching contractor by ID:', contractorId);
  //   const response = await api.get(`/api/contractors/${contractorId}`);
  //   console.log('[CONTRACTORS_API] Contractor fetched successfully:', response.data);
  //   return {
  //     contractor: response.data.data.contractor
  //   };
  // } catch (error: any) {
  //   console.error('[CONTRACTORS_API] Error fetching contractor by ID:', error);
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Description: Delete contractor
// Endpoint: DELETE /api/contractors/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteContractor = async (contractorId: string) => {
  try {
    console.log('[CONTRACTORS_API] Deleting contractor:', contractorId);
    const response = await api.delete(`/api/contractors/${contractorId}`);
    console.log('[CONTRACTORS_API] Contractor deleted successfully:', response.data);
    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('[CONTRACTORS_API] Error deleting contractor:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get contractor tasks
// Endpoint: GET /api/contractors/:id/tasks
// Request: {}
// Response: { tasks: Array<{ orderId: string, title: string, deadline: string, status: string, earnings?: number }> }
export const getContractorTasks = async (contractorId: string) => {
  try {
    console.log('[CONTRACTORS_API] Fetching contractor tasks for ID:', contractorId);
    const response = await api.get(`/api/contractors/${contractorId}/tasks`);
    console.log('[CONTRACTORS_API] Contractor tasks fetched successfully:', response.data);
    return {
      tasks: response.data.data.tasks
    };
  } catch (error: any) {
    console.error('[CONTRACTORS_API] Error fetching contractor tasks:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};