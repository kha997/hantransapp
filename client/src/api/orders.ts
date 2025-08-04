import api from './api';

export interface Order {
  _id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
  wordCount: number;
  pageCount: number;
  urgencyLevel: 'standard' | 'urgent' | 'express';
  needsNotarization: boolean;
  specialInstructions: string;
  status: 'new' | 'quoted' | 'awaiting_payment' | 'paid' | 'in_progress' | 'completed' | 'delivered' | 'archived';
  basePrice: number;
  urgencyFee: number;
  notarizationFee: number;
  totalPrice: number;
  estimatedDelivery: string;
  actualDelivery?: string;
  assignedContractors: string[];
  files: Array<{
    name: string;
    url: string;
    type: 'source' | 'translated' | 'final';
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  clientName: string;
  clientEmail: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
  wordCount: number;
  pageCount: number;
  urgencyLevel: 'standard' | 'urgent' | 'express';
  needsNotarization: boolean;
  specialInstructions: string;
  basePrice: number;
  urgencyFee: number;
  notarizationFee: number;
  totalPrice: number;
  estimatedDelivery: string;
}

// Description: Get orders (filtered by user permissions)
// Endpoint: GET /api/orders
// Request: { page?: number, limit?: number, status?: string, search?: string }
// Response: { success: boolean, orders: Order[], total: number, page: number, totalPages: number }
export const getOrders = async (params?: { page?: number; limit?: number; status?: string; search?: string }) => {
  try {
    const response = await api.get('/api/orders', { params });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get single order by ID (with permission check)
// Endpoint: GET /api/orders/:id
// Request: {}
// Response: { success: boolean, order: Order }
export const getOrderById = async (id: string) => {
  try {
    const response = await api.get(`/api/orders/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create new order
// Endpoint: POST /api/orders
// Request: CreateOrderRequest
// Response: { success: boolean, order: Order, message: string }
export const createOrder = async (orderData: CreateOrderRequest) => {
  try {
    const response = await api.post('/api/orders', orderData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update order status
// Endpoint: PUT /api/orders/:id/status
// Request: { status: string }
// Response: { success: boolean, order: Order, message: string }
export const updateOrderStatus = async (id: string, status: string) => {
  try {
    const response = await api.put(`/api/orders/${id}/status`, { status });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete order
// Endpoint: DELETE /api/orders/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteOrder = async (id: string) => {
  try {
    const response = await api.delete(`/api/orders/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Assign contractor to order
// Endpoint: PUT /api/orders/:id/assign
// Request: { contractorId: string }
// Response: { success: boolean, order: Order, message: string }
export const assignContractor = async (orderId: string, contractorId: string) => {
  try {
    const response = await api.put(`/api/orders/${orderId}/assign`, { contractorId });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};