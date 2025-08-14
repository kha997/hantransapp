const mongoose = require('mongoose');
const Contractor = require('../models/Contractor');
const User = require('../models/User');

class ContractorService {
  /**
   * Lấy danh sách tất cả cộng tác viên với bộ lọc và phân trang.
   */
  static async getAll(filters = {}) {
    try {
      const { availability, specialization, languagePair, search, page = 1, limit = 50 } = filters;
      const query = { isActive: true };

      if (availability && availability !== 'all') {
        query.availability = availability;
      }
      if (specialization && specialization !== 'all') {
        query.specializations = specialization;
      }
      if (languagePair && languagePair !== 'all') {
        const [source, target] = languagePair.split('-');
        if (source && target) {
          query['languagePairs.source'] = source;
          query['languagePairs.target'] = target;
        }
      }
      if (search) {
        const searchRegex = { $regex: search, $options: 'i' };
        query.$or = [{ name: searchRegex }, { email: searchRegex }];
      }

      const skip = (page - 1) * limit;
      const total = await Contractor.countDocuments(query);
      const contractors = await Contractor.find(query)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

      return {
        contractors,
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      console.error('ContractorService Error in getAll:', error);
      throw new Error('Không thể tải danh sách cộng tác viên.');
    }
  }

  /**
   * Lấy thông tin chi tiết một cộng tác viên bằng ID.
   */
  static async getById(contractorIdentifier) {
    try {
      return await this._findContractor(contractorIdentifier);
    } catch (error) {
      console.error(`ContractorService Error in getById for identifier ${contractorIdentifier}:`, error);
      throw new Error(`Không thể tải thông tin cộng tác viên: ${error.message}`);
    }
  }

  /**
   * Tạo một cộng tác viên mới.
   */
  static async create(contractorData) {
    try {
      const normalizedEmail = contractorData.email.toLowerCase().trim();
      const existingContractor = await Contractor.findOne({ email: normalizedEmail, isActive: true });

      if (existingContractor) {
        throw new Error('Một cộng tác viên với email này đã tồn tại.');
      }

      const contractor = new Contractor({ ...contractorData, email: normalizedEmail });
      await contractor.save();
      return contractor.toObject();
    } catch (error) {
      console.error('ContractorService Error in create:', error);
      if (error.code === 11000 || error.message.includes('already exists')) {
        throw new Error('Một cộng tác viên với email này đã tồn tại.');
      }
      throw new Error(`Tạo cộng tác viên thất bại: ${error.message}`);
    }
  }

  /**
   * Cập nhật thông tin một cộng tác viên.
   */
  static async update(contractorId, updateData) {
    try {
      // Loại bỏ các trường không được phép cập nhật trực tiếp
      const { totalJobsCompleted, totalEarnings, qualityRating, deadlineCompliance, ...allowedUpdates } = updateData;

      if (allowedUpdates.email) {
        allowedUpdates.email = allowedUpdates.email.toLowerCase().trim();
      }

      const contractor = await Contractor.findOneAndUpdate(
        { _id: contractorId, isActive: true },
        { $set: allowedUpdates },
        { new: true, runValidators: true }
      );

      if (!contractor) {
        throw new Error('Không tìm thấy cộng tác viên.');
      }
      return contractor.toObject();
    } catch (error) {
      console.error(`ContractorService Error in update for ID ${contractorId}:`, error);
      if (error.code === 11000) {
        throw new Error('Một cộng tác viên với email này đã tồn tại.');
      }
      throw new Error(`Cập nhật cộng tác viên thất bại: ${error.message}`);
    }
  }

  /**
   * Xóa (xóa mềm) một cộng tác viên.
   */
  static async delete(contractorId) {
    try {
      const contractor = await Contractor.findOneAndUpdate(
        { _id: contractorId, isActive: true },
        { isActive: false },
        { new: true }
      );

      if (!contractor) {
        throw new Error('Không tìm thấy cộng tác viên.');
      }
      return { success: true, message: 'Cộng tác viên đã được xóa thành công.' };
    } catch (error) {
      console.error(`ContractorService Error in delete for ID ${contractorId}:`, error);
      throw new Error('Xóa cộng tác viên thất bại.');
    }
  }

  /**
   * Lấy danh sách các công việc được giao cho một cộng tác viên.
   */
  static async getTasks(contractorIdentifier) {
    try {
      const contractor = await this._findContractor(contractorIdentifier);
      
      // TODO: Implement logic to fetch orders assigned to this contractor
      // const Order = require('../models/Order');
      // const tasks = await Order.find({ assignedContractors: contractor._id, isActive: true }).lean();
      const tasks = []; // Placeholder

      return { tasks };
    } catch (error) {
      console.error(`ContractorService Error in getTasks for identifier ${contractorIdentifier}:`, error);
      throw new Error(`Không thể tải công việc của cộng tác viên: ${error.message}`);
    }
  }

  /**
   * Cập nhật các chỉ số hiệu suất của cộng tác viên.
   */
  static async updatePerformanceMetrics(contractorId, jobData) {
    try {
      const contractor = await Contractor.findById(contractorId);
      if (!contractor) {
        throw new Error('Không tìm thấy cộng tác viên.');
      }

      // Giả sử có một method trong model để xử lý việc này
      contractor.updatePerformanceMetrics(jobData);
      await contractor.save();
      return contractor.toObject();
    } catch (error) {
      console.error(`ContractorService Error in updatePerformanceMetrics for ID ${contractorId}:`, error);
      throw new Error('Cập nhật chỉ số hiệu suất thất bại.');
    }
  }

  // --- Private Helper Method ---

  /**
   * Hàm helper trung tâm để tìm một cộng tác viên bằng ID hoặc email.
   * @private
   */
  static async _findContractor(identifier) {
    // 1. Thử tìm bằng Contractor ID trực tiếp
    if (mongoose.Types.ObjectId.isValid(identifier)) {
      const contractor = await Contractor.findOne({ _id: identifier, isActive: true }).lean();
      if (contractor) return contractor;
    }

    // 2. Nếu không, giả định identifier có thể là User ID hoặc email.
    // Cần chuyển đổi nó thành một địa chỉ email để tìm kiếm.
    let emailToSearch = identifier.toString();

    if (mongoose.Types.ObjectId.isValid(identifier)) {
      const user = await User.findById(identifier).lean();
      if (user) {
        emailToSearch = user.email;
      }
    }
    
    // 3. Tìm cộng tác viên bằng email đã được chuẩn hóa.
    const normalizedEmail = emailToSearch.toLowerCase().trim();
    const contractorByEmail = await Contractor.findOne({ email: normalizedEmail, isActive: true }).lean();

    if (!contractorByEmail) {
      throw new Error('Không tìm thấy cộng tác viên.');
    }

    return contractorByEmail;
  }

  /**
   * Lấy danh sách các cộng tác viên với bộ lọc và phân trang.
   */
  static async getContractors(filters = {}, options = {}) {
    try {
      console.log('ContractorService: Getting contractors with filters:', filters);
      
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = options;
      const skip = (page - 1) * limit;

      // Build query
      let query = { isActive: true };
      
      if (filters.search) {
        query.$or = [
          { name: { $regex: filters.search, $options: 'i' } },
          { email: { $regex: filters.search, $options: 'i' } },
          { phone: { $regex: filters.search, $options: 'i' } }
        ];
      }

      if (filters.availability) {
        query.availability = filters.availability;
      }

      if (filters.specialization) {
        query.specializations = { $in: [filters.specialization] };
      }

      // Get contractors with their current rates
      const contractors = await Contractor.find(query)
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Get current rates for each contractor
      const Rate = require('../models/Rate');
      for (let contractor of contractors) {
        const rates = await Rate.find({
          contractorId: contractor._id,
          isActive: true,
          effectiveFrom: { $lte: new Date() },
          $or: [
            { effectiveTo: { $exists: false } },
            { effectiveTo: { $gte: new Date() } }
          ]
        }).select('sourceLanguage targetLanguage documentType pricePerPage pricePerWord version');
        
        contractor.rates = rates;
      }

      const total = await Contractor.countDocuments(query);

      console.log(`ContractorService: Found ${contractors.length} contractors`);

      return {
        contractors,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('ContractorService.getContractors error:', error);
      throw new Error(`Failed to get contractors: ${error.message}`);
    }
  }
}

module.exports = ContractorService;