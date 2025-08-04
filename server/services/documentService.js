const Document = require('../models/Document');
const { deleteFile } = require('../utils/fileStorage');
const path = require('path');

class DocumentService {
  // Get all documents with filtering and pagination
  static async getDocuments(filters = {}, options = {}) {
    try {
      console.log('Fetching documents with filters:', filters);
      
      const {
        orderId,
        clientId,
        documentType,
        uploadedBy,
        page = 1,
        limit = 10
      } = { ...filters, ...options };

      // Build query
      const query = { isDeleted: false };
      
      if (orderId) query.orderId = orderId;
      if (clientId) query.clientId = clientId;
      if (documentType) query.documentType = documentType;
      if (uploadedBy) query.uploadedBy = uploadedBy;

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Execute query with population
      const documents = await Document.find(query)
        .populate('orderId', 'orderNumber status')
        .populate('clientId', 'name email')
        .populate('uploadedBy', 'name email')
        .sort({ uploadedAt: -1 })
        .skip(skip)
        .limit(limit);

      // Get total count for pagination
      const total = await Document.countDocuments(query);
      const totalPages = Math.ceil(total / limit);

      console.log(`Retrieved ${documents.length} documents`);

      return {
        documents,
        pagination: {
          total,
          page,
          totalPages,
          limit
        }
      };
    } catch (error) {
      console.error('Error fetching documents:', error);
      throw error;
    }
  }

  // Get single document by ID
  static async getDocumentById(documentId) {
    try {
      console.log('Fetching document by ID:', documentId);
      
      const document = await Document.findOne({ 
        _id: documentId, 
        isDeleted: false 
      })
        .populate('orderId', 'orderNumber status')
        .populate('clientId', 'name email')
        .populate('uploadedBy', 'name email');

      if (!document) {
        throw new Error('Document not found');
      }

      console.log('Document retrieved successfully');
      return document;
    } catch (error) {
      console.error('Error fetching document by ID:', error);
      throw error;
    }
  }

  // Create new document
  static async createDocument(documentData, file) {
    try {
      console.log('Creating new document:', documentData);
      
      const document = new Document({
        ...documentData,
        fileName: file.filename,
        originalName: file.originalname,
        fileSize: file.size,
        fileType: file.mimetype,
        filePath: file.path
      });

      await document.save();
      
      // Populate references before returning
      await document.populate('orderId', 'orderNumber status');
      await document.populate('clientId', 'name email');
      await document.populate('uploadedBy', 'name email');

      console.log('Document created successfully:', document._id);
      return document;
    } catch (error) {
      console.error('Error creating document:', error);
      throw error;
    }
  }

  // Update document
  static async updateDocument(documentId, updateData) {
    try {
      console.log('Updating document:', documentId);
      
      const document = await Document.findOneAndUpdate(
        { _id: documentId, isDeleted: false },
        updateData,
        { new: true, runValidators: true }
      )
        .populate('orderId', 'orderNumber status')
        .populate('clientId', 'name email')
        .populate('uploadedBy', 'name email');

      if (!document) {
        throw new Error('Document not found');
      }

      console.log('Document updated successfully');
      return document;
    } catch (error) {
      console.error('Error updating document:', error);
      throw error;
    }
  }

  // Delete document (soft delete)
  static async deleteDocument(documentId) {
    try {
      console.log('Deleting document:', documentId);
      
      const document = await Document.findOne({ 
        _id: documentId, 
        isDeleted: false 
      });

      if (!document) {
        throw new Error('Document not found');
      }

      // Soft delete the document
      await document.softDelete();

      // Delete the physical file
      try {
        await deleteFile(document.filePath);
        console.log('Physical file deleted successfully');
      } catch (fileError) {
        console.warn('Warning: Could not delete physical file:', fileError.message);
      }

      console.log('Document deleted successfully');
      return { success: true };
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }

  // Get document file path for download
  static async getDocumentFilePath(documentId) {
    try {
      console.log('Getting document file path:', documentId);
      
      const document = await Document.findOne({ 
        _id: documentId, 
        isDeleted: false 
      });

      if (!document) {
        throw new Error('Document not found');
      }

      return {
        filePath: document.filePath,
        originalName: document.originalName,
        fileType: document.fileType
      };
    } catch (error) {
      console.error('Error getting document file path:', error);
      throw error;
    }
  }
}

module.exports = DocumentService;