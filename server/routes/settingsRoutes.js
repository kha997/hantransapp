const express = require('express');
const router = express.Router();
const { requireUser } = require('./middleware/auth');
const SystemSettingsService = require('../services/systemSettingsService');

console.log('SettingsRoutes: Route file loaded');

// Apply authentication middleware to all routes
router.use(requireUser);

// GET /api/settings - Get system settings
router.get('/', async (req, res) => {
  try {
    console.log('GET /api/settings - Fetching system settings');

    const settings = await SystemSettingsService.getSettings();

    res.json({
      success: true,
      data: { settings },
      message: 'System settings retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/settings - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/settings - Update system settings
router.put('/', async (req, res) => {
  try {
    console.log('PUT /api/settings - Updating system settings:', req.body);

    const updatedSettings = await SystemSettingsService.updateSettings(req.body);

    res.json({
      success: true,
      data: { settings: updatedSettings },
      message: 'System settings updated successfully'
    });
  } catch (error) {
    console.error('PUT /api/settings - Error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/settings/reset - Reset settings to defaults (optional endpoint)
router.post('/reset', async (req, res) => {
  try {
    console.log('POST /api/settings/reset - Resetting settings to defaults');

    const settings = await SystemSettingsService.resetToDefaults();

    res.json({
      success: true,
      data: { settings },
      message: 'System settings reset to defaults successfully'
    });
  } catch (error) {
    console.error('POST /api/settings/reset - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

console.log('SettingsRoutes: All routes defined');
module.exports = router;