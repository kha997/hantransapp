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
export const getDocuments = async (params?: any) => {
  try {
    const response = await api.get('/api/documents', { params });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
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