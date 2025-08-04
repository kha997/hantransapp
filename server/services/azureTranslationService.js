let DocumentAnalysisClient, AzureKeyCredential, TextTranslationClient;

try {
  const formRecognizer = require('@azure/ai-form-recognizer');
  DocumentAnalysisClient = formRecognizer.DocumentAnalysisClient;
  AzureKeyCredential = formRecognizer.AzureKeyCredential;
  
  const translatorText = require('@azure/ai-translator-text');
  TextTranslationClient = translatorText.TextTranslationClient;
} catch (error) {
  console.warn('Azure packages not installed. Translation service will be disabled.');
  console.warn('To enable translation, install: npm install @azure/ai-form-recognizer @azure/ai-translator-text');
}

const fs = require('fs');
const path = require('path');

class AzureTranslationService {
  constructor() {
    this.isAvailable = !!(DocumentAnalysisClient && TextTranslationClient);
    
    if (!this.isAvailable) {
      console.log('AzureTranslationService: Service disabled - Azure packages not available');
      return;
    }

    try {
      // Initialize Document Intelligence client
      this.documentClient = new DocumentAnalysisClient(
        process.env.AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT,
        new AzureKeyCredential(process.env.AZURE_DOCUMENT_INTELLIGENCE_KEY)
      );

      // Initialize Translator client
      this.translatorClient = new TextTranslationClient(
        process.env.AZURE_TRANSLATOR_ENDPOINT,
        new AzureKeyCredential(process.env.AZURE_TRANSLATOR_KEY),
        process.env.AZURE_TRANSLATOR_REGION
      );

      console.log('AzureTranslationService: Initialized Azure clients');
    } catch (error) {
      console.error('AzureTranslationService: Error initializing Azure clients:', error);
      this.isAvailable = false;
    }
  }

  checkAvailability() {
    if (!this.isAvailable) {
      throw new Error('Azure translation service is not available. Please install required packages and configure Azure credentials.');
    }
  }

  async extractTextFromDocument(filePath, fileType) {
    this.checkAvailability();
    
    try {
      console.log(`AzureTranslationService: Extracting text from ${fileType} document at ${filePath}`);

      const fileBuffer = fs.readFileSync(filePath);

      // Use prebuilt-layout model for general document analysis
      const poller = await this.documentClient.beginAnalyzeDocument(
        'prebuilt-layout',
        fileBuffer,
        {
          contentType: this.getContentType(fileType)
        }
      );

      const result = await poller.pollUntilDone();

      if (!result.pages || result.pages.length === 0) {
        throw new Error('No content found in document');
      }

      console.log(`AzureTranslationService: Successfully extracted text from ${result.pages.length} pages`);

      // Extract structured content with layout information
      const extractedContent = {
        pages: [],
        tables: [],
        paragraphs: []
      };

      // Extract pages with layout
      if (result.pages) {
        extractedContent.pages = result.pages.map((page, pageIndex) => ({
          pageNumber: pageIndex + 1,
          width: page.width,
          height: page.height,
          lines: page.lines ? page.lines.map(line => ({
            content: line.content,
            boundingRegions: line.boundingRegions,
            spans: line.spans
          })) : []
        }));
      }

      // Extract tables
      if (result.tables) {
        extractedContent.tables = result.tables.map(table => ({
          rowCount: table.rowCount,
          columnCount: table.columnCount,
          cells: table.cells.map(cell => ({
            content: cell.content,
            rowIndex: cell.rowIndex,
            columnIndex: cell.columnIndex,
            boundingRegions: cell.boundingRegions
          }))
        }));
      }

      // Extract paragraphs
      if (result.paragraphs) {
        extractedContent.paragraphs = result.paragraphs.map(paragraph => ({
          content: paragraph.content,
          boundingRegions: paragraph.boundingRegions,
          spans: paragraph.spans
        }));
      }

      return extractedContent;
    } catch (error) {
      console.error('AzureTranslationService: Error extracting text from document:', error);
      throw new Error(`Failed to extract text from document: ${error.message}`);
    }
  }

