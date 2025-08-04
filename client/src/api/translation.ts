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
}

export interface SupportedLanguagesResponse {
  success: boolean;
  languages: { [key: string]: string };
}

// Description: Translate a document using Azure AI services
// Endpoint: POST /api/translate/document
// Request: FormData with file, sourceLanguage, targetLanguage
// Response: { success: boolean, message: string, originalLayoutPreserved: boolean, sourceLanguage: string, targetLanguage: string, fileName: string, fileSize: number, translatedTextCount: number }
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
    });

    return response.data;
  } catch (error: any) {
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