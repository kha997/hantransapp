const express = require('express');
const router = express.Router();
const ClientService = require('../services/clientService');
const { requireUser } = require('./middleware/auth');

// Apply authentication middleware to all routes
router.use(requireUser);

// GET /api/clients - Get all clients with filtering
router.get('/', async (req, res) => {
  try {
    console.log('GET /api/clients - Query params:', req.query);

    const filters = {
      search: req.query.search,
      tags: req.query.tags ? req.query.tags.split(',') : undefined,
      page: req.query.page || 1,
      limit: req.query.limit || 50
    };

    const result = await ClientService.getAll(filters);

    res.json({
      success: true,
      data: result,
      message: 'Clients retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/clients - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/clients/:id - Get client by ID
router.get('/:id', async (req, res) => {
  try {
    console.log('GET /api/clients/:id - Client ID:', req.params.id);

    const client = await ClientService.getById(req.params.id);

    res.json({
      success: true,
      data: { client },
      message: 'Client retrieved successfully'
    });
  } catch (error) {
    console.error('GET /api/clients/:id - Error:', error);

    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/clients - Create new client
router.post('/', async (req, res) => {
  try {
    console.log('POST /api/clients - Request body:', {
      ...req.body,
      email: req.body.email ? '***@***.***' : undefined
    });

    const clientData = req.body;

    // Validate required fields
    const requiredFields = ['name', 'email'];
    const missingFields = requiredFields.filter(field => !clientData[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    const client = await ClientService.create(clientData);

    res.status(201).json({
      success: true,
      data: { client },
      message: 'Client created successfully'
    });
  } catch (error) {
    console.error('POST /api/clients - Error:', error);

    const statusCode = error.message.includes('already exists') ||
                      error.message.includes('Validation error') ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/clients/find-or-create - Find existing client by email or create new one
router.post('/find-or-create', async (req, res) => {
  try {
    console.log('POST /api/clients/find-or-create - Request body:', {
      ...req.body,
      email: req.body.email ? '***@***.***' : undefined
    });

    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: 'Name and email are required'
      });
    }

    // First try to find existing client by email
    let client;
    try {
      const existingClients = await ClientService.getAll({ search: email });
      const existingClient = existingClients.clients.find(c =>
        c.email.toLowerCase() === email.toLowerCase()
      );

      if (existingClient) {
        client = existingClient;
        console.log('Found existing client:', client._id);
      }
    } catch (error) {
      console.log('No existing client found, will create new one');
    }

    // If no existing client found, create new one
    if (!client) {
      client = await ClientService.create({
        name,
        email,
        phone: 'Not provided',
        company: '',
        address: 'Not provided',
        clientType: 'individual',
        tags: []
      });
      console.log('Created new client:', client._id);
    }

    res.json({
      success: true,
      data: { client },
      message: client ? 'Client found' : 'Client created successfully'
    });
  } catch (error) {
    console.error('POST /api/clients/find-or-create - Error:', error);

    const statusCode = error.message.includes('Validation error') ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/clients/:id - Update client
router.put('/:id', async (req, res) => {
  try {
    console.log('PUT /api/clients/:id - Client ID:', req.params.id);
    console.log('PUT /api/clients/:id - Update data:', {
      ...req.body,
      email: req.body.email ? '***@***.***' : undefined
    });

    const client = await ClientService.update(req.params.id, req.body);

    res.json({
      success: true,
      data: { client },
      message: 'Client updated successfully'
    });
  } catch (error) {
    console.error('PUT /api/clients/:id - Error:', error);

    const statusCode = error.message.includes('not found') ? 404 :
                      error.message.includes('already exists') ||
                      error.message.includes('Validation error') ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/clients/:id - Delete client
router.delete('/:id', async (req, res) => {
  try {
    console.log('DELETE /api/clients/:id - Client ID:', req.params.id);

    await ClientService.delete(req.params.id);

    res.json({
      success: true,
      message: 'Client deleted successfully'
    });
  } catch (error) {
    console.error('DELETE /api/clients/:id - Error:', error);

    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;