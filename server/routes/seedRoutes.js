const express = require('express');
const router = express.Router();
const SeedService = require('../services/seedService');

// POST /api/seed/admin - Seed admin user
router.post('/admin', async (req, res) => {
  try {
    console.log('POST /api/seed/admin - Seeding admin user');
    const result = await SeedService.seedAdminUser();
    res.json({
      success: true,
      data: result,
      message: 'Admin user seeding completed'
    });
  } catch (error) {
    console.error('POST /api/seed/admin - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/seed/pricing - Seed pricing rules
router.post('/pricing', async (req, res) => {
  try {
    console.log('POST /api/seed/pricing - Seeding pricing rules');
    const result = await SeedService.seedPricingRules();
    res.json({
      success: true,
      data: result,
      message: 'Pricing rules seeding completed'
    });
  } catch (error) {
    console.error('POST /api/seed/pricing - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/seed/sample-data - Seed sample data (clients, contractors, orders)
router.post('/sample-data', async (req, res) => {
  try {
    console.log('POST /api/seed/sample-data - Seeding sample data');
    const result = await SeedService.seedSampleData();
    res.json({
      success: true,
      data: result,
      message: 'Sample data seeding completed'
    });
  } catch (error) {
    console.error('POST /api/seed/sample-data - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/seed/all - Seed everything
router.post('/all', async (req, res) => {
  try {
    console.log('POST /api/seed/all - Seeding all data');
    const result = await SeedService.seedAll();
    res.json({
      success: true,
      data: result,
      message: 'Complete seeding completed'
    });
  } catch (error) {
    console.error('POST /api/seed/all - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;