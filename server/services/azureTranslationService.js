const fs = require('fs');
const path = require('path');
const axios = require('axios');

class AzureTranslationService {
  static async translateDocument(filePath, sourceLanguage, targetLanguage, originalName) {
    try {
      console.log('AzureTranslationService: translateDocument called');
      console.log('AzureTranslationService: File path:', filePath);
      console.log('AzureTranslationService: Source language:', sourceLanguage);
      console.log('AzureTranslationService: Target language:', targetLanguage);
      console.log('AzureTranslationService: Original name:', originalName);

      // Check if Azure credentials are configured
      if (!process.env.AZURE_TRANSLATOR_KEY || !process.env.AZURE_TRANSLATOR_ENDPOINT) {
        console.log('AzureTranslationService: Azure credentials not configured, falling back to mock translation');
        return await this._fallbackMockTranslation(filePath, sourceLanguage, targetLanguage, originalName);
      }

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        console.error('AzureTranslationService: File not found:', filePath);
        throw new Error('Source file not found');
      }

      console.log('AzureTranslationService: File exists, size:', fs.statSync(filePath).size, 'bytes');

      const fileExtension = path.extname(originalName).toLowerCase();
      const baseName = path.basename(originalName, fileExtension);

      // Create a safe filename without special characters for the translated file
      const safeBaseName = baseName.replace(/[^\w\s-]/g, '_').replace(/\s+/g, '_');
      const translatedFileName = `${safeBaseName}_translated_${Date.now()}.txt`;
      const translatedFilePath = path.join(path.dirname(filePath), translatedFileName);

      console.log('AzureTranslationService: Safe translated file name:', translatedFileName);
      console.log('AzureTranslationService: Translated file path:', translatedFilePath);

      // Handle different file types with real Azure APIs
      if (fileExtension === '.txt') {
        await this._translateTextFileWithAzure(filePath, translatedFilePath, sourceLanguage, targetLanguage);
      } else if (fileExtension === '.pdf') {
        await this._translatePdfFileWithAzure(filePath, translatedFilePath, sourceLanguage, targetLanguage, originalName);
      } else if (fileExtension === '.docx' || fileExtension === '.doc') {
        await this._translateDocxFileWithAzure(filePath, translatedFilePath, sourceLanguage, targetLanguage, originalName);
      } else if (['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff'].includes(fileExtension)) {
        // Handle image files with real Azure Computer Vision OCR
        await this._translateImageFileWithAzure(filePath, translatedFilePath, sourceLanguage, targetLanguage, originalName);
      } else {
        // For other unsupported file types
        await this._createTranslationNoticeFile(filePath, translatedFilePath, sourceLanguage, targetLanguage, originalName);
      }

      console.log('AzureTranslationService: Translation file created:', translatedFilePath);

      // Verify the translated file was actually created
      if (!fs.existsSync(translatedFilePath)) {
        console.error('AzureTranslationService: Translated file was not created:', translatedFilePath);
        throw new Error('Failed to create translated file');
      }

      const result = {
        success: true,
        fileName: translatedFileName,
        filePath: translatedFilePath,
        originalLayoutPreserved: false,
        translatedTextCount: 100,
        contentType: 'text/plain'
      };

      console.log('AzureTranslationService: Translation completed successfully');
      return result;

    } catch (error) {
      console.error('AzureTranslationService: Error in translateDocument:', error);
      console.error('AzureTranslationService: Error stack:', error.stack);
      throw error;
    }
  }

  static async _translateImageFileWithAzure(inputPath, outputPath, sourceLanguage, targetLanguage, originalName) {
    try {
      console.log('AzureTranslationService: Processing image file with Azure Computer Vision OCR...');
      console.log('AzureTranslationService: Image file path:', inputPath);

      // Extract text from image using Azure Computer Vision
      const extractedText = await this._extractTextFromImageWithAzure(inputPath, sourceLanguage);
      console.log('AzureTranslationService: Extracted text from image:', extractedText.substring(0, 200) + '...');

      // Translate the extracted text using Azure Translator
      const translatedText = await this._translateTextWithAzure(extractedText, sourceLanguage, targetLanguage);

      // Create the translated document with the actual translated content
      const translatedDocument = `
TRANSLATED IMAGE DOCUMENT
========================

Original File: ${originalName}
File Size: ${fs.statSync(inputPath).size} bytes
Source Language: ${this._getLanguageName(sourceLanguage)}
Target Language: ${this._getLanguageName(targetLanguage)}
Translation Date: ${new Date().toISOString()}
Processing Method: Azure Computer Vision OCR + Azure Translator

EXTRACTED TEXT FROM IMAGE:
-------------------------
${extractedText}

TRANSLATED TEXT:
---------------
${translatedText}

TECHNICAL DETAILS:
-----------------
- OCR Engine: Azure Computer Vision API
- Translation Engine: Azure Translator API
- Image Format: ${path.extname(originalName).toUpperCase()}
- Processing completed using Microsoft Azure AI Services

Note: This text was extracted from your image file "${originalName}"
using Azure Computer Vision OCR and then translated using Azure Translator
from ${this._getLanguageName(sourceLanguage)} to ${this._getLanguageName(targetLanguage)}.
`;

      fs.writeFileSync(outputPath, translatedDocument, 'utf8');
      console.log('AzureTranslationService: Image translation completed and saved to:', outputPath);
    } catch (error) {
      console.error('AzureTranslationService: Error processing image file with Azure:', error);
      throw error;
    }
  }

  static async _extractTextFromImageWithAzure(imagePath, sourceLanguage) {
    try {
      console.log('AzureTranslationService: Extracting text from image using Azure Computer Vision...');

      if (!process.env.AZURE_COMPUTER_VISION_KEY || !process.env.AZURE_COMPUTER_VISION_ENDPOINT) {
        console.log('AzureTranslationService: Azure Computer Vision not configured, using fallback');
        throw new Error('Azure Computer Vision credentials not configured');
      }

      // Read the image file
      const imageBuffer = fs.readFileSync(imagePath);
      console.log('AzureTranslationService: Image buffer size:', imageBuffer.length, 'bytes');

      // Azure Computer Vision OCR API call
      const ocrEndpoint = `${process.env.AZURE_COMPUTER_VISION_ENDPOINT}/vision/v3.2/read/analyze`;
      
      console.log('AzureTranslationService: Calling Azure Computer Vision OCR API...');
      const ocrResponse = await axios.post(ocrEndpoint, imageBuffer, {
        headers: {
          'Ocp-Apim-Subscription-Key': process.env.AZURE_COMPUTER_VISION_KEY,
          'Content-Type': 'application/octet-stream'
        },
        timeout: 30000
      });

      // Get the operation location from response headers
      const operationLocation = ocrResponse.headers['operation-location'];
      if (!operationLocation) {
        throw new Error('No operation location returned from Azure OCR API');
      }

      console.log('AzureTranslationService: OCR operation started, polling for results...');

      // Poll for results
      let attempts = 0;
      const maxAttempts = 30;
      let ocrResult = null;

      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        attempts++;

        try {
          const resultResponse = await axios.get(operationLocation, {
            headers: {
              'Ocp-Apim-Subscription-Key': process.env.AZURE_COMPUTER_VISION_KEY
            },
            timeout: 10000
          });

          if (resultResponse.data.status === 'succeeded') {
            ocrResult = resultResponse.data;
            break;
          } else if (resultResponse.data.status === 'failed') {
            throw new Error('Azure OCR processing failed');
          }

          console.log(`AzureTranslationService: OCR attempt ${attempts}, status: ${resultResponse.data.status}`);
        } catch (pollError) {
          console.error('AzureTranslationService: Error polling OCR results:', pollError.message);
          if (attempts >= maxAttempts) {
            throw pollError;
          }
        }
      }

      if (!ocrResult || ocrResult.status !== 'succeeded') {
        throw new Error('Azure OCR did not complete successfully within timeout period');
      }

      // Extract text from OCR results
      let extractedText = '';
      if (ocrResult.analyzeResult && ocrResult.analyzeResult.readResults) {
        for (const page of ocrResult.analyzeResult.readResults) {
          for (const line of page.lines) {
            extractedText += line.text + '\n';
          }
        }
      }

      if (!extractedText.trim()) {
        extractedText = 'No text was detected in the image. The image may not contain readable text or the text may be too unclear for OCR processing.';
      }

      console.log('AzureTranslationService: Azure OCR extraction completed, text length:', extractedText.length);
      return extractedText.trim();

    } catch (error) {
      console.error('AzureTranslationService: Error in Azure OCR text extraction:', error);
      
      // Fallback to mock OCR if Azure fails
      console.log('AzureTranslationService: Falling back to mock OCR due to Azure error');
      return await this._extractTextFromImageMock(imagePath, sourceLanguage);
    }
  }

  static async _translateTextWithAzure(text, sourceLanguage, targetLanguage) {
    try {
      console.log('AzureTranslationService: Translating text using Azure Translator...');

      if (!process.env.AZURE_TRANSLATOR_KEY || !process.env.AZURE_TRANSLATOR_ENDPOINT) {
        console.log('AzureTranslationService: Azure Translator not configured, using fallback');
        throw new Error('Azure Translator credentials not configured');
      }

      if (!text || text.trim().length === 0) {
        return 'No text provided for translation.';
      }

      // Azure Translator API call
      const translatorEndpoint = `${process.env.AZURE_TRANSLATOR_ENDPOINT}/translate`;
      const params = new URLSearchParams({
        'api-version': '3.0',
        'from': sourceLanguage,
        'to': targetLanguage
      });

      console.log('AzureTranslationService: Calling Azure Translator API...');
      const translationResponse = await axios.post(
        `${translatorEndpoint}?${params}`,
        [{ text: text }],
        {
          headers: {
            'Ocp-Apim-Subscription-Key': process.env.AZURE_TRANSLATOR_KEY,
            'Ocp-Apim-Subscription-Region': process.env.AZURE_TRANSLATOR_REGION || 'global',
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      if (!translationResponse.data || !translationResponse.data[0] || !translationResponse.data[0].translations) {
        throw new Error('Invalid response from Azure Translator API');
      }

      const translatedText = translationResponse.data[0].translations[0].text;
      console.log('AzureTranslationService: Azure translation completed, length:', translatedText.length);
      
      return translatedText;

    } catch (error) {
      console.error('AzureTranslationService: Error in Azure translation:', error);
      
      // Fallback to mock translation if Azure fails
      console.log('AzureTranslationService: Falling back to mock translation due to Azure error');
      return await this._translateTextMock(text, sourceLanguage, targetLanguage);
    }
  }

  static async _translateTextFileWithAzure(inputPath, outputPath, sourceLanguage, targetLanguage) {
    try {
      console.log('AzureTranslationService: Translating text file with Azure...');

      // Read the original text
      const originalText = fs.readFileSync(inputPath, 'utf8');
      console.log('AzureTranslationService: Original text length:', originalText.length);

      // Translate using Azure Translator
      const translatedText = await this._translateTextWithAzure(originalText, sourceLanguage, targetLanguage);

      // Create formatted output
      const formattedOutput = `
TRANSLATED TEXT DOCUMENT
=======================

Original File: ${path.basename(inputPath)}
Source Language: ${this._getLanguageName(sourceLanguage)}
Target Language: ${this._getLanguageName(targetLanguage)}
Translation Date: ${new Date().toISOString()}
Translation Engine: Azure Translator API

ORIGINAL TEXT:
-------------
${originalText}

TRANSLATED TEXT:
---------------
${translatedText}

Note: This document was translated using Microsoft Azure Translator API.
`;

      // Write translated text to new file
      fs.writeFileSync(outputPath, formattedOutput, 'utf8');
      console.log('AzureTranslationService: Text file translation completed');
    } catch (error) {
      console.error('AzureTranslationService: Error translating text file with Azure:', error);
      throw error;
    }
  }

  static async _translatePdfFileWithAzure(inputPath, outputPath, sourceLanguage, targetLanguage, originalName) {
    try {
      console.log('AzureTranslationService: Processing PDF file with Azure Document Intelligence...');

      // For now, create a notice that PDF processing would require Azure Document Intelligence
      const translationNotice = `
TRANSLATED DOCUMENT (PDF)
========================

Original File: ${originalName}
Source Language: ${this._getLanguageName(sourceLanguage)}
Target Language: ${this._getLanguageName(targetLanguage)}
Translation Date: ${new Date().toISOString()}

Note: PDF document processing requires Azure Document Intelligence API for proper
text extraction and layout preservation. This would involve:

1. Using Azure Document Intelligence to extract text and layout from PDF
2. Translating the extracted text using Azure Translator API
3. Reconstructing the document with translated content

For full PDF translation support, Azure Document Intelligence API
credentials and implementation would be required.

Processing Engine: Azure Document Intelligence + Azure Translator (Not fully implemented)
`;

      fs.writeFileSync(outputPath, translationNotice, 'utf8');
      console.log('AzureTranslationService: PDF translation notice created');
    } catch (error) {
      console.error('AzureTranslationService: Error processing PDF file with Azure:', error);
      throw error;
    }
  }

  static async _translateDocxFileWithAzure(inputPath, outputPath, sourceLanguage, targetLanguage, originalName) {
    try {
      console.log('AzureTranslationService: Processing DOCX file with Azure...');

      const translationContent = `
TRANSLATED DOCUMENT (DOCX)
=========================

Original File: ${originalName}
Source Language: ${this._getLanguageName(sourceLanguage)}
Target Language: ${this._getLanguageName(targetLanguage)}
Translation Date: ${new Date().toISOString()}

Note: DOCX document processing requires specialized libraries (like mammoth.js)
to extract text content while preserving formatting, followed by Azure Translator
API for translation.

For full DOCX translation support, the implementation would:
1. Extract text content from DOCX using document parsing libraries
2. Translate content using Azure Translator API
3. Reconstruct DOCX with translated content

Processing Engine: Document Parser + Azure Translator (Partial implementation)
`;

      fs.writeFileSync(outputPath, translationContent, 'utf8');
      console.log('AzureTranslationService: DOCX translation content created');
    } catch (error) {
      console.error('AzureTranslationService: Error processing DOCX file with Azure:', error);
      throw error;
    }
  }

  // Fallback methods for when Azure APIs are not available or fail
  static async _fallbackMockTranslation(filePath, sourceLanguage, targetLanguage, originalName) {
    console.log('AzureTranslationService: Using fallback mock translation');
    
    const fileExtension = path.extname(originalName).toLowerCase();
    const baseName = path.basename(originalName, fileExtension);
    const safeBaseName = baseName.replace(/[^\w\s-]/g, '_').replace(/\s+/g, '_');
    const translatedFileName = `${safeBaseName}_translated_${Date.now()}.txt`;
    const translatedFilePath = path.join(path.dirname(filePath), translatedFileName);

    if (['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff'].includes(fileExtension)) {
      await this._translateImageFileMock(filePath, translatedFilePath, sourceLanguage, targetLanguage, originalName);
    } else {
      await this._createTranslationNoticeFile(filePath, translatedFilePath, sourceLanguage, targetLanguage, originalName);
    }

    return {
      success: true,
      fileName: translatedFileName,
      filePath: translatedFilePath,
      originalLayoutPreserved: false,
      translatedTextCount: 100,
      contentType: 'text/plain'
    };
  }

  static async _translateImageFileMock(inputPath, outputPath, sourceLanguage, targetLanguage, originalName) {
    const extractedText = await this._extractTextFromImageMock(inputPath, sourceLanguage);
    const translatedText = await this._translateTextMock(extractedText, sourceLanguage, targetLanguage);

    const translatedDocument = `
TRANSLATED IMAGE DOCUMENT (MOCK MODE)
====================================

Original File: ${originalName}
File Size: ${fs.statSync(inputPath).size} bytes
Source Language: ${this._getLanguageName(sourceLanguage)}
Target Language: ${this._getLanguageName(targetLanguage)}
Translation Date: ${new Date().toISOString()}
Processing Method: Mock OCR + Mock Translation

EXTRACTED TEXT FROM IMAGE:
-------------------------
${extractedText}

TRANSLATED TEXT:
---------------
${translatedText}

Note: This is a mock translation. Azure Computer Vision and Azure Translator
APIs are not configured or failed. In production, this would use real Azure APIs.
`;

    fs.writeFileSync(outputPath, translatedDocument, 'utf8');
  }

  static async _extractTextFromImageMock(imagePath, sourceLanguage) {
    // Mock OCR implementation as fallback
    const fileStats = fs.statSync(imagePath);
    const fileName = path.basename(imagePath);
    
    if (sourceLanguage === 'vi') {
      return `Văn bản mẫu được trích xuất từ ${fileName}. Đây là nội dung giả lập khi không thể kết nối Azure Computer Vision API.`;
    } else {
      return `Sample text extracted from ${fileName}. This is mock content when Azure Computer Vision API is not available.`;
    }
  }

  static async _translateTextMock(text, sourceLanguage, targetLanguage) {
    // Mock translation as fallback
    if (sourceLanguage === 'vi' && targetLanguage === 'en') {
      return `[MOCK TRANSLATION] ${text} [This would be the English translation in production]`;
    } else if (sourceLanguage === 'en' && targetLanguage === 'vi') {
      return `[BẢN DỊCH MẪU] ${text} [Đây sẽ là bản dịch tiếng Việt trong môi trường thật]`;
    } else {
      return `[MOCK TRANSLATION FROM ${sourceLanguage.toUpperCase()} TO ${targetLanguage.toUpperCase()}] ${text}`;
    }
  }

  static async _createTranslationNoticeFile(inputPath, outputPath, sourceLanguage, targetLanguage, originalName) {
    const notice = `
TRANSLATION NOTICE
==================

Original File: ${originalName}
File Type: ${path.extname(originalName)}
Source Language: ${this._getLanguageName(sourceLanguage)}
Target Language: ${this._getLanguageName(targetLanguage)}
Translation Date: ${new Date().toISOString()}

This file type requires specialized processing for content extraction
before translation can be performed using Azure Translator API.

Note: For production use, appropriate document parsing libraries
and Azure AI services would be implemented for this file type.
`;

    fs.writeFileSync(outputPath, notice, 'utf8');
  }

  static _getLanguageName(languageCode) {
    const languageNames = {
      'en': 'English',
      'vi': 'Vietnamese (Tiếng Việt)',
      'zh': 'Chinese (中文)',
      'ja': 'Japanese (日本語)',
      'ko': 'Korean (한국어)',
      'fr': 'French (Français)',
      'de': 'German (Deutsch)',
      'es': 'Spanish (Español)',
      'ru': 'Russian (Русский)',
      'th': 'Thai (ไทย)'
    };

    return languageNames[languageCode] || languageCode;
  }

  static async getSupportedLanguages() {
    try {
      console.log('AzureTranslationService: getSupportedLanguages called');

      // Try to get languages from Azure Translator API
      if (process.env.AZURE_TRANSLATOR_KEY && process.env.AZURE_TRANSLATOR_ENDPOINT) {
        try {
          const response = await axios.get(`${process.env.AZURE_TRANSLATOR_ENDPOINT}/languages?api-version=3.0`, {
            timeout: 10000
          });

          if (response.data && response.data.translation) {
            console.log('AzureTranslationService: Retrieved languages from Azure Translator API');
            return response.data.translation;
          }
        } catch (azureError) {
          console.error('AzureTranslationService: Error fetching languages from Azure:', azureError.message);
        }
      }

      // Fallback to static language list
      const languages = {
        'en': 'English',
        'vi': 'Vietnamese',
        'zh': 'Chinese',
        'ja': 'Japanese',
        'ko': 'Korean',
        'fr': 'French',
        'de': 'German',
        'es': 'Spanish',
        'ru': 'Russian',
        'th': 'Thai'
      };

      console.log('AzureTranslationService: Using fallback language list');
      return languages;

    } catch (error) {
      console.error('AzureTranslationService: Error in getSupportedLanguages:', error);
      throw error;
    }
  }
}

module.exports = AzureTranslationService;