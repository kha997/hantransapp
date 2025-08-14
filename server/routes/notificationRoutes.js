const express = require('express');
const router = express.Router();
const NotificationService = require('../services/notificationService');
const { requireUser } = require('./middleware/auth');

console.log('NotificationRoutes: Loading notification routes...');

// Apply authentication middleware to all notification routes
router.use(requireUser);

// Helper function to wrap async route handlers
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Get all notifications for the current user
const getNotifications = async (req, res) => {
  console.log('NotificationRoutes: GET /api/notifications - User:', req.user.email);
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await NotificationService.getNotifications(req.user._id, { page: parseInt(page), limit: parseInt(limit) });
    console.log('NotificationRoutes: Successfully fetched notifications for user:', req.user.email);
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('NotificationRoutes: Error fetching notifications:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get unread notification count
const getUnreadCount = async (req, res) => {
  console.log('NotificationRoutes: GET /api/notifications/unread-count - User:', req.user.email);
  try {
    const count = await NotificationService.getUnreadNotificationCount(req.user._id);
    console.log('NotificationRoutes: Successfully fetched unread count for user:', req.user.email, 'Count:', count);
    res.json({ success: true, unreadCount: count });
  } catch (error) {
    console.error('NotificationRoutes: Error fetching unread count:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  console.log('NotificationRoutes: PATCH /api/notifications/:id/read - Notification ID:', req.params.id, 'User:', req.user.email);
  try {
    const { id } = req.params;
    const result = await NotificationService.markNotificationAsRead(id, req.user._id);
    console.log('NotificationRoutes: Successfully marked notification as read:', id);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('NotificationRoutes: Error marking notification as read:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete notification
const deleteNotification = async (req, res) => {
  console.log('NotificationRoutes: DELETE /api/notifications/:id - Notification ID:', req.params.id, 'User:', req.user.email);
  try {
    const { id } = req.params;
    await NotificationService.deleteNotification(id, req.user._id);
    console.log('NotificationRoutes: Successfully deleted notification:', id);
    res.json({ success: true, message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('NotificationRoutes: Error deleting notification:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Confirm notification (for contractor discount confirmations, etc.)
const confirmNotification = async (req, res) => {
  console.log('NotificationRoutes: PATCH /api/notifications/:id/confirm - Notification ID:', req.params.id, 'User:', req.user.email);
  try {
    const { id } = req.params;
    const { confirmed } = req.body;
    const result = await NotificationService.confirmNotification(id, req.user._id, confirmed);
    console.log('NotificationRoutes: Successfully confirmed notification:', id, 'Confirmed:', confirmed);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('NotificationRoutes: Error confirming notification:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Route definitions
console.log('NotificationRoutes: Defining routes...');

router.get('/', asyncHandler(getNotifications));
router.get('/unread-count', asyncHandler(getUnreadCount));
router.patch('/:id/read', asyncHandler(markAsRead));
router.delete('/:id', asyncHandler(deleteNotification));
router.patch('/:id/confirm', asyncHandler(confirmNotification));

console.log('NotificationRoutes: All notification routes defined successfully');

module.exports = router;