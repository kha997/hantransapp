import api from './api';

// --- Interfaces ---

/**
 * Định nghĩa cấu trúc đầy đủ của một đối tượng Order.
 */
export interface Order {
  _id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
  orderNumber?: string;

  // Các trường cho mô hình tính giá
  unitType: 'Page' | 'Set' | 'Word';
  quantity: number;

  // --- Chi phí cho Khách hàng ---
  baseRate: number; // Đơn giá KH
  specializationRate: number;
  sealType: 'Company' | 'VPCC' | 'Justice' | 'None';
  sealFee: number;
  copyCount: number;
  urgencyRate: number;
  discountRate: number; // Tỉ lệ chiết khấu KH
  vatRate: number;
  requiresInvoice: boolean;

  // Các trường giá đã tính cho KH (đơn vị: VND)
  translationFee: number;
  sealFeeTotal: number;
  extraSealFee: number;
  urgencyFee: number;
  subtotal: number;
  discount: number; // Số tiền chiết khấu cho KH
  vat: number;
  totalPrice: number; // Tổng tiền KH trả

  // --- Chi phí cho Cộng tác viên (CTV) ---
  assignedContractors: string[];
  contractorBaseRate?: number;
  contractorSubtotal?: number;
  contractorDiscountAmount?: number;
  contractorTotalFee?: number;

  // Các trường chiết khấu theo %
  discountPercentCustomer?: number;
  discountPercentContractor?: number;

  // Các trường cũ để tương thích ngược
  wordCount?: number;
  pageCount?: number;
  urgencyLevel?: 'standard' | 'urgent' | 'express';
  needsNotarization?: boolean;

  // Thông tin chung
  specialInstructions: string;
  status: 'new' | 'quoted' | 'awaiting_payment' | 'paid' | 'in_progress' | 'completed' | 'delivered' | 'archived' | 'lost' | 'cancelled';
  estimatedDelivery: string;
  actualDelivery?: string;
  files: Array<{
    name: string;
    url: string;
    type: 'source' | 'translated' | 'final';
  }>;

  // Failure information
  failureReason?: 'price_too_high' | 'timeline_not_met' | 'chose_competitor' | 'project_cancelled' | 'client_changed_mind' | 'other';
  failureNote?: string;
  failureUpdatedBy?: {
    _id: string;
    email: string;
  };
  failureUpdatedAt?: string;

  createdAt: string;
  updatedAt: string;

  // New pricing structure
  pricing?: {
    customer: {
      translationFee: number;
      sealFeeTotal: number;
      extraSealFee: number;
      urgencyFee: number;
      subtotal: number;
      discountAmount: number;
      vatAmount: number;
      total: number;
    };
    contractor: {
      subtotal: number;
      discountAmount: number;
      total: number;
    };
    profit: {
      amount: number;
      margin: number;
    };
  };
}

/**
 * Dữ liệu cần thiết để tạo một đơn hàng mới.
 */
export interface CreateVietnameseOrderRequest {
  clientName: string;
  clientEmail: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
  unitType: 'Page' | 'Set' | 'Word';
  quantity: number;
  baseRate: number;
  contractorBaseRate?: number;
  specializationRate?: number;
  sealType?: 'Company' | 'VPCC' | 'Justice' | 'None';
  sealFee?: number;
  copyCount?: number;
  urgencyRate?: number;
  discountRate?: number;
  vatRate?: number;
  requiresInvoice?: boolean;
  specialInstructions?: string;
  estimatedDelivery: string;
}

/**
 * Dữ liệu có thể cập nhật cho một đơn hàng.
 * Sử dụng Partial<Order> để cho phép cập nhật một phần.
 */
export type UpdateOrderRequest = Partial<Order>;

/**
 * Dữ liệu cần thiết để áp dụng chiết khấu.
 */
export interface ApplyDiscountRequest {
  customerDiscount: number; // % chiết khấu cho KH
  contractorDiscount: number; // % chiết khấu CTV đồng ý giảm
}

/**
 * Dữ liệu để đánh dấu đơn hàng thất bại
 */
export interface MarkFailureRequest {
  status: 'lost' | 'cancelled';
  reason: 'price_too_high' | 'timeline_not_met' | 'chose_competitor' | 'project_cancelled' | 'client_changed_mind' | 'other';
  note?: string;
}

/**
 * Intelligent pricing response structure
 */
export interface IntelligentPricing {
  type: 'client_specific' | 'general' | 'default';
  rule: any;
  baseRate: number;
  specializationRate: number;
  sealFees: {
    Company: number;
    VPCC: number;
    Justice: number;
  };
  printingFeePerCopy: number;
  defaultUrgencyRate: number;
  defaultVatRate: number;
  unitType: 'Page' | 'Set' | 'Word';
}

/**
 * Live cost calculation parameters
 */
export interface LiveCostParams {
  clientId?: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
  unitType: 'Page' | 'Set' | 'Word';
  quantity: number;
  baseRate: number;
  specializationRate?: number;
  sealType?: 'Company' | 'VPCC' | 'Justice' | 'None';
  sealFee?: number;
  copyCount?: number;
  printingFeePerCopy?: number;
  urgencyRate?: number;
  vatRate?: number;
  requiresInvoice?: boolean;
  requiresNotarization?: boolean;
  requiresUrgent?: boolean;
}

/**
 * Live cost calculation response
 */
export interface LiveCostBreakdown {
  translationFee: number;
  printingFee: number;
  notarizationFee: number;
  urgencyFee: number;
  subtotal: number;
  vatAmount: number;
  grandTotal: number;
}

// --- API Functions ---

/**
 * Lấy danh sách đơn hàng (đã được lọc theo quyền của người dùng).
 */
