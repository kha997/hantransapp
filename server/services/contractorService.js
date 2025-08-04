const Contractor = require('../models/Contractor');

class ContractorService {
  // Get all contractors with filtering and pagination
  static async getAll(filters = {}) {
    try {
      console.log('ContractorService: Fetching contractors with filters:', filters);

      const {
        availability,
        specialization,
        languagePair,
        search,
        page = 1,
        limit = 50
      } = filters;

      // Build query
      const query = { isActive: true };

      if (availability && availability !== 'all') {
        query.availability = availability;
      }

      if (specialization && specialization !== 'all') {
        query.specializations = { $in: [specialization] };
      }

      if (languagePair && languagePair !== 'all') {
        const [source, target] = languagePair.split('-');
        if (source && target) {
          query.$or = [
            { 'languagePairs.source': source, 'languagePairs.target': target },
            { 'languagePairs.source': target, 'languagePairs.target': source }
          ];
        }
      }

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { specializations: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      // Calculate pagination
      const skip = (page - 1) * limit;
      const total = await Contractor.countDocuments(query);
      const totalPages = Math.ceil(total / limit);

      // Fetch contractors
      const contractors = await Contractor.find(query)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

      console.log(`ContractorService: Found ${contractors.length} contractors out of ${total} total`);

      return {
        contractors,
        total,
        page: parseInt(page),
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };
    } catch (error) {
      console.error('ContractorService: Error fetching contractors:', error);
      throw new Error(`Failed to fetch contractors: ${error.message}`);
    }
  }

  // Get contractor by ID
  static async getById(contractorId) {
    try {
      console.log('ContractorService: Fetching contractor by ID:', contractorId);

      const contractor = await Contractor.findOne({
        _id: contractorId,
        isActive: true
      }).lean();

      if (!contractor) {
        throw new Error('Contractor not found');
      }

      console.log('ContractorService: Contractor found:', contractor.name);
      return contractor;
    } catch (error) {
      console.error('ContractorService: Error fetching contractor by ID:', error);
      throw new Error(`Failed to fetch contractor: ${error.message}`);
    }
  }

  // Create new contractor
  static async create(contractorData) {
    try {
      console.log('ContractorService: Creating new contractor:', contractorData.name);

      // Check if email already exists
      const existingContractor = await Contractor.findOne({
        email: contractorData.email,
        isActive: true
      });

      if (existingContractor) {
        throw new Error('A contractor with this email already exists');
      }

      const contractor = new Contractor(contractorData);
      await contractor.save();

      console.log('ContractorService: Contractor created successfully:', contractor._id);
      return contractor.toObject();
    } catch (error) {
      console.error('ContractorService: Error creating contractor:', error);

      if (error.code === 11000) {
        throw new Error('A contractor with this email already exists');
      }

      if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(err => err.message);
        throw new Error(`Validation error: ${messages.join(', ')}`);
      }

      throw new Error(`Failed to create contractor: ${error.message}`);
    }
  }

  // Update contractor
  static async update(contractorId, updateData) {
    try {
      console.log('ContractorService: Updating contractor:', contractorId);

      // Remove fields that shouldn't be updated directly
      const { totalJobsCompleted, totalEarnings, qualityRating, deadlineCompliance, ...allowedUpdates } = updateData;

      const contractor = await Contractor.findOneAndUpdate(
        { _id: contractorId, isActive: true },
        {
          ...allowedUpdates,
          updatedAt: new Date()
        },
        {
          new: true,
          runValidators: true
        }
      );

      if (!contractor) {
        throw new Error('Contractor not found');
      }

      console.log('ContractorService: Contractor updated successfully:', contractor.name);
      return contractor.toObject();
    } catch (error) {
      console.error('ContractorService: Error updating contractor:', error);

      if (error.code === 11000) {
        throw new Error('A contractor with this email already exists');
      }

      if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(err => err.message);
        throw new Error(`Validation error: ${messages.join(', ')}`);
      }

      throw new Error(`Failed to update contractor: ${error.message}`);
    }
  }

  // Soft delete contractor
  static async delete(contractorId) {
    try {
      console.log('ContractorService: Deleting contractor:', contractorId);

      const contractor = await Contractor.findOneAndUpdate(
        { _id: contractorId, isActive: true },
        {
          isActive: false,
          updatedAt: new Date()
        },
        { new: true }
      );

      if (!contractor) {
        throw new Error('Contractor not found');
      }

      console.log('ContractorService: Contractor deleted successfully:', contractor.name);
      return { success: true };
    } catch (error) {
      console.error('ContractorService: Error deleting contractor:', error);
      throw new Error(`Failed to delete contractor: ${error.message}`);
    }
  }

  // Get contractor tasks (placeholder for future implementation)
  static async getTasks(contractorId) {
    try {
      console.log('ContractorService: Fetching tasks for contractor:', contractorId);

      // Verify contractor exists
      const contractor = await Contractor.findOne({
        _id: contractorId,
        isActive: true
      });

      if (!contractor) {
        throw new Error('Contractor not found');
      }

      // For now, return empty array - this will be implemented when orders are created
      const tasks = [];

      console.log(`ContractorService: Found ${tasks.length} tasks for contractor`);
      return { tasks };
    } catch (error) {
      console.error('ContractorService: Error fetching contractor tasks:', error);
      throw new Error(`Failed to fetch contractor tasks: ${error.message}`);
    }
  }

  // Update contractor performance metrics
  static async updatePerformanceMetrics(contractorId, jobData) {
    try {
      console.log('ContractorService: Updating performance metrics for contractor:', contractorId);

      const contractor = await Contractor.findById(contractorId);
      if (!contractor) {
        throw new Error('Contractor not found');
      }

      contractor.updatePerformanceMetrics(jobData);
      await contractor.save();

      console.log('ContractorService: Performance metrics updated successfully');
      return contractor.toObject();
    } catch (error) {
      console.error('ContractorService: Error updating performance metrics:', error);
      throw new Error(`Failed to update performance metrics: ${error.message}`);
    }
  }
}

module.exports = ContractorService;