const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const User = require('../models/User');
const Order = require('../models/Order');

// Middleware to ensure only sales managers can access these routes
router.use(authenticateToken);
router.use(requireRole(['sales_manager', 'admin']));

// Get all clients
router.get('/clients', async (req, res) => {
  try {
    console.log('Sales Manager fetching clients list');
    const clients = await User.find({ role: 'client' })
      .select('-password')
      .sort({ createdAt: -1 });
    
    console.log(`Found ${clients.length} clients`);
    res.json(clients);
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

// Get client details by ID
router.get('/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Sales Manager fetching client details for ID: ${id}`);
    
    const client = await User.findById(id).select('-password');
    if (!client || client.role !== 'client') {
      console.log(`Client not found with ID: ${id}`);
      return res.status(404).json({ error: 'Client not found' });
    }
    
    console.log(`Client details fetched for: ${client.email}`);
    res.json(client);
  } catch (error) {
    console.error('Error fetching client details:', error);
    res.status(500).json({ error: 'Failed to fetch client details' });
  }
});

// Get all orders
router.get('/orders', async (req, res) => {
  try {
    console.log('Sales Manager fetching orders list');
    const orders = await Order.find()
      .populate('clientId', 'name email')
      .populate('contractorId', 'name email')
      .sort({ createdAt: -1 });
    
    console.log(`Found ${orders.length} orders`);
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get order details by ID
router.get('/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Sales Manager fetching order details for ID: ${id}`);
    
    const order = await Order.findById(id)
      .populate('clientId', 'name email')
      .populate('contractorId', 'name email');
    
    if (!order) {
      console.log(`Order not found with ID: ${id}`);
      return res.status(404).json({ error: 'Order not found' });
    }
    
    console.log(`Order details fetched for order: ${order._id}`);
    res.json(order);
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
});

// Update order status
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    console.log(`Sales Manager updating order ${id} status to: ${status}`);
    
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }
    
    const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }
    
    const order = await Order.findByIdAndUpdate(
      id,
      { status, updatedAt: new Date() },
      { new: true }
    ).populate('clientId', 'name email')
     .populate('contractorId', 'name email');
    
    if (!order) {
      console.log(`Order not found with ID: ${id}`);
      return res.status(404).json({ error: 'Order not found' });
    }
    
    console.log(`Order ${id} status updated to: ${status}`);
    res.json(order);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Get sales reports
router.get('/reports/sales', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    console.log('Sales Manager fetching sales reports');
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
      console.log(`Filtering orders from ${startDate} to ${endDate}`);
    }
    
    const orders = await Order.find(dateFilter)
      .populate('clientId', 'name email')
      .populate('contractorId', 'name email');
    
    // Calculate summary statistics
    const totalOrders = orders.length;
    const completedOrders = orders.filter(order => order.status === 'completed').length;
    const totalRevenue = orders
      .filter(order => order.status === 'completed')
      .reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    
    const report = {
      totalOrders,
      completedOrders,
      totalRevenue,
      orders
    };
    
    console.log(`Sales report generated: ${totalOrders} total orders, ${completedOrders} completed, $${totalRevenue} revenue`);
    res.json(report);
  } catch (error) {
    console.error('Error generating sales report:', error);
    res.status(500).json({ error: 'Failed to generate sales report' });
  }
});

// Assign contractor to order
router.put('/orders/:id/assign-contractor', async (req, res) => {
  try {
    const { id } = req.params;
    const { contractorId } = req.body;
    
    console.log(`Sales Manager assigning contractor ${contractorId} to order ${id}`);
    
    if (!contractorId) {
      return res.status(400).json({ error: 'Contractor ID is required' });
    }
    
    // Verify contractor exists and has correct role
    const contractor = await User.findById(contractorId);
    if (!contractor || contractor.role !== 'contractor') {
      console.log(`Invalid contractor ID: ${contractorId}`);
      return res.status(400).json({ error: 'Invalid contractor' });
    }
    
    const order = await Order.findByIdAndUpdate(
      id,
      { 
        contractorId,
        status: 'in_progress',
        updatedAt: new Date()
      },
      { new: true }
    ).populate('clientId', 'name email')
     .populate('contractorId', 'name email');
    
    if (!order) {
      console.log(`Order not found with ID: ${id}`);
      return res.status(404).json({ error: 'Order not found' });
    }
    
    console.log(`Contractor ${contractor.name} assigned to order ${id}`);
    res.json(order);
  } catch (error) {
    console.error('Error assigning contractor to order:', error);
    res.status(500).json({ error: 'Failed to assign contractor' });
  }
});

// Get all contractors
router.get('/contractors', async (req, res) => {
  try {
    console.log('Sales Manager fetching contractors list');
    const contractors = await User.find({ role: 'contractor' })
      .select('-password')
      .sort({ createdAt: -1 });
    
    console.log(`Found ${contractors.length} contractors`);
    res.json(contractors);
  } catch (error) {
    console.error('Error fetching contractors:', error);
    res.status(500).json({ error: 'Failed to fetch contractors' });
  }
});

module.exports = router;