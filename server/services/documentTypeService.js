const DocumentType = require('../models/DocumentType');

class DocumentTypeService {
  /**
   * Lấy danh sách tất cả các loại tài liệu, sắp xếp theo tên.
   */
  static async getAll() {
    try {
      const documentTypes = await DocumentType.find({}).sort({ name: 1 }).lean();
      return documentTypes;
    } catch (error) {
      console.error('DocumentTypeService Error in getAll:', error);
      throw new Error('Không thể tải danh sách loại tài liệu.');
    }
  }
}

module.exports = DocumentTypeService;
