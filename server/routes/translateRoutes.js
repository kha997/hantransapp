console.log("TranslateRoutes: Starting to load translation routes...");

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

console.log("TranslateRoutes: Basic modules loaded");

try {
  const azureTranslationService = require('../services/azureTranslationService');
  console.log("TranslateRoutes: Azure translation service loaded");
} catch (error) {
  console.error("TranslateRoutes: Error loading Azure translation service:", error);
  throw error;
}

try {
  const documentProcessor = require('../utils/documentProcessor');
  console.log("TranslateRoutes: Document processor loaded");
} catch (error) {
  console.error("TranslateRoutes: Error loading document processor:", error);
  throw error;
}

const azureTranslationService = require('../services/azureTranslationService');
const documentProcessor = require('../utils/documentProcessor');
const { requireUser } = require('./middleware/auth');

console.log("TranslateRoutes: All dependencies loaded successfully");

const router = express.Router();

// Configure multer for file uploads
console.log("TranslateRoutes: Configuring multer...");
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/translations';
    if (!fs.existsSync(uploadDir)) {
      console.log(`TranslateRoutes: Creating upload directory: ${uploadDir}`);
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.jpg', '.jpeg', '.png', '.tiff', '.tif', '.bmp'];
    const fileExtension = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${fileExtension}. Allowed types: ${allowedTypes.join(', ')}`));
    }
  }
});

console.log("TranslateRoutes: Multer configured successfully");

// POST /api/translate/document - Translate a document
router.post('/document', requireUser, upload.single('file'), async (req, res) => {
  let uploadedFilePath = null;
  let translatedFilePath = null;

  try {
    console.log('TranslateRoutes: Starting document translation request');

    // Check if Azure service is available
    if (!azureTranslationService.isAvailable) {
      return res.status(503).json({
        success: false,
        error: 'Translation service is currently unavailable. Azure packages are not installed.'
      });
    }

    // Validate request
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const { sourceLanguage, targetLanguage } = req.body;

    if (!sourceLanguage || !targetLanguage) {
      return res.status(400).json({
        success: false,
        error: 'Source language and target language are required'
      });
    }

    if (sourceLanguage === targetLanguage) {
      return res.status(400).json({
        success: false,
        error: 'Source and target languages cannot be the same'
      });
    }

    uploadedFilePath = req.file.path;
    console.log(`TranslateRoutes: Processing file ${req.file.originalname} (${req.file.size} bytes)`);

    // Validate file
    documentProcessor.validateFileType(uploadedFilePath);
    documentProcessor.validateFileSize(uploadedFilePath);

    // Check if Azure services are configured
    if (!process.env.AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT || !process.env.AZURE_TRANSLATOR_ENDPOINT) {
      return res.status(500).json({
        success: false,
        error: 'Azure translation services are not configured'
      });
    }

    // Translate the document
    const translatedContent = await azureTranslationService.translateDocument(
      uploadedFilePath,
      sourceLanguage,
      targetLanguage
    );

    // Create translated document file
    const translatedDocument = await documentProcessor.createTranslatedDocument(
      translatedContent,
      uploadedFilePath,
      'txt' // Default to text format for now
    );

    translatedFilePath = translatedDocument.filePath;

    // Read the translated file content
    const translatedFileBuffer = fs.readFileSync(translatedFilePath);

    console.log(`TranslateRoutes: Successfully translated document ${req.file.originalname}`);

    // Send response with file
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${translatedDocument.fileName}"`);
    res.status(200).json({
      success: true,
      message: 'Document translated successfully',
      originalLayoutPreserved: translatedContent.originalLayoutPreserved,
      sourceLanguage: translatedContent.sourceLanguage,
      targetLanguage: translatedContent.targetLanguage,
      fileName: translatedDocument.fileName,
      fileSize: translatedFileBuffer.length,
      translatedTextCount: translatedContent.translatedTexts ? translatedContent.translatedTexts.length : 0
    });

  } catch (error) {
    console.error('TranslateRoutes: Error translating document:', error);

    let errorMessage = 'Failed to translate document';
    let statusCode = 500;

    if (error.message.includes('not available')) {
      statusCode = 503;
      errorMessage = error.message;
    } else if (error.message.includes('Unsupported file type')) {
      statusCode = 400;
      errorMessage = error.message;
    } else if (error.message.includes('File size')) {
      statusCode = 400;
      errorMessage = error.message;
    } else if (error.message.includes('No translatable text')) {
      statusCode = 400;
      errorMessage = 'No translatable text found in the document';
    } else if (error.message.includes('Azure')) {
      statusCode = 503;
      errorMessage = 'Translation service temporarily unavailable';
    }

    res.status(statusCode).json({
      success: false,
      error: errorMessage
    });
  } finally {
    // Clean up uploaded file
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      try {
        fs.unlinkSync(uploadedFilePath);
        console.log(`TranslateRoutes: Cleaned up uploaded file ${uploadedFilePath}`);
      } catch (cleanupError) {
        console.error(`TranslateRoutes: Error cleaning up uploaded file: ${cleanupError.message}`);
      }
    }

    // Clean up translated file (optional, you might want to keep it)
    if (translatedFilePath && fs.existsSync(translatedFilePath)) {
      try {
        // Uncomment if you want to delete translated files immediately
        // fs.unlinkSync(translatedFilePath);
        // console.log(`TranslateRoutes: Cleaned up translated file ${translatedFilePath}`);
      } catch (cleanupError) {
        console.error(`TranslateRoutes: Error cleaning up translated file: ${cleanupError.message}`);
      }
    }
  }
});

// GET /api/translate/languages - Get supported languages
router.get('/languages', requireUser, async (req, res) => {
  try {
    console.log('TranslateRoutes: Getting supported languages');

    const supportedLanguages = azureTranslationService.getSupportedLanguages();

    res.status(200).json({
      success: true,
      languages: supportedLanguages
    });
  } catch (error) {
    console.error('TranslateRoutes: Error getting supported languages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve supported languages'
    });
  }
});

// Handle multer errors
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    console.error('TranslateRoutes: Multer error:', error);

    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File size too large. Maximum size is 10MB.'
      });
    }

    return res.status(400).json({
      success: false,
      error: `File upload error: ${error.message}`
    });
  }

  if (error.message.includes('Unsupported file type')) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }

  next(error);
});

console.log("TranslateRoutes: All routes defined successfully");
module.exports = router;