import api from './api';
import type { CreateVietnameseOrderRequest } from './orders';

// --- Interfaces ---

/**
 * Dữ liệu người dùng gửi lên từ form báo giá công khai.
 */
export interface QuoteRequest {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
  urgencyLevel: 'standard' | 'urgent' | 'express';
  needsNotarization: boolean;
  specialInstructions: string;
  files: File[];
}

/**
 * Dữ liệu báo giá mà backend trả về sau khi tính toán.
 */
export interface QuoteResponse {
  _id: string; // ID của báo giá (không phải ID đơn hàng)
  wordCount: number;
  pageCount: number;
  basePrice: number; // Giá gốc
  urgencyFee: number;
  notarizationFee: number;
  totalPrice: number; // Tổng tiền cuối cùng
  currency: string;
  estimatedDelivery: string;
  validUntil: string;
}

/**
 * Dữ liệu tổng hợp để gửi đi khi người dùng chấp nhận báo giá và tạo đơn hàng.
 */
export interface QuoteSubmissionData {
  requestDetails: QuoteRequest;
  quoteDetails: QuoteResponse;
  paymentMethod: string;
}


// --- API Functions ---

/**
 * Gửi yêu cầu tính toán báo giá dựa trên thông tin và tệp người dùng cung cấp.
 * @param formData - FormData chứa thông tin và tệp tải lên.
 * @returns Promise chứa kết quả báo giá từ server.
 */
export const calculateQuote = async (formData: FormData) => {
  try {
    const response = await api.post('/api/public/quotes/calculate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error: any) {
    console.error('Lỗi khi tính báo giá:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.error || 'Không thể tính toán báo giá.');
  }
};

/**
 * Gửi báo giá đã được chấp nhận để tạo một đơn hàng chính thức trong hệ thống.
 * Hàm này sẽ chuyển đổi dữ liệu từ mô hình báo giá sang mô hình đơn hàng mới.
 * @param submissionData - Dữ liệu tổng hợp từ yêu cầu và kết quả báo giá.
 * @returns Promise chứa đơn hàng vừa được tạo.
 */
export const submitQuote = async (submissionData: QuoteSubmissionData) => {
  const { requestDetails, quoteDetails } = submissionData;

  // **Logic chuyển đổi quan trọng:**
  // Chuyển đổi dữ liệu từ cấu trúc báo giá (Quote) sang cấu trúc đơn hàng (Order)
  // để đảm bảo tính nhất quán trong toàn hệ thống.
  const quantity = quoteDetails.pageCount > 0 ? quoteDetails.pageCount : quoteDetails.wordCount;
  const unitType = quoteDetails.pageCount > 0 ? 'Page' : 'Word';

  const orderData: CreateVietnameseOrderRequest = {
    clientName: requestDetails.clientName,
    clientEmail: requestDetails.clientEmail,
    sourceLanguage: requestDetails.sourceLanguage,
    targetLanguage: requestDetails.targetLanguage,
    documentType: requestDetails.documentType,
    unitType: unitType,
    quantity: quantity,
    // Tính toán lại đơn giá dựa trên giá gốc và số lượng
    baseRate: quantity > 0 ? quoteDetails.basePrice / quantity : 0,
    specialInstructions: requestDetails.specialInstructions,
    estimatedDelivery: quoteDetails.estimatedDelivery,
    // Các trường khác có thể được backend tự tính toán hoặc để giá trị mặc định
    // Ví dụ: urgencyRate, vatRate,...
  };

  try {
    // Gọi đến cùng một endpoint tạo đơn hàng như trong hệ thống nội bộ
    const response = await api.post('/api/orders', orderData);
    return response.data;
  } catch (error: any) {
    console.error('Lỗi khi tạo đơn hàng từ báo giá:', error?.response?.data || error.message);
    throw new Error(error?.response?.data?.error || 'Không thể tạo đơn hàng.');
  }
};

/**
 * Lấy danh sách ngôn ngữ được hỗ trợ.
 * @returns Promise chứa danh sách các ngôn ngữ.
 */
export const getSupportedLanguages = async () => {
  try {
    const response = await api.get('/api/public/quotes/languages');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || 'Không thể tải danh sách ngôn ngữ.');
  }
};

/**
 * Lấy danh sách các loại tài liệu.
 * @returns Promise chứa danh sách các loại tài liệu.
 */
export const getDocumentTypes = async () => {
  try {
    const response = await api.get('/api/public/quotes/document-types');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || 'Không thể tải danh sách loại tài liệu.');
  }
};

/**
 * Hàm tiện ích để định dạng tiền tệ.
 */
export const formatCurrency = (amount: number, currency: string = 'VND') => {
  if (currency === 'VND') {
    return `${Math.round(amount).toLocaleString('vi-VN')} ₫`;
  }
  
  const symbols: { [key: string]: string } = {
    'USD': '$',
    'EUR': '€',
    'JPY': '¥',
    'GBP': '£'
  };
  const symbol = symbols[currency] || currency;
  return `${symbol}${amount.toFixed(2)}`;
};
