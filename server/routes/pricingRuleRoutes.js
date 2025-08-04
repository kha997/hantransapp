const express = require('express');
const router = express.Router();
const PricingRuleService = require('../services/pricingRuleService');
const { requireUser } = require('./middleware/auth');

console.log('PricingRuleRoutes: Route file loaded');

// Apply authentication middleware to all routes
router.use(requireUser);

// GET /api/pricing-rules - Get all pricing rules
router.get('/', async (req, res) => {
  try {
    console.log('GET /api/pricing-rules - Fetching all pricing rules');
    const pricingRules = await PricingRuleService.getAllPricingRules();
    console.log(`GET /api/pricing-rules - Found ${pricingRules.length} pricing rules`);
    
    res.json({
      success: true,
      data: { pricingRules },
      message: 'Pricing rules retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/pricing-rules - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/pricing-rules/:id - Get a specific pricing rule
router.get('/:id', async (req, res) => {
  try {
    console.log('GET /api/pricing-rules/:id - Fetching pricing rule:', req.params.id);
    const pricingRule = await PricingRuleService.getPricingRuleById(req.params.id);
    
    if (!pricingRule) {
      return res.status(404).json({
        success: false,
        error: 'Pricing rule not found'
      });
    }

    res.json({
      success: true,
      data: { pricingRule },
      message: 'Pricing rule retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/pricing-rules/:id - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/pricing-rules - Create a new pricing rule
router.post('/', async (req, res) => {
  try {
    console.log('POST /api/pricing-rules - Creating pricing rule:', req.body);
    const pricingRule = await PricingRuleService.createPricingRule(req.body);
    console.log('POST /api/pricing-rules - Created pricing rule:', pricingRule._id);
    
    res.status(201).json({
      success: true,
      data: { pricingRule },
      message: 'Pricing rule created successfully'
    });
  } catch (error) {
    console.error('POST /api/pricing-rules - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/pricing-rules/:id - Update a pricing rule
router.put('/:id', async (req, res) => {
  try {
    console.log('PUT /api/pricing-rules/:id - Updating pricing rule:', req.params.id, req.body);
    const pricingRule = await PricingRuleService.updatePricingRule(req.params.id, req.body);
    
    if (!pricingRule) {
      return res.status(404).json({
        success: false,
        error: 'Pricing rule not found'
      });
    }

    res.json({
      success: true,
      data: { pricingRule },
      message: 'Pricing rule updated successfully'
    });
  } catch (error) {
    console.error('PUT /api/pricing-rules/:id - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/pricing-rules/:id - Delete a pricing rule
router.delete('/:id', async (req, res) => {
  try {
    console.log('DELETE /api/pricing-rules/:id - Deleting pricing rule:', req.params.id);
    const result = await PricingRuleService.deletePricingRule(req.params.id);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Pricing rule not found'
      });
    }

    res.json({
      success: true,
      message: 'Pricing rule deleted successfully'
    });
  } catch (error) {
    console.error('DELETE /api/pricing-rules/:id - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

console.log('PricingRuleRoutes: All routes defined');
module.exports = router;