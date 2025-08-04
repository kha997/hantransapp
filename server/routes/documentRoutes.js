const express = require('express');
const { requireUser } = require('./middleware/auth');
const DocumentService = require('../services/documentService');
const { upload, fileExists } = require('../utils/fileStorage');
const path = require('path');

const router = express.Router();

// Get all documents with filtering
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('GET /api/documents - User:', req.user.email);
    
    const filters = {
      orderId: req.query.orderId,
      clientId: req.query.clientId,
      documentType: req.query.documentType,
      uploadedBy: req.query.uploadedBy
    };

    const options = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10
    };

    const result = await DocumentService.getDocuments(filters, options);

    res.status(200).json({
      success: true,
      data: {
        documents: result.documents,
        total: result.pagination.total,
        page: result.pagination.page,
        totalPages: result.pagination.totalPages
      }
    });
  } catch (error) {
    console.error('Error in GET /api/documents:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch documents'
    });
  }
});

// Get single document by ID
router.get('/:id', requireUser, async (req, res) => {
  try {
    console.log('GET /api/documents/:id - Document ID:', req.params.id);
    
    const document = await DocumentService.getDocumentById(req.params.id);

    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error('Error in GET /api/documents/:id:', error);
    const statusCode = error.message === 'Document not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to fetch document'
    });
  }
});

// Upload new document
router.post('/upload', requireUser, upload.single('file'), async (req, res) => {
  try {
    console.log('POST /api/documents/upload - User:', req.user.email);
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const documentData = {
      orderId: req.body.orderId,
      clientId: req.body.clientId,
      documentType: req.body.documentType || 'source',
      uploadedBy: req.user._id,
      tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : [],
      isPasswordProtected: req.body.isPasswordProtected === 'true',
      watermarked: req.body.watermarked === 'true'
    };

    // Validate required fields
    if (!documentData.orderId || !documentData.clientId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and Client ID are required'
      });
    }

    const document = await DocumentService.createDocument(documentData, req.file);

    res.status(201).json({
      success: true,
      data: document,
      message: 'Document uploaded successfully'
    });
  } catch (error) {
    console.error('Error in POST /api/documents/upload:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload document'
    });
  }
});

// Update document
router.put('/:id', requireUser, async (req, res) => {
  try {
    console.log('PUT /api/documents/:id - Document ID:', req.params.id);
    
    const allowedUpdates = ['documentType', 'tags', 'isPasswordProtected', 'watermarked'];
    const updateData = {};
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map(tag => tag.trim());
    }

    const document = await DocumentService.updateDocument(req.params.id, updateData);

    res.status(200).json({
      success: true,
      data: document,
      message: 'Document updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /api/documents/:id:', error);
    const statusCode = error.message === 'Document not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to update document'
    });
  }
});

// Delete document
router.delete('/:id', requireUser, async (req, res) => {
  try {
    console.log('DELETE /api/documents/:id - Document ID:', req.params.id);
    
    await DocumentService.deleteDocument(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('Error in DELETE /api/documents/:id:', error);
    const statusCode = error.message === 'Document not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to delete document'
    });
  }
});

// Download document
router.get('/:id/download', requireUser, async (req, res) => {
  try {
    console.log('GET /api/documents/:id/download - Document ID:', req.params.id);
    
    const { filePath, originalName, fileType } = await DocumentService.getDocumentFilePath(req.params.id);

    if (!fileExists(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    res.setHeader('Content-Disposition', `attachment; filename="${originalName}"`);
    res.setHeader('Content-Type', fileType);
    
    res.sendFile(path.resolve(filePath));
  } catch (error) {
    console.error('Error in GET /api/documents/:id/download:', error);
    const statusCode = error.message === 'Document not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to download document'
    });
  }
});

module.exports = router;