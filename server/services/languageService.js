const Language = require('../models/Language');

class LanguageService {
  /**
   * Lấy danh sách tất cả các ngôn ngữ, sắp xếp theo tên.
   */
  static async getAll() {
    try {
      const languages = await Language.find({}).sort({ name: 1 }).lean();
      return languages;
    } catch (error) {
      console.error('LanguageService Error in getAll:', error);
      throw new Error('Không thể tải danh sách ngôn ngữ.');
    }
  }
}

module.exports = LanguageService;