export const getOrders = async (params?: { page?: number; limit?: number; status?: string; search?: string; includeInactive?: boolean }) => {
  console.log('[ORDERS_API] getOrders called with params:', params);
  
  try {
    console.log('[ORDERS_API] Making API call to /api/orders');
    const response = await api.get('/api/orders', { params });
    console.log('[ORDERS_API] API response received:', response);
    console.log('[ORDERS_API] API response status:', response.status);
    console.log('[ORDERS_API] API response data:', response.data);
    console.log('[ORDERS_API] Orders count in response:', response.data?.orders?.length || 0);
    
    return response.data;
  } catch (error: any) {
    console.error('[ORDERS_API] Error in getOrders:', error);
    console.error('[ORDERS_API] Error type:', typeof error);
    console.error('[ORDERS_API] Error message:', error.message);
    console.error('[ORDERS_API] Error response:', error.response);
    console.error('[ORDERS_API] Error response data:', error.response?.data);
    console.error('[ORDERS_API] Error response status:', error.response?.status);
    console.error('[ORDERS_API] Error stack:', error.stack);
    
    throw new Error(error?.response?.data?.error || error.message);
  }
};

/**
 * Lấy thông tin chi tiết một đơn hàng bằng ID.
 */
export const getOrderById = async (id: string) => {
  try {
    const response = await api.get(`/api/orders/${id}`);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Không thể tải chi tiết đơn hàng.');
  }
};

/**
 * Tạo một đơn hàng mới theo mô hình Việt Nam với file upload.
 */
export const createVietnameseOrder = async (orderData: CreateVietnameseOrderRequest | FormData) => {
  console.log('[ORDERS_API] createVietnameseOrder called with data:', orderData);

  try {
    console.log('[ORDERS_API] Making API call to /api/orders');

    // Check if orderData is FormData (with files) or regular object
    const isFormData = orderData instanceof FormData;
    const config = isFormData ? {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    } : {};

    const response = await api.post('/api/orders', orderData, config);
    console.log('[ORDERS_API] API response received:', response);
    console.log('[ORDERS_API] API response status:', response.status);
    console.log('[ORDERS_API] API response data:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[ORDERS_API] API call failed:', error);
    console.error('[ORDERS_API] Error response:', error.response);
    console.error('[ORDERS_API] Error response data:', error.response?.data);
    console.error('[ORDERS_API] Error response status:', error.response?.status);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

/**
 * @deprecated Sử dụng `createVietnameseOrder` thay thế.
 */
export const createOrder = createVietnameseOrder;

/**
 * Cập nhật thông tin chi tiết của một đơn hàng bằng ID.
 */
export const updateOrder = async (id: string, orderData: UpdateOrderRequest) => {
  try {
    const response = await api.put(`/api/orders/${id}`, orderData);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Cập nhật đơn hàng thất bại.');
  }
};

/**
 * Cập nhật trạng thái của một đơn hàng.
 */
export const updateOrderStatus = async (id: string, status: string) => {
  try {
    const response = await api.put(`/api/orders/${id}/status`, { status });
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Cập nhật trạng thái thất bại.');
  }
};

/**
 * Đánh dấu đơn hàng là thất bại hoặc đã hủy
 */
export const markOrderAsFailure = async (orderId: string, failureData: MarkFailureRequest) => {
  try {
    const response = await api.put(`/api/orders/${orderId}/mark-failure`, failureData);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Đánh dấu thất bại thất bại.');
  }
};

/**
 * Khôi phục đơn hàng từ trạng thái thất bại/hủy
 */
export const reopenOrder = async (orderId: string) => {
  try {
    const response = await api.put(`/api/orders/${orderId}/reopen`);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Khôi phục đơn hàng thất bại.');
  }
};

/**
 * Áp dụng chiết khấu cho một đơn hàng.
 */
export const applyDiscountToOrder = async (orderId: string, discounts: ApplyDiscountRequest) => {
  try {
    const response = await api.patch(`/api/orders/${orderId}/discount`, discounts);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Áp dụng chiết khấu thất bại.');
  }
};

/**
 * Xóa một đơn hàng.
 */
export const deleteOrder = async (id: string) => {
  try {
    const response = await api.delete(`/api/orders/${id}`);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Xóa đơn hàng thất bại.');
  }
};

/**
 * Gán một cộng tác viên cho đơn hàng.
 */
export const assignContractor = async (orderId: string, contractorId: string, agreedRate: number) => {
  try {
    const response = await api.put(`/api/orders/${orderId}/assign`, { contractorId, agreedRate });
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Gán cộng tác viên thất bại.');
  }
};

/**
 * Tính toán giá xem trước cho một đơn hàng (chưa tạo).
 */
export const calculateVietnamesePricing = async (orderData: Partial<CreateVietnameseOrderRequest>) => {
  try {
    const response = await api.post('/api/orders/calculate-pricing', orderData);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Tính toán giá thất bại.');
  }
};

// --- NEW API FUNCTIONS FOR INTELLIGENT PRICING ---

/**
 * Tính toán chi phí trực tiếp (live calculation)
 */
export const calculateLiveCosts = async (params: LiveCostParams) => {
  try {
    const response = await api.post('/api/orders/calculate-live-costs', params);
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Không thể tính toán chi phí trực tiếp.');
  }
};

/**
 * Lấy thông tin giá thông minh dựa trên khách hàng và thông tin dự án
 */
export const getIntelligentPricing = async (params: {
  clientId: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
}) => {
  try {
    const response = await api.get('/api/orders/intelligent-pricing', { params });
    return response.data;
  } catch (error: any) {
    console.error(error);
    throw new Error(error?.response?.data?.error || 'Không thể lấy thông tin giá thông minh.');
  }
};