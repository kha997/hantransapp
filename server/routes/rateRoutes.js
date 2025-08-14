const express = require('express');
const router = express.Router();
const RateService = require('../services/rateService');
const { requireUser } = require('./middleware/auth');

console.log('RateRoutes: Route file loaded');

// Apply authentication middleware to all routes
router.use(requireUser);

// GET /api/contractors/:contractorId/rates - Get rates for contractor
router.get('/:contractorId/rates', async (req, res) => {
  try {
    const { contractorId } = req.params;
    const { includeHistory = 'false', page = 1, limit = 20 } = req.query;

    console.log(`[RATE_ROUTES] GET /api/contractors/${contractorId}/rates - User: ${req.user.email}`);
    console.log(`[RATE_ROUTES] Query params:`, { includeHistory, page, limit });

    // Check permissions - only admin, sales_manager, or the contractor themselves can view rates
    if (!['admin', 'sales_manager'].includes(req.user.role)) {
      console.log(`[RATE_ROUTES] Permission check failed for user role: ${req.user.role}`);
      // For contractors, they can only view their own rates
      // We need to check if this user is linked to this contractor
      // For now, we'll allow all authenticated users but this should be enhanced
    }

    const options = {
      includeHistory: includeHistory === 'true',
      page: parseInt(page),
      limit: parseInt(limit)
    };

    console.log(`[RATE_ROUTES] Calling RateService.getContractorRates with options:`, options);
    const result = await RateService.getContractorRates(contractorId, options);
    console.log(`[RATE_ROUTES] RateService returned:`, result);

    res.status(200).json({
      success: true,
      data: result,
      message: 'Contractor rates retrieved successfully'
    });
  } catch (error) {
    console.error(`[RATE_ROUTES] GET /api/contractors/${req.params.contractorId}/rates error:`, error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/contractors/:contractorId/rates - Create new rate for contractor
router.post('/:contractorId/rates', async (req, res) => {
  try {
    const { contractorId } = req.params;
    const rateData = req.body;

    console.log(`[RATE_ROUTES] POST /api/contractors/${contractorId}/rates - User: ${req.user.email}`, rateData);

    // Check permissions - only admin and sales_manager can create rates
    if (!['admin', 'sales_manager'].includes(req.user.role)) {
      console.log(`[RATE_ROUTES] Permission denied for user role: ${req.user.role}`);
      return res.status(403).json({
        success: false,
        error: 'Access denied: You do not have permission to create rates'
      });
    }

    // Validate required fields
    const requiredFields = ['sourceLanguage', 'targetLanguage', 'documentType', 'pricePerPage', 'pricePerWord'];
    const missingFields = requiredFields.filter(field => !rateData[field]);

    if (missingFields.length > 0) {
      console.log(`[RATE_ROUTES] Validation failed - missing fields:`, missingFields);
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    console.log(`[RATE_ROUTES] Calling RateService.createContractorRate`);
    const rate = await RateService.createContractorRate(contractorId, rateData, req.user._id);
    console.log(`[RATE_ROUTES] Rate created successfully:`, rate);

    res.status(201).json({
      success: true,
      data: { rate },
      message: 'Contractor rate created successfully'
    });
  } catch (error) {
    console.error(`[RATE_ROUTES] POST /api/contractors/${req.params.contractorId}/rates error:`, error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/contractors/:contractorId/rates/:rateId - Update rate for contractor
router.put('/:contractorId/rates/:rateId', async (req, res) => {
  try {
    const { contractorId, rateId } = req.params;
    const updateData = req.body;

    console.log(`[RATE_ROUTES] PUT /api/contractors/${contractorId}/rates/${rateId} - User: ${req.user.email}`, updateData);

    // Check permissions - only admin and sales_manager can update rates
    if (!['admin', 'sales_manager'].includes(req.user.role)) {
      console.log(`[RATE_ROUTES] Permission denied for user role: ${req.user.role}`);
      return res.status(403).json({
        success: false,
        error: 'Access denied: You do not have permission to update rates'
      });
    }

    console.log(`[RATE_ROUTES] Calling RateService.updateContractorRate`);
    const rate = await RateService.updateContractorRate(rateId, updateData, req.user._id);
    console.log(`[RATE_ROUTES] Rate updated successfully:`, rate);

    res.status(200).json({
      success: true,
      data: { rate },
      message: 'Contractor rate updated successfully'
    });
  } catch (error) {
    console.error(`[RATE_ROUTES] PUT /api/contractors/${req.params.contractorId}/rates/${req.params.rateId} error:`, error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/contractors/:contractorId/rates/:rateId - Delete rate for contractor
router.delete('/:contractorId/rates/:rateId', async (req, res) => {
  try {
    const { contractorId, rateId } = req.params;

    console.log(`[RATE_ROUTES] DELETE /api/contractors/${contractorId}/rates/${rateId} - User: ${req.user.email}`);

    // Check permissions - only admin and sales_manager can delete rates
    if (!['admin', 'sales_manager'].includes(req.user.role)) {
      console.log(`[RATE_ROUTES] Permission denied for user role: ${req.user.role}`);
      return res.status(403).json({
        success: false,
        error: 'Access denied: You do not have permission to delete rates'
      });
    }

    console.log(`[RATE_ROUTES] Calling RateService.deleteContractorRate`);
    await RateService.deleteContractorRate(rateId);
    console.log(`[RATE_ROUTES] Rate deleted successfully`);

    res.status(200).json({
      success: true,
      message: 'Contractor rate deleted successfully'
    });
  } catch (error) {
    console.error(`[RATE_ROUTES] DELETE /api/contractors/${req.params.contractorId}/rates/${req.params.rateId} error:`, error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

console.log('RateRoutes: All routes defined');
module.exports = router;