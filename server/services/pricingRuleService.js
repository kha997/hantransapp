const PricingRule = require('../models/PricingRule');

class PricingRuleService {
  // Get all pricing rules
  async getAllPricingRules() {
    try {
      console.log('PricingRuleService: Fetching all pricing rules');
      const pricingRules = await PricingRule.find({ isActive: true }).sort({ createdAt: -1 });
      console.log(`PricingRuleService: Found ${pricingRules.length} pricing rules`);
      return pricingRules;
    } catch (error) {
      console.error('PricingRuleService: Error fetching pricing rules:', error);
      throw new Error('Failed to fetch pricing rules');
    }
  }

  // Get single pricing rule by ID
  async getPricingRuleById(ruleId) {
    try {
      console.log(`PricingRuleService: Fetching pricing rule with ID: ${ruleId}`);
      const pricingRule = await PricingRule.findOne({ _id: ruleId, isActive: true });
      
      if (!pricingRule) {
        console.log(`PricingRuleService: Pricing rule not found with ID: ${ruleId}`);
        throw new Error('Pricing rule not found');
      }
      
      console.log(`PricingRuleService: Found pricing rule: ${pricingRule.sourceLanguage} -> ${pricingRule.targetLanguage}`);
      return pricingRule;
    } catch (error) {
      console.error('PricingRuleService: Error fetching pricing rule:', error);
      if (error.message === 'Pricing rule not found') {
        throw error;
      }
      throw new Error('Failed to fetch pricing rule');
    }
  }

  // Create new pricing rule
  async createPricingRule(ruleData) {
    try {
      console.log('PricingRuleService: Creating new pricing rule:', ruleData);
      
      // Check if rule already exists for this combination
      const existingRule = await PricingRule.findOne({
        sourceLanguage: ruleData.sourceLanguage,
        targetLanguage: ruleData.targetLanguage,
        documentType: ruleData.documentType,
        isActive: true
      });

      if (existingRule) {
        console.log('PricingRuleService: Pricing rule already exists for this combination');
        throw new Error('Pricing rule already exists for this language pair and document type');
      }

      const newPricingRule = new PricingRule(ruleData);
      const savedRule = await newPricingRule.save();
      
      console.log(`PricingRuleService: Created pricing rule with ID: ${savedRule._id}`);
      return savedRule;
    } catch (error) {
      console.error('PricingRuleService: Error creating pricing rule:', error);
      if (error.message.includes('already exists')) {
        throw error;
      }
      throw new Error('Failed to create pricing rule');
    }
  }

  // Update existing pricing rule
  async updatePricingRule(ruleId, updateData) {
    try {
      console.log(`PricingRuleService: Updating pricing rule ${ruleId} with data:`, updateData);
      
      const updatedRule = await PricingRule.findOneAndUpdate(
        { _id: ruleId, isActive: true },
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!updatedRule) {
        console.log(`PricingRuleService: Pricing rule not found for update with ID: ${ruleId}`);
        throw new Error('Pricing rule not found');
      }

      console.log(`PricingRuleService: Updated pricing rule: ${updatedRule.sourceLanguage} -> ${updatedRule.targetLanguage}`);
      return updatedRule;
    } catch (error) {
      console.error('PricingRuleService: Error updating pricing rule:', error);
      if (error.message === 'Pricing rule not found') {
        throw error;
      }
      throw new Error('Failed to update pricing rule');
    }
  }

  // Soft delete pricing rule
  async deletePricingRule(ruleId) {
    try {
      console.log(`PricingRuleService: Deleting pricing rule with ID: ${ruleId}`);
      
      const deletedRule = await PricingRule.findOneAndUpdate(
        { _id: ruleId, isActive: true },
        { isActive: false, updatedAt: new Date() },
        { new: true }
      );

      if (!deletedRule) {
        console.log(`PricingRuleService: Pricing rule not found for deletion with ID: ${ruleId}`);
        throw new Error('Pricing rule not found');
      }

      console.log(`PricingRuleService: Deleted pricing rule: ${deletedRule.sourceLanguage} -> ${deletedRule.targetLanguage}`);
      return deletedRule;
    } catch (error) {
      console.error('PricingRuleService: Error deleting pricing rule:', error);
      if (error.message === 'Pricing rule not found') {
        throw error;
      }
      throw new Error('Failed to delete pricing rule');
    }
  }
}

module.exports = new PricingRuleService();