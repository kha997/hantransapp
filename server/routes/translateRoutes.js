const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const AzureTranslationService = require('../services/azureTranslationService');
const { requireUser } = require('./middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadsDir = path.join(__dirname, '../uploads/translations');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, TXT, and image files are allowed.'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Apply authentication middleware to all routes
router.use(requireUser);

// Translate document endpoint
router.post('/document', upload.single('file'), async (req, res) => {
  try {
    console.log('TranslateRoutes: POST /document - File received:', req.file ? req.file.originalname : 'No file');
    console.log('TranslateRoutes: Request body:', req.body);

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
        error: 'Source and target languages are required'
      });
    }

    console.log('TranslateRoutes: Starting translation from', sourceLanguage, 'to', targetLanguage);

    // Call Azure Translation Service
    const result = await AzureTranslationService.translateDocument(
      req.file.path,
      sourceLanguage,
      targetLanguage,
      req.file.originalname
    );

    console.log('TranslateRoutes: Translation completed successfully');

    // Set headers with metadata
    res.setHeader('x-filename', result.fileName);
    res.setHeader('x-source-language', sourceLanguage);
    res.setHeader('x-target-language', targetLanguage);
    res.setHeader('x-translated-count', result.translatedTextCount || 0);
    res.setHeader('x-layout-preserved', result.originalLayoutPreserved || false);

    // Try to encode original filename in base64 for better handling
    try {
      const encodedFilename = Buffer.from(result.fileName, 'utf8').toString('base64');
      res.setHeader('x-original-filename', encodedFilename);
    } catch (encodeError) {
      console.warn('TranslateRoutes: Could not encode filename:', encodeError);
    }

    // Send the translated file
    res.setHeader('Content-Type', result.contentType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    
    // Send file as stream
    const fileStream = fs.createReadStream(result.filePath);
    fileStream.pipe(res);

    // Clean up temporary files after sending
    fileStream.on('end', () => {
      try {
        fs.unlinkSync(req.file.path); // Delete original uploaded file
        fs.unlinkSync(result.filePath); // Delete translated file
        console.log('TranslateRoutes: Temporary files cleaned up');
      } catch (cleanupError) {
        console.warn('TranslateRoutes: Error cleaning up files:', cleanupError);
      }
    });

  } catch (error) {
    console.error('TranslateRoutes: Error in document translation:', error);
    
    // Clean up uploaded file in case of error
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.warn('TranslateRoutes: Error cleaning up uploaded file:', cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Translation failed'
    });
  }
});

// Get supported languages endpoint
router.get('/languages', async (req, res) => {
  try {
    console.log('TranslateRoutes: GET /languages');
    
    const languages = await AzureTranslationService.getSupportedLanguages();
    
    res.json({
      success: true,
      languages
    });
  } catch (error) {
    console.error('TranslateRoutes: Error getting supported languages:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get supported languages'
    });
  }
});

module.exports = router;