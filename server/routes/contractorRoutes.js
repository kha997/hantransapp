const express = require('express');
const router = express.Router();
const ContractorService = require('../services/contractorService');
const { requireUser } = require('./middleware/auth');

// Apply authentication middleware to all routes
router.use(requireUser);

// GET /api/contractors - Get all contractors with filtering
router.get('/', async (req, res) => {
  try {
    console.log('GET /api/contractors - Query params:', req.query);

    const filters = {
      availability: req.query.availability,
      specialization: req.query.specialization,
      languagePair: req.query.languagePair,
      search: req.query.search,
      page: req.query.page || 1,
      limit: req.query.limit || 50
    };

    const result = await ContractorService.getAll(filters);

    res.json({
      success: true,
      data: result,
      message: 'Contractors retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/contractors - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/contractors/:id - Get contractor by ID
router.get('/:id', async (req, res) => {
  try {
    console.log('GET /api/contractors/:id - Contractor ID:', req.params.id);

    const contractor = await ContractorService.getById(req.params.id);

    res.json({
      success: true,
      data: { contractor },
      message: 'Contractor retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/contractors/:id - Error:', error);

    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/contractors - Create new contractor
router.post('/', async (req, res) => {
  try {
    console.log('POST /api/contractors - Request body:', {
      ...req.body,
      email: req.body.email ? '***@***.***' : undefined
    });

    const contractorData = req.body;

    // Validate required fields
    const requiredFields = ['name', 'email', 'phone', 'languagePairs', 'ratePerWord', 'ratePerPage'];
    const missingFields = requiredFields.filter(field => !contractorData[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    // Validate language pairs
    if (!Array.isArray(contractorData.languagePairs) || contractorData.languagePairs.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one language pair is required'
      });
    }

    const contractor = await ContractorService.create(contractorData);

    res.status(201).json({
      success: true,
      data: { contractor },
      message: 'Contractor created successfully'
    });
  } catch (error) {
    console.error('POST /api/contractors - Error:', error);

    const statusCode = error.message.includes('already exists') ||
                      error.message.includes('Validation error') ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/contractors/:id - Update contractor
router.put('/:id', async (req, res) => {
  try {
    console.log('PUT /api/contractors/:id - Contractor ID:', req.params.id);
    console.log('PUT /api/contractors/:id - Update data:', {
      ...req.body,
      email: req.body.email ? '***@***.***' : undefined
    });

    const contractor = await ContractorService.update(req.params.id, req.body);

    res.json({
      success: true,
      data: { contractor },
      message: 'Contractor updated successfully'
    });
  } catch (error) {
    console.error('PUT /api/contractors/:id - Error:', error);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('already exists') ||
                      error.message.includes('Validation error') ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/contractors/:id - Delete contractor
router.delete('/:id', async (req, res) => {
  try {
    console.log('DELETE /api/contractors/:id - Contractor ID:', req.params.id);

    await ContractorService.delete(req.params.id);

    res.json({
      success: true,
      message: 'Contractor deleted successfully'
    });
  } catch (error) {
    console.error('DELETE /api/contractors/:id - Error:', error);

    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/contractors/:id/tasks - Get contractor tasks
router.get('/:id/tasks', async (req, res) => {
  try {
    console.log('GET /api/contractors/:id/tasks - Contractor ID:', req.params.id);

    const result = await ContractorService.getTasks(req.params.id);

    res.json({
      success: true,
      data: result,
      message: 'Contractor tasks retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/contractors/:id/tasks - Error:', error);

    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;