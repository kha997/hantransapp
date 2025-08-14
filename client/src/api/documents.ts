import api from './api';

export interface Document {
  _id: string;
  orderId: string;
  clientId: string;
  fileName: string;
  originalName: string;
  fileSize: number;
  fileType: string;
  documentType: 'source' | 'translated' | 'final' | 'reference';
  uploadedBy: string;
  uploadedAt: string;
  downloadUrl: string;
  isPasswordProtected: boolean;
  watermarked: boolean;
  version: number;
  tags: string[];
}

// Description: Get all documents with optional filtering
// Endpoint: GET /api/documents
// Request: { orderId?: string, clientId?: string, documentType?: string, page?: number, limit?: number }
// Response: { documents: Document[], total: number, page: number, totalPages: number }
export const getDocuments = async (params?: { page?: number; limit?: number; search?: string; type?: string }) => {
  console.log('[DOCUMENTS_API] getDocuments called with params:', params);
  
  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockResponse = {
        success: true,
        documents: [
          {
            _id: '1',
            name: 'Document 1.pdf',
            type: 'source',
            size: 1024000,
            uploadedBy: 'user1@example.com',
            uploadedAt: '2024-01-01T00:00:00Z',
            downloadUrl: '/api/documents/1/download'
          },
          {
            _id: '2',
            name: 'Translation 1.pdf',
            type: 'translated',
            size: 2048000,
            uploadedBy: 'translator@example.com',
            uploadedAt: '2024-01-02T00:00:00Z',
            downloadUrl: '/api/documents/2/download'
          }
        ],
        total: 2,
        page: params?.page || 1,
        totalPages: 1
      };
      
      console.log('[DOCUMENTS_API] Resolving with mock response:', mockResponse);
      resolve(mockResponse);
    }, 500);
  });
  
  // Uncomment the below lines to make an actual API call
  // try {
  //   console.log('[DOCUMENTS_API] Making API call to /api/documents');
  //   const response = await api.get('/api/documents', { params });
  //   console.log('[DOCUMENTS_API] API response:', response);
  //   console.log('[DOCUMENTS_API] API response data:', response.data);
  //   return response.data;
  // } catch (error: any) {
  //   console.error('[DOCUMENTS_API] API call failed:', error);
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Description: Upload a new document
// Endpoint: POST /api/documents/upload
// Request: FormData with file and metadata
// Response: { success: boolean, document: Document, message: string }
export const uploadDocument = async (formData: FormData) => {
  try {
    const response = await api.post('/api/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Delete a document
// Endpoint: DELETE /api/documents/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteDocument = async (documentId: string) => {
  try {
    const response = await api.delete(`/api/documents/${documentId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Download a document
// Endpoint: GET /api/documents/:id/download
// Request: {}
// Response: File blob
export const downloadDocument = async (documentId: string) => {
  try {
    const response = await api.get(`/api/documents/${documentId}/download`, {
      responseType: 'blob',
    });
    return response;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get single document by ID
// Endpoint: GET /api/documents/:id
// Request: {}
// Response: { success: boolean, data: Document }
export const getDocumentById = async (documentId: string) => {
  try {
    const response = await api.get(`/api/documents/${documentId}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Update document metadata
// Endpoint: PUT /api/documents/:id
// Request: { documentType?: string, tags?: string[], isPasswordProtected?: boolean, watermarked?: boolean }
// Response: { success: boolean, data: Document, message: string }
export const updateDocument = async (documentId: string, updateData: any) => {
  try {
    const response = await api.put(`/api/documents/${documentId}`, updateData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get documents by order ID
// Endpoint: GET /api/documents?orderId={orderId}
// Request: { orderId: string }
// Response: { success: boolean, documents: Document[] }
export const getDocumentsByOrderId = async (orderId: string) => {
  try {
    console.log('[DOCUMENTS_API] Getting documents for order:', orderId);
    const response = await api.get('/api/documents', { 
      params: { orderId } 
    });
    console.log('[DOCUMENTS_API] Documents response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[DOCUMENTS_API] Error getting documents by order ID:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};