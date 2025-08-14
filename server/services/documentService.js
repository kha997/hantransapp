const Document = require('../models/Document');
const { deleteFile } = require('../utils/fileStorage');
const path = require('path');

class DocumentService {
  // Get all documents with filtering and pagination
  static async getDocuments(filters = {}, options = {}) {
    try {
      console.log('DocumentService: getDocuments called with filters:', JSON.stringify(filters, null, 2));
      console.log('DocumentService: getDocuments called with options:', JSON.stringify(options, null, 2));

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
      console.log('DocumentService: Base query:', JSON.stringify(query, null, 2));

      if (orderId) {
        query.orderId = orderId;
        console.log('DocumentService: Added orderId filter:', orderId);
      }
      if (clientId) {
        query.clientId = clientId;
        console.log('DocumentService: Added clientId filter:', clientId);
      }
      if (documentType) {
        query.documentType = documentType;
        console.log('DocumentService: Added documentType filter:', documentType);
      }
      if (uploadedBy) {
        query.uploadedBy = uploadedBy;
        console.log('DocumentService: Added uploadedBy filter:', uploadedBy);
      }

      console.log('DocumentService: Final query:', JSON.stringify(query, null, 2));

      // Calculate pagination
      const skip = (page - 1) * limit;
      console.log('DocumentService: Pagination - skip:', skip, 'limit:', limit);

      // Execute query with population
      console.log('DocumentService: Executing MongoDB query...');
      const documents = await Document.find(query)
        .populate('orderId', 'orderNumber status')
        .populate('clientId', 'name email')
        .populate('uploadedBy', 'name email')
        .sort({ uploadedAt: -1 })
        .skip(skip)
        .limit(limit);

      console.log('DocumentService: MongoDB query returned', documents.length, 'documents');

      // Get total count for pagination
      console.log('DocumentService: Getting total count...');
      const total = await Document.countDocuments(query);
      const totalPages = Math.ceil(total / limit);

      console.log('DocumentService: Total documents matching query:', total);
      console.log('DocumentService: Total pages:', totalPages);

      const result = {
        documents,
        pagination: {
          total,
          page,
          totalPages,
          limit
        }
      };

      console.log('DocumentService: Returning result with', result.documents.length, 'documents');
      return result;
    } catch (error) {
      console.error('DocumentService: Error in getDocuments:', error);
      console.error('DocumentService: Error stack:', error.stack);
      throw error;
    }
  }

  // Get single document by ID
  static async getDocumentById(documentId) {
    try {
      console.log('DocumentService: getDocumentById called with ID:', documentId);

      const document = await Document.findOne({
        _id: documentId,
        isDeleted: false
      })
        .populate('orderId', 'orderNumber status')
        .populate('clientId', 'name email')
        .populate('uploadedBy', 'name email');

      if (!document) {
        console.log('DocumentService: Document not found with ID:', documentId);
        throw new Error('Document not found');
      }

      console.log('DocumentService: Document retrieved successfully:', document._id);
      return document;
    } catch (error) {
      console.error('DocumentService: Error in getDocumentById:', error);
      console.error('DocumentService: Error stack:', error.stack);
      throw error;
    }
  }

  // Create new document
  static async createDocument(documentData, file) {
    try {
      console.log('DocumentService: createDocument called with data:', JSON.stringify(documentData, null, 2));
      console.log('DocumentService: File info:', {
        filename: file.filename,
        originalname: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        path: file.path
      });

      const document = new Document({
        ...documentData,
        fileName: file.filename,
        originalName: file.originalname,
        fileSize: file.size,
        fileType: file.mimetype,
        filePath: file.path
      });

      console.log('DocumentService: Saving document to database...');
      await document.save();
      console.log('DocumentService: Document saved with ID:', document._id);

      // Populate references before returning
      console.log('DocumentService: Populating document references...');
      await document.populate('orderId', 'orderNumber status');
      await document.populate('clientId', 'name email');
      await document.populate('uploadedBy', 'name email');

      console.log('DocumentService: Document created successfully:', document._id);
      return document;
    } catch (error) {
      console.error('DocumentService: Error in createDocument:', error);
      console.error('DocumentService: Error stack:', error.stack);
      throw error;
    }
  }

  // Update document
  static async updateDocument(documentId, updateData) {
    try {
      console.log('DocumentService: updateDocument called with ID:', documentId);
      console.log('DocumentService: Update data:', JSON.stringify(updateData, null, 2));

      const document = await Document.findOneAndUpdate(
        { _id: documentId, isDeleted: false },
        updateData,
        { new: true, runValidators: true }
      )
        .populate('orderId', 'orderNumber status')
        .populate('clientId', 'name email')
        .populate('uploadedBy', 'name email');

      if (!document) {
        console.log('DocumentService: Document not found for update with ID:', documentId);
        throw new Error('Document not found');
      }

      console.log('DocumentService: Document updated successfully:', document._id);
      return document;
    } catch (error) {
      console.error('DocumentService: Error in updateDocument:', error);
      console.error('DocumentService: Error stack:', error.stack);
      throw error;
    }
  }

  // Delete document (soft delete)
  static async deleteDocument(documentId) {
    try {
      console.log('DocumentService: deleteDocument called with ID:', documentId);

      const document = await Document.findOne({
        _id: documentId,
        isDeleted: false
      });

      if (!document) {
        console.log('DocumentService: Document not found for deletion with ID:', documentId);
        throw new Error('Document not found');
      }

      console.log('DocumentService: Performing soft delete...');
      // Soft delete the document
      await document.softDelete();

      // Delete the physical file
      try {
        console.log('DocumentService: Deleting physical file:', document.filePath);
        await deleteFile(document.filePath);
        console.log('DocumentService: Physical file deleted successfully');
      } catch (fileError) {
        console.warn('DocumentService: Warning - Could not delete physical file:', fileError.message);
      }

      console.log('DocumentService: Document deleted successfully:', documentId);
      return { success: true };
    } catch (error) {
      console.error('DocumentService: Error in deleteDocument:', error);
      console.error('DocumentService: Error stack:', error.stack);
      throw error;
    }
  }

  // Get document file path for download
  static async getDocumentFilePath(documentId) {
    try {
      console.log('DocumentService: getDocumentFilePath called with ID:', documentId);

      const document = await Document.findOne({
        _id: documentId,
        isDeleted: false
      });

      if (!document) {
        console.log('DocumentService: Document not found for file path with ID:', documentId);
        throw new Error('Document not found');
      }

      console.log('DocumentService: Document file path retrieved:', document.filePath);
      return {
        filePath: document.filePath,
        originalName: document.originalName,
        fileType: document.fileType
      };
    } catch (error) {
      console.error('DocumentService: Error in getDocumentFilePath:', error);
      console.error('DocumentService: Error stack:', error.stack);
      throw error;
    }
  }
}

module.exports = DocumentService;