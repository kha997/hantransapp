const express = require('express');
const router = express.Router();
const OrderService = require('../services/orderService');
const { requireUser } = require('./middleware/auth');

// Apply authentication middleware to all routes
router.use(requireUser);

// GET /api/orders - Get orders with proper filtering based on user role
router.get('/', async (req, res) => {
  try {
    console.log('GET /api/orders - User requesting orders:', req.user.email, 'Role:', req.user.role);
    
    const { page = 1, limit = 10, status, search } = req.query;
    const filters = {};
    
    // Apply role-based filtering
    if (req.user.role === 'client') {
      // Clients can only see their own orders
      console.log('Filtering orders for client:', req.user.email);
      filters.clientEmail = req.user.email;
    } else if (req.user.role === 'translator') {
      // Translators can only see orders assigned to them
      console.log('Filtering orders for translator:', req.user._id);
      filters.assignedContractors = req.user._id;
    }
    // Admin, accountant, and sales_manager can see all orders (no additional filtering)
    
    if (status) {
      filters.status = status;
    }
    
    console.log('Applied filters:', filters);
    
    const result = await OrderService.getOrders(filters, {
      page: parseInt(page),
      limit: parseInt(limit),
      search
    });
    
    console.log(`Found ${result.orders.length} orders for user ${req.user.email}`);
    
    res.json({
      success: true,
      orders: result.orders,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages
    });
  } catch (error) {
    console.error('GET /api/orders - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/orders/:id - Get single order with permission check
router.get('/:id', async (req, res) => {
  try {
    console.log('GET /api/orders/:id - User requesting order:', req.user.email, 'Order ID:', req.params.id);
    
    const order = await OrderService.getOrderById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }
    
    // Check permissions
    if (req.user.role === 'client' && order.clientEmail !== req.user.email) {
      console.log('Access denied: Client trying to access order of another client');
      return res.status(403).json({
        success: false,
        error: 'Access denied: You can only view your own orders'
      });
    }
    
    if (req.user.role === 'translator' && !order.assignedContractors.includes(req.user._id.toString())) {
      console.log('Access denied: Translator trying to access unassigned order');
      return res.status(403).json({
        success: false,
        error: 'Access denied: You can only view orders assigned to you'
      });
    }
    
    console.log('Order access granted for user:', req.user.email);
    
    res.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('GET /api/orders/:id - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/orders - Create new order
router.post('/', async (req, res) => {
  try {
    console.log('POST /api/orders - Creating order for user:', req.user.email);
    
    const orderData = req.body;
    
    // If user is a client, ensure they can only create orders for themselves
    if (req.user.role === 'client') {
      orderData.clientEmail = req.user.email;
      console.log('Forcing client email to match authenticated user:', req.user.email);
    }
    
    const order = await OrderService.createOrder(orderData);
    
    console.log('Order created successfully:', order._id);
    
    res.status(201).json({
      success: true,
      order,
      message: 'Order created successfully'
    });
  } catch (error) {
    console.error('POST /api/orders - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/orders/:id/status - Update order status
router.put('/:id/status', async (req, res) => {
  try {
    console.log('PUT /api/orders/:id/status - User updating order:', req.user.email, 'Order ID:', req.params.id);
    
    const { status } = req.body;
    
    // First check if order exists and user has permission
    const existingOrder = await OrderService.getOrderById(req.params.id);
    
    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }
    
    // Check permissions
    if (req.user.role === 'client' && existingOrder.clientEmail !== req.user.email) {
      console.log('Access denied: Client trying to update order of another client');
      return res.status(403).json({
        success: false,
        error: 'Access denied: You can only update your own orders'
      });
    }
    
    if (req.user.role === 'translator' && !existingOrder.assignedContractors.includes(req.user._id.toString())) {
      console.log('Access denied: Translator trying to update unassigned order');
      return res.status(403).json({
        success: false,
        error: 'Access denied: You can only update orders assigned to you'
      });
    }
    
    const order = await OrderService.updateOrderStatus(req.params.id, status);
    
    console.log('Order status updated successfully:', order._id, 'New status:', status);
    
    res.json({
      success: true,
      order,
      message: 'Order status updated successfully'
    });
  } catch (error) {
    console.error('PUT /api/orders/:id/status - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/orders/:id - Delete order
router.delete('/:id', async (req, res) => {
  try {
    console.log('DELETE /api/orders/:id - User deleting order:', req.user.email, 'Order ID:', req.params.id);
    
    // First check if order exists and user has permission
    const existingOrder = await OrderService.getOrderById(req.params.id);
    
    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }
    
    // Only admin and sales_manager can delete orders
    if (!['admin', 'sales_manager'].includes(req.user.role)) {
      console.log('Access denied: User does not have permission to delete orders');
      return res.status(403).json({
        success: false,
        error: 'Access denied: You do not have permission to delete orders'
      });
    }
    
    await OrderService.deleteOrder(req.params.id);
    
    console.log('Order deleted successfully:', req.params.id);
    
    res.json({
      success: true,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    console.error('DELETE /api/orders/:id - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/orders/:id/assign - Assign contractor to order
router.put('/:id/assign', async (req, res) => {
  try {
    console.log('PUT /api/orders/:id/assign - User assigning contractor:', req.user.email, 'Order ID:', req.params.id);
    
    const { contractorId } = req.body;
    
    // Only admin and sales_manager can assign contractors
    if (!['admin', 'sales_manager'].includes(req.user.role)) {
      console.log('Access denied: User does not have permission to assign contractors');
      return res.status(403).json({
        success: false,
        error: 'Access denied: You do not have permission to assign contractors'
      });
    }
    
    const order = await OrderService.assignContractor(req.params.id, contractorId);
    
    console.log('Contractor assigned successfully to order:', order._id);
    
    res.json({
      success: true,
      order,
      message: 'Contractor assigned successfully'
    });
  } catch (error) {
    console.error('PUT /api/orders/:id/assign - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;