  async translateText(texts, sourceLanguage, targetLanguage) {
    this.checkAvailability();
    
    try {
      console.log(`AzureTranslationService: Translating ${texts.length} text segments from ${sourceLanguage} to ${targetLanguage}`);

      if (!Array.isArray(texts) || texts.length === 0) {
        throw new Error('No text provided for translation');
      }

      // Filter out empty texts
      const nonEmptyTexts = texts.filter(text => text && text.trim().length > 0);

      if (nonEmptyTexts.length === 0) {
        console.log('AzureTranslationService: No non-empty texts to translate');
        return texts.map(() => '');
      }

      // Prepare input for translation
      const inputTexts = nonEmptyTexts.map(text => ({ text }));

      const response = await this.translatorClient.translate(
        inputTexts,
        targetLanguage,
        sourceLanguage
      );

      console.log(`AzureTranslationService: Successfully translated ${response.length} text segments`);

      // Map back to original array structure
      let translatedIndex = 0;
      const translatedTexts = texts.map(originalText => {
        if (!originalText || originalText.trim().length === 0) {
          return originalText;
        }

        const translation = response[translatedIndex];
        translatedIndex++;

        return translation && translation.translations && translation.translations.length > 0
          ? translation.translations[0].text
          : originalText;
      });

      return translatedTexts;
    } catch (error) {
      console.error('AzureTranslationService: Error translating text:', error);
      throw new Error(`Failed to translate text: ${error.message}`);
    }
  }

  async translateDocument(filePath, sourceLanguage, targetLanguage) {
    this.checkAvailability();
    
    try {
      console.log(`AzureTranslationService: Starting document translation from ${sourceLanguage} to ${targetLanguage}`);

      const fileType = path.extname(filePath).toLowerCase();

      // Step 1: Extract text and layout from document
      const extractedContent = await this.extractTextFromDocument(filePath, fileType);

      // Step 2: Collect all text content for translation
      const textsToTranslate = [];

      // Add paragraph content
      if (extractedContent.paragraphs) {
        extractedContent.paragraphs.forEach(paragraph => {
          if (paragraph.content && paragraph.content.trim()) {
            textsToTranslate.push(paragraph.content);
          }
        });
      }

      // Add table cell content
      if (extractedContent.tables) {
        extractedContent.tables.forEach(table => {
          table.cells.forEach(cell => {
            if (cell.content && cell.content.trim()) {
              textsToTranslate.push(cell.content);
            }
          });
        });
      }

      // If no paragraphs/tables, use page lines
      if (textsToTranslate.length === 0 && extractedContent.pages) {
        extractedContent.pages.forEach(page => {
          if (page.lines) {
            page.lines.forEach(line => {
              if (line.content && line.content.trim()) {
                textsToTranslate.push(line.content);
              }
            });
          }
        });
      }

      if (textsToTranslate.length === 0) {
        throw new Error('No translatable text found in document');
      }

      // Step 3: Translate all texts
      const translatedTexts = await this.translateText(textsToTranslate, sourceLanguage, targetLanguage);

      // Step 4: Create translated content structure
      const translatedContent = {
        originalContent: extractedContent,
        translatedTexts: translatedTexts,
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage,
        originalLayoutPreserved: true
      };

      console.log(`AzureTranslationService: Successfully translated document with ${translatedTexts.length} text segments`);

      return translatedContent;
    } catch (error) {
      console.error('AzureTranslationService: Error translating document:', error);
      throw new Error(`Failed to translate document: ${error.message}`);
    }
  }

  getContentType(fileExtension) {
    const contentTypes = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.tiff': 'image/tiff',
      '.tif': 'image/tiff',
      '.bmp': 'image/bmp'
    };

    return contentTypes[fileExtension.toLowerCase()] || 'application/octet-stream';
  }

  getSupportedLanguages() {
    // Return commonly supported language codes
    return {
      'en': 'English',
      'vi': 'Vietnamese',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'ja': 'Japanese',
      'ko': 'Korean',
      'zh': 'Chinese',
      'th': 'Thai',
      'id': 'Indonesian'
    };
  }
}

module.exports = new AzureTranslationService();