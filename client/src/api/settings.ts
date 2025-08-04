import api from './api';

export interface PricingRule {
  _id: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
  pricePerWord: number;
  pricePerPage: number;
  urgencyMultiplier: {
    standard: number;
    urgent: number;
    express: number;
  };
  notarizationFee: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SystemSettings {
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  defaultCurrency: string;
  taxRate: number;
  paymentTerms: string;
  defaultPageWordCount: number;
  supportedLanguages: string[];
  documentTypes: string[];
  emailTemplates: {
    orderConfirmation: string;
    statusUpdate: string;
    paymentReminder: string;
  };
  maxFileSize: number;
  allowedFileTypes: string[];
}

// Description: Get all pricing rules
// Endpoint: GET /api/pricing-rules
// Request: {}
// Response: { success: boolean, data: { pricingRules: PricingRule[] } }
export const getPricingRules = async () => {
  try {
    console.log('Frontend API: Fetching pricing rules from /api/pricing-rules');
    const response = await api.get('/api/pricing-rules');
    console.log('Frontend API: Pricing rules response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Error fetching pricing rules:', error);
    console.error('Frontend API: Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create a new pricing rule
// Endpoint: POST /api/pricing-rules
// Request: { pricingRule: Partial<PricingRule> }
// Response: { success: boolean, data: { pricingRule: PricingRule } }
export const createPricingRule = async (pricingRule: Partial<PricingRule>) => {
  try {
    console.log('Frontend API: Creating pricing rule:', pricingRule);
    const response = await api.post('/api/pricing-rules', pricingRule);
    console.log('Frontend API: Create pricing rule response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Error creating pricing rule:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update an existing pricing rule
// Endpoint: PUT /api/pricing-rules/:id
// Request: { pricingRule: Partial<PricingRule> }
// Response: { success: boolean, data: { pricingRule: PricingRule } }
export const updatePricingRule = async (id: string, pricingRule: Partial<PricingRule>) => {
  try {
    console.log('Frontend API: Updating pricing rule:', id, pricingRule);
    const response = await api.put(`/api/pricing-rules/${id}`, pricingRule);
    console.log('Frontend API: Update pricing rule response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Error updating pricing rule:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete a pricing rule
// Endpoint: DELETE /api/pricing-rules/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deletePricingRule = async (id: string) => {
  try {
    console.log('Frontend API: Deleting pricing rule:', id);
    const response = await api.delete(`/api/pricing-rules/${id}`);
    console.log('Frontend API: Delete pricing rule response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Error deleting pricing rule:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get system settings
// Endpoint: GET /api/settings
// Request: {}
// Response: { success: boolean, data: { settings: SystemSettings } }
export const getSystemSettings = async () => {
  try {
    console.log('Frontend API: Fetching system settings from /api/settings');
    const response = await api.get('/api/settings');
    console.log('Frontend API: System settings response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Error fetching system settings:', error);
    console.error('Frontend API: Error response:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update system settings
// Endpoint: PUT /api/settings
// Request: { settings: Partial<SystemSettings> }
// Response: { success: boolean, data: { settings: SystemSettings } }
export const updateSystemSettings = async (settings: Partial<SystemSettings>) => {
  try {
    console.log('Frontend API: Updating system settings:', settings);
    const response = await api.put('/api/settings', settings);
    console.log('Frontend API: Update system settings response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Error updating system settings:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get pricing rule by ID
// Endpoint: GET /api/pricing-rules/:id
// Request: {}
// Response: { success: boolean, data: { pricingRule: PricingRule } }
export const getPricingRuleById = async (id: string) => {
  try {
    console.log(`Frontend API: Fetching pricing rule by ID: ${id}`);
    const response = await api.get(`/api/pricing-rules/${id}`);
    console.log('Frontend API: Pricing rule by ID response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error(`Frontend API: Error fetching pricing rule by ID ${id}:`, error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Reset system settings to defaults
// Endpoint: POST /api/settings/reset
// Request: {}
// Response: { success: boolean, data: { settings: SystemSettings } }
export const resetSystemSettings = async () => {
  try {
    console.log('Frontend API: Resetting system settings to defaults');
    const response = await api.post('/api/settings/reset');
    console.log('Frontend API: Reset system settings response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Frontend API: Error resetting system settings:', error);
    throw new Error(error?.response?.data?.error || error.message);
  }
};