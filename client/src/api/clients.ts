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

// Description: Get a list of clients
// Endpoint: GET /api/clients
// Request: { page?: number, limit?: number, search?: string }
// Response: { success: boolean, clients: Array<Client>, total: number, page: number, totalPages: number }
export const getClients = async (params?: { page?: number; limit?: number; search?: string }) => {
  console.log('[CLIENTS_API] getClients called with params:', params);
  
  try {
    console.log('[CLIENTS_API] Making API request to /api/clients');
    const response = await api.get('/api/clients', { params });
    console.log('[CLIENTS_API] Raw API response:', response);
    console.log('[CLIENTS_API] Response data:', response.data);
    console.log('[CLIENTS_API] Response data type:', typeof response.data);
    
    if (response.data && response.data.clients) {
      console.log('[CLIENTS_API] Found clients array with length:', response.data.clients.length);
      console.log('[CLIENTS_API] First few clients:', response.data.clients.slice(0, 3));
    } else {
      console.error('[CLIENTS_API] No clients array in response:', response.data);
    }
    
    return response.data;
  } catch (error: any) {
    console.error('[CLIENTS_API] getClients error:', error);
    console.error('[CLIENTS_API] Error response:', error.response);
    console.error('[CLIENTS_API] Error response data:', error.response?.data);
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