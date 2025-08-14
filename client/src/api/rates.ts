import api from './api';

export interface Rate {
  _id: string;
  contractorId: string;
  sourceLanguage: string;
  targetLanguage: string;
  documentType: string;
  specialization: string;
  pricePerPage: number;
  pricePerWord: number;
  version: number;
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Mock data store for rates - make it persistent
let mockRatesStore: { [contractorId: string]: Rate[] } = {};

// Add a business rate for Jane Smith to match her profile specializations
const initializeMockRates = (contractorId: string) => {
  console.log('[RATES_API] initializeMockRates called for contractor:', contractorId);
  console.log('[RATES_API] Current mockRatesStore before init:', JSON.stringify(mockRatesStore, null, 2));
  
  if (!mockRatesStore[contractorId]) {
    console.log('[RATES_API] No existing rates found, initializing default rates for contractor:', contractorId);
    // Initialize with rates that match the contractor's actual language pairs
    if (contractorId === '1') {
      mockRatesStore[contractorId] = [
        {
          _id: 'rate1',
          contractorId: contractorId,
          sourceLanguage: 'en',
          targetLanguage: 'vi',
          documentType: 'legal',
          specialization: 'general',
          pricePerPage: 25.00,
          pricePerWord: 0.10,
          version: 1,
          effectiveFrom: '2024-01-01',
          isActive: true,
          createdBy: 'admin',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        },
        {
          _id: 'rate2',
          contractorId: contractorId,
          sourceLanguage: 'vi',
          targetLanguage: 'en',
          documentType: 'medical',
          specialization: 'medical',
          pricePerPage: 30.00,
          pricePerWord: 0.12,
          version: 1,
          effectiveFrom: '2024-01-01',
          isActive: true,
          createdBy: 'admin',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        }
      ];
    } else if (contractorId === '2') {
      mockRatesStore[contractorId] = [
        {
          _id: 'rate3',
          contractorId: contractorId,
          sourceLanguage: 'zh',
          targetLanguage: 'en',
          documentType: 'technical',
          specialization: 'general',
          pricePerPage: 28.00,
          pricePerWord: 0.11,
          version: 1,
          effectiveFrom: '2024-01-01',
          isActive: true,
          createdBy: 'admin',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        },
        {
          _id: 'rate4',
          contractorId: contractorId,
          sourceLanguage: 'en',
          targetLanguage: 'zh',
          documentType: 'business',
          specialization: 'general',
          pricePerPage: 30.00,
          pricePerWord: 0.12,
          version: 1,
          effectiveFrom: '2024-01-01',
          isActive: true,
          createdBy: 'admin',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        }
      ];
    } else {
      // For other contractors, initialize with empty array
      mockRatesStore[contractorId] = [];
    }
    console.log('[RATES_API] Initialized default rates for contractor:', contractorId, 'Count:', mockRatesStore[contractorId].length);
  } else {
    console.log('[RATES_API] Existing rates found for contractor:', contractorId, 'Count:', mockRatesStore[contractorId].length);
  }
  
  console.log('[RATES_API] mockRatesStore after init:', JSON.stringify(mockRatesStore, null, 2));
};

// Description: Create a new rate for a contractor
// Endpoint: POST /api/contractors/:contractorId/rates
// Request: { sourceLanguage: string, targetLanguage: string, documentType: string, specialization?: string, pricePerPage: number, pricePerWord: number, effectiveFrom?: string, notes?: string }
// Response: { rate: Rate }
export const createContractorRate = async (contractorId: string, rateData: any) => {
  console.log('[RATES_API] createContractorRate called with:', { contractorId, rateData });

  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('[RATES_API] createContractorRate mock response resolving...');

      // Initialize mock data if needed
      initializeMockRates(contractorId);

      // Find existing rate with same criteria to determine version
      const existingRates = mockRatesStore[contractorId].filter(rate =>
        rate.sourceLanguage === rateData.sourceLanguage &&
        rate.targetLanguage === rateData.targetLanguage &&
        rate.documentType === rateData.documentType &&
        rate.specialization === (rateData.specialization || 'general') &&
        rate.isActive
      );

      // Expire existing rates and determine new version
      let newVersion = 1;
      if (existingRates.length > 0) {
        const latestRate = existingRates.sort((a, b) => b.version - a.version)[0];
        newVersion = latestRate.version + 1;
        // Mark existing rates as inactive
        existingRates.forEach(rate => {
          rate.isActive = false;
          rate.effectiveTo = new Date().toISOString();
        });
      }

      const newRate: Rate = {
        _id: Date.now().toString(),
        contractorId: contractorId,
        sourceLanguage: rateData.sourceLanguage,
        targetLanguage: rateData.targetLanguage,
        documentType: rateData.documentType,
        specialization: rateData.specialization || 'general',
        pricePerPage: rateData.pricePerPage,
        pricePerWord: rateData.pricePerWord,
        version: newVersion,
        effectiveFrom: rateData.effectiveFrom || new Date().toISOString().split('T')[0],
        isActive: true,
        notes: rateData.notes || '',
        createdBy: 'current-user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Add to mock store
      mockRatesStore[contractorId].push(newRate);

      console.log('[RATES_API] createContractorRate - New rate added to mock store:', newRate);
      console.log('[RATES_API] createContractorRate - Total rates for contractor:', mockRatesStore[contractorId].length);

      resolve({
        rate: newRate
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   console.log('[RATES_API] Making actual API call to create contractor rate');
  //   const response = await api.post(`/api/contractors/${contractorId}/rates`, rateData);
  //   console.log('[RATES_API] API response received:', response.data);
  //   return response.data;
  // } catch (error) {
  //   console.error('[RATES_API] Error creating contractor rate:', error);
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Description: Get rates for a contractor
// Endpoint: GET /api/contractors/:contractorId/rates
// Request: { includeHistory?: boolean, page?: number, limit?: number }
// Response: { rates: Rate[], pagination?: { page: number, limit: number, total: number, pages: number } }
export const getContractorRates = async (contractorId: string, params?: any) => {
  console.log('[RATES_API] getContractorRates called with:', { contractorId, params });
  console.log('[RATES_API] Current mockRatesStore state:', JSON.stringify(mockRatesStore, null, 2));

  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('[RATES_API] getContractorRates mock response resolving...');

      // Initialize mock data if needed
      initializeMockRates(contractorId);
      console.log('[RATES_API] After initialization, mockRatesStore for contractor:', JSON.stringify(mockRatesStore[contractorId], null, 2));

      // Get rates from mock store, filter only active ones by default
      const allRates = mockRatesStore[contractorId] || [];
      const activeRates = allRates.filter(rate => rate.isActive);

      console.log('[RATES_API] getContractorRates - Total rates in store:', allRates.length);
      console.log('[RATES_API] getContractorRates - Active rates:', activeRates.length);
      console.log('[RATES_API] getContractorRates - All rates details:', allRates.map(r => ({ id: r._id, version: r.version, isActive: r.isActive, sourceLanguage: r.sourceLanguage, targetLanguage: r.targetLanguage })));
      console.log('[RATES_API] getContractorRates - Active rates details:', activeRates.map(r => ({ id: r._id, version: r.version, isActive: r.isActive, sourceLanguage: r.sourceLanguage, targetLanguage: r.targetLanguage })));
      console.log('[RATES_API] getContractorRates - Returning rates:', activeRates);

      resolve({
        rates: activeRates,
        pagination: null
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   console.log('[RATES_API] Making actual API call to get contractor rates');
  //   const response = await api.get(`/api/contractors/${contractorId}/rates`, { params });
  //   console.log('[RATES_API] API response received:', response.data);
  //   return response.data;
  // } catch (error) {
  //   console.error('[RATES_API] Error getting contractor rates:', error);
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Description: Update a rate for a contractor
// Endpoint: PUT /api/contractors/:contractorId/rates/:rateId
// Request: { sourceLanguage?: string, targetLanguage?: string, documentType?: string, specialization?: string, pricePerPage?: number, pricePerWord?: number, effectiveFrom?: string, notes?: string }
// Response: { rate: Rate }
export const updateContractorRate = async (contractorId: string, rateId: string, updateData: any) => {
  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('[API] updateContractorRate mock response resolving...');

      // Initialize mock data if needed
      initializeMockRates(contractorId);

      // Find the rate to update
      const rateIndex = mockRatesStore[contractorId].findIndex(rate => rate._id === rateId);
      if (rateIndex === -1) {
        throw new Error('Rate not found');
      }

      const existingRate = mockRatesStore[contractorId][rateIndex];

      // Create new version by expiring old and creating new
      existingRate.isActive = false;
      existingRate.effectiveTo = new Date().toISOString();

      const updatedRate: Rate = {
        ...existingRate,
        _id: Date.now().toString(),
        ...updateData,
        version: existingRate.version + 1,
        isActive: true,
        effectiveTo: undefined,
        updatedAt: new Date().toISOString()
      };

      mockRatesStore[contractorId].push(updatedRate);

      console.log('[API] updateContractorRate - Rate updated in mock store:', updatedRate);

      resolve({
        rate: updatedRate
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.put(`/api/contractors/${contractorId}/rates/${rateId}`, updateData);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Description: Delete a rate for a contractor
// Endpoint: DELETE /api/contractors/:contractorId/rates/:rateId
// Request: {}
// Response: { success: boolean, message: string }
export const deleteContractorRate = async (contractorId: string, rateId: string) => {
  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('[API] deleteContractorRate mock response resolving...');

      // Initialize mock data if needed
      initializeMockRates(contractorId);

      // Find and expire the rate
      const rate = mockRatesStore[contractorId].find(rate => rate._id === rateId);
      if (rate) {
        rate.isActive = false;
        rate.effectiveTo = new Date().toISOString();
        console.log('[API] deleteContractorRate - Rate deleted (expired) in mock store:', rateId);
      }

      resolve({
        success: true,
        message: 'Rate deleted successfully'
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.delete(`/api/contractors/${contractorId}/rates/${rateId}`);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};