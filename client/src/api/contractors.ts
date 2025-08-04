import api from './api';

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
}

// Description: Get all contractors with optional filtering
// Endpoint: GET /api/contractors
// Request: { availability?: string, specialization?: string, languagePair?: string, page?: number, limit?: number }
// Response: { contractors: Contractor[], total: number, page: number, totalPages: number }
export const getContractors = async (params?: any) => {
  try {
    const response = await api.get('/api/contractors', { params });
    return {
      contractors: response.data.data.contractors,
      total: response.data.data.total,
      page: response.data.data.page,
      totalPages: response.data.data.totalPages
    };
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new contractor
// Endpoint: POST /api/contractors
// Request: Omit<Contractor, '_id' | 'createdAt' | 'updatedAt' | 'totalJobsCompleted' | 'totalEarnings'>
// Response: { success: boolean, contractor: Contractor, message: string }
export const createContractor = async (contractorData: any) => {
  try {
    const response = await api.post('/api/contractors', contractorData);
    return {
      success: response.data.success,
      contractor: response.data.data.contractor,
      message: response.data.message
    };
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update contractor information
// Endpoint: PUT /api/contractors/:id
// Request: Partial<Contractor>
// Response: { success: boolean, message: string }
export const updateContractor = async (contractorId: string, contractorData: any) => {
  try {
    const response = await api.put(`/api/contractors/${contractorId}`, contractorData);
    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get contractor by ID
// Endpoint: GET /api/contractors/:id
// Request: {}
// Response: { contractor: Contractor }
export const getContractorById = async (contractorId: string) => {
  try {
    const response = await api.get(`/api/contractors/${contractorId}`);
    return {
      contractor: response.data.data.contractor
    };
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete contractor
// Endpoint: DELETE /api/contractors/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteContractor = async (contractorId: string) => {
  try {
    const response = await api.delete(`/api/contractors/${contractorId}`);
    return {
      success: response.data.success,
      message: response.data.message
    };
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get contractor tasks
// Endpoint: GET /api/contractors/:id/tasks
// Request: {}
// Response: { tasks: Array<{ orderId: string, title: string, deadline: string, status: string }> }
export const getContractorTasks = async (contractorId: string) => {
  try {
    const response = await api.get(`/api/contractors/${contractorId}/tasks`);
    return {
      tasks: response.data.data.tasks
    };
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};