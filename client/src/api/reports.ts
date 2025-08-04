import api from './api';

export interface RevenueReport {
  period: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  revenueByLanguage: Array<{
    languagePair: string;
    revenue: number;
    orders: number;
  }>;
  revenueByDocumentType: Array<{
    documentType: string;
    revenue: number;
    orders: number;
  }>;
}

export interface ContractorReport {
  contractorId: string;
  contractorName: string;
  totalJobs: number;
  totalEarnings: number;
  qualityRating: number;
  deadlineCompliance: number;
  averageJobValue: number;
}

export interface ClientReport {
  clientId: string;
  clientName: string;
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  lastOrderDate: string;
  loyaltyStatus: string;
}

// Description: Get revenue report for specified period
// Endpoint: GET /api/reports/revenue
// Request: { startDate: string, endDate: string, groupBy?: 'day' | 'week' | 'month' }
// Response: { report: RevenueReport }
export const getRevenueReport = async (params: { startDate: string; endDate: string; groupBy?: string }) => {
  try {
    console.log('Frontend API: Making revenue report request with params:', params);
    const response = await api.get('/api/reports/revenue', { params });
    console.log('Frontend API: Revenue report response received:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.error('Frontend API: Revenue report request failed:', error);
    console.error('Frontend API: Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get contractor performance report
// Endpoint: GET /api/reports/contractors
// Request: { startDate: string, endDate: string }
// Response: { contractors: ContractorReport[] }
export const getContractorReport = async (params: { startDate: string; endDate: string }) => {
  try {
    console.log('Frontend API: Making contractor report request with params:', params);
    const response = await api.get('/api/reports/contractors', { params });
    console.log('Frontend API: Contractor report response received:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.error('Frontend API: Contractor report request failed:', error);
    console.error('Frontend API: Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get client analysis report
// Endpoint: GET /api/reports/clients
// Request: { startDate: string, endDate: string }
// Response: { clients: ClientReport[] }
export const getClientReport = async (params: { startDate: string; endDate: string }) => {
  try {
    console.log('Frontend API: Making client report request with params:', params);
    const response = await api.get('/api/reports/clients', { params });
    console.log('Frontend API: Client report response received:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.error('Frontend API: Client report request failed:', error);
    console.error('Frontend API: Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get dashboard analytics
// Endpoint: GET /api/reports/dashboard
// Request: {}
// Response: { analytics: object }
export const getDashboardAnalytics = async () => {
  try {
    console.log('Frontend API: Making dashboard analytics request');
    const response = await api.get('/api/reports/dashboard');
    console.log('Frontend API: Dashboard analytics response received:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.error('Frontend API: Dashboard analytics request failed:', error);
    console.error('Frontend API: Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};