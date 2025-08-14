console.log('ClientRoutes: Starting to load clientRoutes.js file...');

const express = require('express');
console.log('ClientRoutes: Express loaded');

const router = express.Router();
console.log('ClientRoutes: Router created');

console.log('ClientRoutes: About to load ClientService...');
const ClientService = require('../services/clientService');
console.log('ClientRoutes: ClientService loaded successfully');

console.log('ClientRoutes: About to load auth middleware...');
const { requireUser } = require('./middleware/auth');
console.log('ClientRoutes: Auth middleware loaded successfully');

console.log('ClientRoutes: Route file loaded');

// Helper to wrap async routes and catch errors
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Get all clients with optional filtering and pagination
const getClients = async (req, res) => {
  console.log('ClientRoutes: GET /api/clients - User:', req.user?.email, 'Query:', req.query);
  
  try {
    const { page = 1, limit = 10, search, clientType, isActive = 'true' } = req.query;
    
    const filters = {};
    if (search) filters.search = search;
    if (clientType) filters.clientType = clientType;
    if (isActive !== 'all') filters.isActive = isActive === 'true';
    
    const options = {
      page: parseInt(page),
      limit: parseInt(limit)
    };
    
    console.log('ClientRoutes: Calling ClientService.getClients with filters:', filters, 'options:', options);
    const result = await ClientService.getClients(filters, options);
    console.log('ClientRoutes: ClientService returned result with', result.clients?.length || 0, 'clients');
    
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('ClientRoutes: Error in getClients:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Search clients by name or email - NEW ENDPOINT
const searchClients = async (req, res) => {
  console.log('ClientRoutes: GET /api/clients/search - User:', req.user?.email, 'Query:', req.query);
  
  try {
    const { q } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.json({ success: true, customers: [] });
    }
    
    console.log('ClientRoutes: Searching for clients with term:', q);
    
    // Use the existing ClientService.getClients with search filter
    const result = await ClientService.getClients({ search: q.trim() }, { page: 1, limit: 20 });
    console.log('ClientRoutes: Search returned', result.clients?.length || 0, 'clients');
    
    // Map clients to customers format expected by frontend
    const customers = result.clients.map(client => ({
      _id: client._id,
      name: client.name,
      email: client.email,
      phone: client.phone,
      address: client.address,
      clientType: client.clientType,
      notes: client.notes,
      isActive: client.isActive,
      createdAt: client.createdAt,
      updatedAt: client.updatedAt
    }));
    
    console.log('ClientRoutes: Returning', customers.length, 'customers');
    res.json({ success: true, customers });
  } catch (error) {
    console.error('ClientRoutes: Error in searchClients:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single client by ID
const getClientById = async (req, res) => {
  console.log('ClientRoutes: GET /api/clients/:id - ID:', req.params.id);
  
  try {
    const client = await ClientService.getClientById(req.params.id);
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }
    console.log('ClientRoutes: Client found:', client.name);
    res.json({ success: true, client });
  } catch (error) {
    console.error('ClientRoutes: Error in getClientById:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create new client
const createClient = async (req, res) => {
  console.log('ClientRoutes: POST /api/clients - Data:', req.body);
  
  try {
    const client = await ClientService.createClient(req.body);
    console.log('ClientRoutes: Client created successfully:', client._id);
    res.status(201).json({ 
      success: true, 
      client,
      customer: client, // Also return as 'customer' for frontend compatibility
      message: 'Client created successfully' 
    });
  } catch (error) {
    console.error('ClientRoutes: Error in createClient:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update client
const updateClient = async (req, res) => {
  console.log('ClientRoutes: PUT /api/clients/:id - ID:', req.params.id, 'Data:', req.body);
  
  try {
    const client = await ClientService.updateClient(req.params.id, req.body);
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }
    console.log('ClientRoutes: Client updated successfully:', client._id);
    res.json({ success: true, client, message: 'Client updated successfully' });
  } catch (error) {
    console.error('ClientRoutes: Error in updateClient:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete client (soft delete)
const deleteClient = async (req, res) => {
  console.log('ClientRoutes: DELETE /api/clients/:id - ID:', req.params.id);
  
  try {
    const success = await ClientService.deleteClient(req.params.id);
    if (!success) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }
    console.log('ClientRoutes: Client deleted successfully:', req.params.id);
    res.json({ success: true, message: 'Client deleted successfully' });
  } catch (error) {
    console.error('ClientRoutes: Error in deleteClient:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Route definitions
console.log('ClientRoutes: Defining routes...');

// Apply authentication middleware to all routes
router.use(requireUser);

// Define routes
router.get('/search', asyncHandler(searchClients)); // NEW ROUTE - must come before /:id
router.get('/', asyncHandler(getClients));
router.get('/:id', asyncHandler(getClientById));
router.post('/', asyncHandler(createClient));
router.put('/:id', asyncHandler(updateClient));
router.delete('/:id', asyncHandler(deleteClient));

console.log('ClientRoutes: All routes defined');

module.exports = router;