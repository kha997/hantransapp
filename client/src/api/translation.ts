import api from './api';

export interface TranslateDocumentRequest {
  file: File;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface TranslateDocumentResponse {
  success: boolean;
  message: string;
  originalLayoutPreserved: boolean;
  sourceLanguage: string;
  targetLanguage: string;
  fileName: string;
  fileSize: number;
  translatedTextCount: number;
  translatedFileBlob?: Blob;
}

export interface SupportedLanguagesResponse {
  success: boolean;
  languages: { [key: string]: string };
}

// Description: Translate a document using Azure AI services
// Endpoint: POST /api/translate/document
// Request: FormData with file, sourceLanguage, targetLanguage
// Response: { success: boolean, message: string, originalLayoutPreserved: boolean, sourceLanguage: string, targetLanguage: string, fileName: string, fileSize: number, translatedTextCount: number, translatedFileBlob: Blob }
export const translateDocument = async (data: TranslateDocumentRequest): Promise<TranslateDocumentResponse> => {
  try {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('sourceLanguage', data.sourceLanguage);
    formData.append('targetLanguage', data.targetLanguage);

    const response = await api.post('/api/translate/document', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob', // Important: expect blob response
    });

    // Check if response is JSON (error) or blob (success)
    if (response.headers['content-type']?.includes('application/json')) {
      // It's an error response
      const text = await response.data.text();
      const errorData = JSON.parse(text);
      throw new Error(errorData.error || 'Translation failed');
    }

    // Extract metadata from headers with proper decoding
    let fileName = response.headers['x-filename'] || 'translated_document.docx';
    
    // Try to get original filename from base64 encoded header
    const originalFilenameB64 = response.headers['x-original-filename'];
    if (originalFilenameB64) {
      try {
        fileName = Buffer.from(originalFilenameB64, 'base64').toString('utf8');
      } catch (decodeError) {
        console.warn('Failed to decode original filename, using sanitized version');
      }
    }

    const sourceLanguage = response.headers['x-source-language'] || data.sourceLanguage;
    const targetLanguage = response.headers['x-target-language'] || data.targetLanguage;
    const translatedTextCount = parseInt(response.headers['x-translated-count'] || '0');
    const originalLayoutPreserved = response.headers['x-layout-preserved'] === 'true';

    return {
      success: true,
      message: 'Document translated successfully',
      originalLayoutPreserved,
      sourceLanguage,
      targetLanguage,
      fileName,
      fileSize: response.data.size,
      translatedTextCount,
      translatedFileBlob: response.data
    };
  } catch (error: any) {
    if (error.response?.data) {
      // Try to parse error from blob
      try {
        const text = await error.response.data.text();
        const errorData = JSON.parse(text);
        throw new Error(errorData.error || error.message);
      } catch {
        throw new Error(error?.response?.data?.error || error.message);
      }
    }
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get supported languages for translation
// Endpoint: GET /api/translate/languages
// Request: {}
// Response: { success: boolean, languages: { [key: string]: string } }
export const getSupportedLanguages = async (): Promise<SupportedLanguagesResponse> => {
  try {
    const response = await api.get('/api/translate/languages');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};