import api from './api';

export interface Client {
  _id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  address: string;
  clientType: 'individual' | 'corporate' | 'law_office' | 'notary_partner';
  preferredLanguages: string[];
  discountRate: number;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string;
  loyaltyStatus: 'bronze' | 'silver' | 'gold' | 'platinum';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

// Description: Get all clients with optional filtering
// Endpoint: GET /api/clients
// Request: { clientType?: string, loyaltyStatus?: string, search?: string, page?: number, limit?: number }
// Response: { success: boolean, data: { clients: Client[], total: number, page: number, totalPages: number }, message: string }
export const getClients = async (params?: any) => {
  try {
    const response = await api.get('/api/clients', { params });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new client
// Endpoint: POST /api/clients
// Request: Omit<Client, '_id' | 'createdAt' | 'updatedAt' | 'totalOrders' | 'totalSpent'>
// Response: { success: boolean, data: { client: Client }, message: string }
export const createClient = async (clientData: any) => {
  try {
    const response = await api.post('/api/clients', clientData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update client information
// Endpoint: PUT /api/clients/:id
// Request: Partial<Client>
// Response: { success: boolean, data: { client: Client }, message: string }
export const updateClient = async (clientId: string, clientData: any) => {
  try {
    const response = await api.put(`/api/clients/${clientId}`, clientData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get client by ID
// Endpoint: GET /api/clients/:id
// Request: {}
// Response: { success: boolean, data: { client: Client }, message: string }
export const getClientById = async (clientId: string) => {
  try {
    const response = await api.get(`/api/clients/${clientId}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete client
// Endpoint: DELETE /api/clients/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteClient = async (clientId: string) => {
  try {
    const response = await api.delete(`/api/clients/${clientId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};