const SystemSettings = require('../models/SystemSettings');

class SystemSettingsService {
  static async getSettings() {
    try {
      console.log('SystemSettingsService: Fetching system settings');
      const settings = await SystemSettings.getSettings();
      console.log('SystemSettingsService: Settings retrieved successfully');
      return settings;
    } catch (error) {
      console.error('SystemSettingsService: Error fetching settings:', error);
      throw new Error(`Failed to fetch system settings: ${error.message}`);
    }
  }

  static async updateSettings(updates) {
    try {
      console.log('SystemSettingsService: Updating system settings with:', updates);
      
      // Validate email if provided
      if (updates.companyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.companyEmail)) {
        throw new Error('Invalid email address format');
      }

      // Validate tax rate if provided
      if (updates.taxRate !== undefined && (updates.taxRate < 0 || updates.taxRate > 100)) {
        throw new Error('Tax rate must be between 0 and 100');
      }

      // Validate defaultPageWordCount if provided
      if (updates.defaultPageWordCount !== undefined && updates.defaultPageWordCount < 1) {
        throw new Error('Default page word count must be at least 1');
      }

      // Validate maxFileSize if provided
      if (updates.maxFileSize !== undefined && updates.maxFileSize < 1) {
        throw new Error('Maximum file size must be at least 1 byte');
      }

      // Validate currency if provided
      const validCurrencies = ['USD', 'EUR', 'VND', 'JPY', 'GBP'];
      if (updates.defaultCurrency && !validCurrencies.includes(updates.defaultCurrency)) {
        throw new Error(`Invalid currency. Must be one of: ${validCurrencies.join(', ')}`);
      }

      const settings = await SystemSettings.updateSettings(updates);
      console.log('SystemSettingsService: Settings updated successfully');
      return settings;
    } catch (error) {
      console.error('SystemSettingsService: Error updating settings:', error);
      throw new Error(`Failed to update system settings: ${error.message}`);
    }
  }

  static async resetToDefaults() {
    try {
      console.log('SystemSettingsService: Resetting settings to defaults');
      await SystemSettings.deleteMany({});
      const settings = await SystemSettings.getSettings();
      console.log('SystemSettingsService: Settings reset to defaults successfully');
      return settings;
    } catch (error) {
      console.error('SystemSettingsService: Error resetting settings:', error);
      throw new Error(`Failed to reset system settings: ${error.message}`);
    }
  }
}

module.exports = SystemSettingsService;