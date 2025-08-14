const Rate = require('../models/Rate');
const Contractor = require('../models/Contractor');
const mongoose = require('mongoose');

class RateService {
  // Get current rates for a contractor
  static async getContractorRates(contractorId, options = {}) {
    try {
      console.log(`RateService: Getting rates for contractor ${contractorId}`);

      // Verify contractor exists
      const contractor = await Contractor.findOne({ _id: contractorId, isActive: true });
      if (!contractor) {
        throw new Error('Contractor not found');
      }

      const { includeHistory = false, page = 1, limit = 20 } = options;

      if (includeHistory) {
        return await Rate.getRateHistory(contractorId, { page, limit });
      } else {
        const rates = await Rate.getCurrentRates(contractorId);
        return { rates, pagination: null };
      }
    } catch (error) {
      console.error('RateService.getContractorRates error:', error);
      throw new Error(`Failed to get contractor rates: ${error.message}`);
    }
  }

  // Create new rate version for contractor
  static async createContractorRate(contractorId, rateData, createdBy) {
    try {
      console.log(`RateService: Creating new rate for contractor ${contractorId}:`, rateData);

      // Verify contractor exists
      const contractor = await Contractor.findOne({ _id: contractorId, isActive: true });
      if (!contractor) {
        throw new Error('Contractor not found');
      }

      // Find existing rate for the same language pair and document type
      const existingRate = await Rate.findOne({
        contractorId,
        sourceLanguage: rateData.sourceLanguage,
        targetLanguage: rateData.targetLanguage,
        documentType: rateData.documentType,
        specialization: rateData.specialization || 'general',
        isActive: true,
        effectiveTo: { $exists: false }
      }).sort({ version: -1 });

      let newVersion = 1;

      // If existing rate found, expire it and increment version
      if (existingRate) {
        await existingRate.expire();
        newVersion = existingRate.version + 1;
        console.log(`RateService: Expired existing rate ${existingRate._id}, new version will be ${newVersion}`);
      }

      // Create new rate
      const newRate = new Rate({
        contractorId,
        sourceLanguage: rateData.sourceLanguage,
        targetLanguage: rateData.targetLanguage,
        documentType: rateData.documentType,
        specialization: rateData.specialization || 'general',
        pricePerPage: rateData.pricePerPage,
        pricePerWord: rateData.pricePerWord,
        version: newVersion,
        effectiveFrom: rateData.effectiveFrom || new Date(),
        notes: rateData.notes,
        createdBy
      });

      const savedRate = await newRate.save();
      console.log(`RateService: Created new rate ${savedRate._id} version ${newVersion}`);

      // Populate created by user
      await savedRate.populate('createdBy', 'email');

      return savedRate;
    } catch (error) {
      console.error('RateService.createContractorRate error:', error);
      throw new Error(`Failed to create contractor rate: ${error.message}`);
    }
  }

  // Get rate for specific criteria (used for order pricing)
  static async getApplicableRate(contractorId, sourceLanguage, targetLanguage, documentType, specialization = 'general') {
    try {
      console.log(`RateService: Getting applicable rate for contractor ${contractorId}, ${sourceLanguage}->${targetLanguage}, ${documentType}, ${specialization}`);

      const rate = await Rate.findOne({
        contractorId,
        sourceLanguage,
        targetLanguage,
        documentType,
        specialization,
        isActive: true,
        effectiveFrom: { $lte: new Date() },
        $or: [
          { effectiveTo: { $exists: false } },
          { effectiveTo: { $gte: new Date() } }
        ]
      }).sort({ version: -1 });

      if (!rate) {
        console.log(`RateService: No applicable rate found for contractor ${contractorId}`);
        return null;
      }

      console.log(`RateService: Found applicable rate ${rate._id} version ${rate.version}`);
      return rate;
    } catch (error) {
      console.error('RateService.getApplicableRate error:', error);
      throw new Error(`Failed to get applicable rate: ${error.message}`);
    }
  }

  // Update rate (expire current and create new version)
  static async updateContractorRate(rateId, updateData, updatedBy) {
    try {
      console.log(`RateService: Updating rate ${rateId}:`, updateData);

      const existingRate = await Rate.findOne({ _id: rateId, isActive: true });
      if (!existingRate) {
        throw new Error('Rate not found');
      }

      // Create new version with updated data
      const newRateData = {
        sourceLanguage: updateData.sourceLanguage || existingRate.sourceLanguage,
        targetLanguage: updateData.targetLanguage || existingRate.targetLanguage,
        documentType: updateData.documentType || existingRate.documentType,
        specialization: updateData.specialization || existingRate.specialization,
        pricePerPage: updateData.pricePerPage || existingRate.pricePerPage,
        pricePerWord: updateData.pricePerWord || existingRate.pricePerWord,
        effectiveFrom: updateData.effectiveFrom || new Date(),
        notes: updateData.notes || existingRate.notes
      };

      return await this.createContractorRate(existingRate.contractorId, newRateData, updatedBy);
    } catch (error) {
      console.error('RateService.updateContractorRate error:', error);
      throw new Error(`Failed to update contractor rate: ${error.message}`);
    }
  }

  // Delete rate (expire it)
  static async deleteContractorRate(rateId) {
    try {
      console.log(`RateService: Deleting rate ${rateId}`);

      const rate = await Rate.findOne({ _id: rateId, isActive: true });
      if (!rate) {
        throw new Error('Rate not found');
      }

      await rate.expire();
      console.log(`RateService: Rate ${rateId} deleted (expired)`);
      
      return true;
    } catch (error) {
      console.error('RateService.deleteContractorRate error:', error);
      throw new Error(`Failed to delete contractor rate: ${error.message}`);
    }
  }
}

module.exports = RateService;