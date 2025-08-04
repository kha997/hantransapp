import api from './api';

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

export interface QuoteResponse {
  _id: string;
  wordCount: number;
  pageCount: number;
  basePrice: number;
  urgencyFee: number;
  notarizationFee: number;
  totalPrice: number;
  currency: string;
  estimatedDelivery: string;
  validUntil: string;
}

// Description: Calculate quote for translation request
// Endpoint: POST /api/public/quotes/calculate
// Request: FormData with quote request data and files
// Response: { success: boolean, quote: QuoteResponse, message: string }
export const calculateQuote = async (formData: FormData) => {
  try {
    console.log('Frontend: Sending quote calculation request');
    
    // Log form data contents (excluding files for brevity)
    const formDataEntries: { [key: string]: any } = {};
    for (const [key, value] of formData.entries()) {
      if (key !== 'files') {
        formDataEntries[key] = value;
      }
    }
    console.log('Frontend: Form data being sent:', formDataEntries);
    
    // Log files being sent
    const files = formData.getAll('files') as File[];
    console.log('Frontend: Files being sent:', files.map(f => ({ name: f.name, size: f.size, type: f.type })));

    const response = await api.post('/api/public/quotes/calculate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('Frontend: Quote calculation response received:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend: Quote calculation error:', error);
    console.error('Frontend: Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Submit quote request and create order
// Endpoint: POST /api/orders
// Request: { clientName: string, clientEmail: string, clientPhone: string, sourceLanguage: string, targetLanguage: string, documentType: string, wordCount: number, pageCount: number, urgencyLevel: string, needsNotarization: boolean, specialInstructions: string, basePrice: number, urgencyFee: number, notarizationFee: number, totalPrice: number, estimatedDelivery: string }
// Response: { success: boolean, order: any, message: string }
export const submitQuote = async (quote: any, paymentMethod: string) => {
  try {
    console.log('Frontend: Submitting quote to create order:', quote);
    console.log('Frontend: Payment method:', paymentMethod);

    // Create order using the actual quote data
    const orderData = {
      clientName: quote.clientName,
      clientEmail: quote.clientEmail,
      clientPhone: quote.clientPhone || '', // Provide empty string if phone is not available
      sourceLanguage: quote.sourceLanguage,
      targetLanguage: quote.targetLanguage,
      documentType: quote.documentType,
      wordCount: quote.wordCount,
      pageCount: quote.pageCount,
      urgencyLevel: quote.urgencyLevel,
      needsNotarization: quote.needsNotarization,
      specialInstructions: quote.specialInstructions || '',
      basePrice: quote.basePrice,
      urgencyFee: quote.urgencyFee,
      notarizationFee: quote.notarizationFee,
      totalPrice: quote.totalPrice,
      estimatedDelivery: quote.estimatedDelivery,
      paymentMethod: paymentMethod
    };

    console.log('Frontend: Order data being sent:', orderData);

    const response = await api.post('/api/orders', orderData);

    console.log('Frontend: Order creation response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend: Order creation error:', error);
    console.error('Frontend: Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get supported languages
// Endpoint: GET /api/public/quotes/languages
// Request: {}
// Response: { success: boolean, languages: string[], message: string }
export const getSupportedLanguages = async () => {
  try {
    const response = await api.get('/api/public/quotes/languages');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get document types
// Endpoint: GET /api/public/quotes/document-types
// Request: {}
// Response: { success: boolean, documentTypes: string[], message: string }
export const getDocumentTypes = async () => {
  try {
    const response = await api.get('/api/public/quotes/document-types');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Helper function to format currency
export const formatCurrency = (amount: number, currency: string = 'VND') => {
  const symbols: { [key: string]: string } = {
    'USD': '$',
    'VND': '₫',
    'EUR': '€',
    'JPY': '¥',
    'GBP': '£'
  };

  const symbol = symbols[currency] || currency;
  
  if (currency === 'VND') {
    return `${Math.round(amount).toLocaleString('vi-VN')}${symbol}`;
  }
  
  return `${symbol}${amount.toFixed(2)}`;
};