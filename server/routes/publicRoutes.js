const express = require('express');
const router = express.Router();
const QuoteService = require('../services/quoteService');
const multer = require('multer');
const path = require('path');

console.log('PublicRoutes: Route file loaded');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
});

// POST /api/public/quotes/calculate - Calculate quote for translation request
router.post('/quotes/calculate', upload.array('files', 10), async (req, res) => {
  try {
    console.log('POST /api/public/quotes/calculate - Processing quote request');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Files received:', req.files?.map(f => ({ name: f.originalname, size: f.size })));

    const {
      clientName,
      clientEmail,
      clientPhone,
      sourceLanguage,
      targetLanguage,
      documentType,
      urgencyLevel,
      needsNotarization,
      specialInstructions
    } = req.body;

    // Validate required fields
    const requiredFields = ['clientName', 'clientEmail', 'sourceLanguage', 'targetLanguage', 'documentType', 'urgencyLevel'];
    const missingFields = requiredFields.filter(field => !req.body[field]);

    if (missingFields.length > 0) {
      console.log('Missing required fields:', missingFields);
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    if (!req.files || req.files.length === 0) {
      console.log('No files uploaded');
      return res.status(400).json({
        success: false,
        error: 'At least one file must be uploaded'
      });
    }

    console.log(`Processing quote for ${req.files.length} files, ${sourceLanguage} to ${targetLanguage}`);
    console.log('Client info:', { clientName, clientEmail, clientPhone });

    const quoteData = {
      clientName,
      clientEmail,
      clientPhone,
      sourceLanguage,
      targetLanguage,
      documentType,
      urgencyLevel,
      needsNotarization: needsNotarization === 'true',
      specialInstructions,
      files: req.files
    };

    console.log('Calling QuoteService.calculateQuote with data:', JSON.stringify({
      ...quoteData,
      files: quoteData.files.map(f => ({ name: f.originalname, size: f.size }))
    }, null, 2));

    const quote = await QuoteService.calculateQuote(quoteData);

    console.log('Quote calculated successfully:', quote._id);
    console.log('Quote details:', JSON.stringify(quote, null, 2));

    res.json({
      success: true,
      quote,
      message: 'Quote calculated successfully'
    });
  } catch (error) {
    console.error('POST /api/public/quotes/calculate - Error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/public/quotes/languages - Get supported languages
router.get('/quotes/languages', async (req, res) => {
  try {
    console.log('GET /api/public/quotes/languages - Fetching supported languages');
    
    const languages = await QuoteService.getSupportedLanguages();
    
    res.json({
      success: true,
      languages,
      message: 'Supported languages retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/public/quotes/languages - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/public/quotes/document-types - Get document types
router.get('/quotes/document-types', async (req, res) => {
  try {
    console.log('GET /api/public/quotes/document-types - Fetching document types');
    
    const documentTypes = await QuoteService.getDocumentTypes();
    
    res.json({
      success: true,
      documentTypes,
      message: 'Document types retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/public/quotes/document-types - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

console.log('PublicRoutes: All routes defined');
module.exports = router;