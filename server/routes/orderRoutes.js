console.log('OrderRoutes: Starting to load orderRoutes.js file...');

const express = require('express');
const router = express.Router();
const OrderService = require('../services/orderService');
const { requireUser } = require('./middleware/auth');
const { requireRole } = require('./middleware/authorization');

// Apply authentication middleware to all routes
router.use(requireUser);

// Helper function to handle async routes
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Get all orders with filtering and pagination
router.get('/', asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: GET /orders - Query params:', req.query);
    console.log('OrderRoutes: User:', req.user.email, 'Role:', req.user.role);

    const result = await OrderService.getOrders(req.query, req.query);
    console.log('OrderRoutes: Returning', result.orders?.length || 0, 'orders');
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('OrderRoutes: Error in GET /orders:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Get single order by ID
router.get('/:id', asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: GET /orders/:id - Order ID:', req.params.id);
    
    const order = await OrderService.getOrderById(req.params.id);
    console.log('OrderRoutes: Order retrieved successfully');
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('OrderRoutes: Error in GET /orders/:id:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Create new order
router.post('/', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: POST /orders - Creating new order');
    console.log('OrderRoutes: Request body keys:', Object.keys(req.body));
    console.log('OrderRoutes: Files:', req.files?.length || 0);

    const newOrder = await OrderService.createOrder(req.body, req.files);
    console.log('OrderRoutes: Order created successfully:', newOrder._id);
    
    res.status(201).json({
      success: true,
      data: newOrder,
      message: 'Đơn hàng đã được tạo thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in POST /orders:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Update order (general update)
router.put('/:id', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: PUT /orders/:id - Updating order:', req.params.id);
    
    const updatedOrder = await OrderService.updateOrder(req.params.id, req.body);
    console.log('OrderRoutes: Order updated successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Đơn hàng đã được cập nhật thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in PUT /orders/:id:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Delete order
router.delete('/:id', requireRole(['admin']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: DELETE /orders/:id - Deleting order:', req.params.id);
    
    await OrderService.deleteOrder(req.params.id);
    console.log('OrderRoutes: Order deleted successfully');
    
    res.json({
      success: true,
      message: 'Đơn hàng đã được xóa thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in DELETE /orders/:id:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Apply discount to order
router.patch('/:id/discount', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: PATCH /orders/:id/discount - Applying discount to order:', req.params.id);
    
    const updatedOrder = await OrderService.applyDiscount(req.params.id, req.body, req.user._id);
    console.log('OrderRoutes: Discount applied successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Chiết khấu đã được áp dụng thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in PATCH /orders/:id/discount:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Mark order as failure
router.put('/:id/mark-failure', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: PUT /orders/:id/mark-failure - Marking order as failure:', req.params.id);
    
    const updatedOrder = await OrderService.markOrderAsFailure(req.params.id, req.body, req.user._id);
    console.log('OrderRoutes: Order marked as failure successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Đơn hàng đã được đánh dấu thất bại'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in PUT /orders/:id/mark-failure:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Reopen order
router.put('/:id/reopen', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: PUT /orders/:id/reopen - Reopening order:', req.params.id);
    
    const updatedOrder = await OrderService.reopenOrder(req.params.id, req.user._id);
    console.log('OrderRoutes: Order reopened successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Đơn hàng đã được khôi phục thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in PUT /orders/:id/reopen:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// === NEW WORKFLOW ENDPOINTS ===

// Send quote (new -> quoted)
router.post('/:id/send-quote', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: POST /orders/:id/send-quote - Sending quote for order:', req.params.id);
    
    const updatedOrder = await OrderService.sendQuote(req.params.id, req.user._id);
    console.log('OrderRoutes: Quote sent successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Báo giá đã được gửi thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in POST /orders/:id/send-quote:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Confirm payment (quoted -> paid)
router.post('/:id/confirm-payment', requireRole(['admin', 'sales_manager', 'accountant']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: POST /orders/:id/confirm-payment - Confirming payment for order:', req.params.id);
    
    const updatedOrder = await OrderService.confirmPayment(req.params.id, req.user._id, req.body);
    console.log('OrderRoutes: Payment confirmed successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Thanh toán đã được xác nhận thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in POST /orders/:id/confirm-payment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Start progress (paid -> in_progress)
router.post('/:id/start-progress', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: POST /orders/:id/start-progress - Starting progress for order:', req.params.id);
    
    const updatedOrder = await OrderService.startProgress(req.params.id, req.user._id, req.body);
    console.log('OrderRoutes: Progress started successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Đã bắt đầu thực hiện đơn hàng'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in POST /orders/:id/start-progress:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Complete order (in_progress -> completed)
router.post('/:id/complete', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: POST /orders/:id/complete - Completing order:', req.params.id);
    
    const updatedOrder = await OrderService.completeOrder(req.params.id, req.user._id);
    console.log('OrderRoutes: Order completed successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Đơn hàng đã được hoàn thành'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in POST /orders/:id/complete:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Deliver order (completed -> delivered)
router.post('/:id/deliver', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: POST /orders/:id/deliver - Delivering order:', req.params.id);
    
    const updatedOrder = await OrderService.deliverOrder(req.params.id, req.user._id);
    console.log('OrderRoutes: Order delivered successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Đơn hàng đã được giao thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in POST /orders/:id/deliver:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Archive order (delivered -> archived)
router.post('/:id/archive', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: POST /orders/:id/archive - Archiving order:', req.params.id);
    
    const updatedOrder = await OrderService.archiveOrder(req.params.id, req.user._id);
    console.log('OrderRoutes: Order archived successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Đơn hàng đã được lưu trữ thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in POST /orders/:id/archive:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Assign contractor to order
router.put('/:id/assign', requireRole(['admin', 'sales_manager']), asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: PUT /orders/:id/assign - Assigning contractor to order:', req.params.id);
    
    const { contractorId, agreedRate } = req.body;
    const updatedOrder = await OrderService.assignContractor(req.params.id, contractorId, agreedRate);
    console.log('OrderRoutes: Contractor assigned successfully');
    
    res.json({
      success: true,
      data: updatedOrder,
      message: 'Cộng tác viên đã được gán thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in PUT /orders/:id/assign:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Calculate pricing for order preview
router.post('/calculate-pricing', asyncHandler(async (req, res) => {
  try {
    console.log('OrderRoutes: POST /orders/calculate-pricing - Calculating pricing preview');
    
    const pricing = await OrderService.calculatePricing(req.body);
    console.log('OrderRoutes: Pricing calculated successfully');
    
    res.json({
      success: true,
      data: pricing,
      message: 'Tính toán giá thành công'
    });
  } catch (error) {
    console.error('OrderRoutes: Error in POST /orders/calculate-pricing:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

module.exports = router;