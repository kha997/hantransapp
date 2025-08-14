import api from './api';

export interface Customer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  clientType?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerRequest {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  clientType?: string;
  notes?: string;
}

// Description: Search customers by name or email
// Endpoint: GET /api/clients/search?q=searchTerm
// Request: { q: string }
// Response: { success: boolean, customers: Customer[] }
export const searchCustomers = async (searchTerm: string) => {
  // FIXED: Use actual API call instead of mock data
  try {
    const response = await api.get('/api/clients/search', { params: { q: searchTerm } });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }

  // COMMENTED OUT: Mock implementation that was causing the issue
  // return new Promise((resolve) => {
  //   setTimeout(() => {
  //     const mockCustomers = [
  //       {
  //         _id: '1',
  //         name: 'Nguyễn Văn A',
  //         email: 'nguyenvana@email.com',
  //         phone: '0123456789',
  //         address: 'Hà Nội',
  //         clientType: 'individual',
  //         isActive: true,
  //         createdAt: '2024-01-01',
  //         updatedAt: '2024-01-01'
  //       },
  //       {
  //         _id: '2',
  //         name: 'Công ty ABC',
  //         email: 'contact@abc.com',
  //         phone: '0987654321',
  //         address: 'TP.HCM',
  //         clientType: 'corporate',
  //         isActive: true,
  //         createdAt: '2024-01-02',
  //         updatedAt: '2024-01-02'
  //       }
  //     ];

  //     const filtered = mockCustomers.filter(customer => 
  //       customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //       customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  //     );

  //     resolve({
  //       success: true,
  //       customers: filtered
  //     });
  //   }, 300);
  // });
};

// Description: Create a new customer
// Endpoint: POST /api/clients
// Request: CreateCustomerRequest
// Response: { success: boolean, customer: Customer, message: string }
export const createCustomer = async (customerData: CreateCustomerRequest) => {
  // FIXED: Use actual API call instead of mock data
  try {
    const response = await api.post('/api/clients', customerData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }

  // COMMENTED OUT: Mock implementation that was causing the issue
  // return new Promise((resolve) => {
  //   setTimeout(() => {
  //     const newCustomer = {
  //       _id: Date.now().toString(),
  //       ...customerData,
  //       isActive: true,
  //       createdAt: new Date().toISOString(),
  //       updatedAt: new Date().toISOString()
  //     };

  //     resolve({
  //       success: true,
  //       customer: newCustomer,
  //       message: 'Khách hàng đã được tạo thành công'
  //     });
  //   }, 500);
  // });
};