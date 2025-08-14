const Notification = require('../models/Notification');

class NotificationService {
  // Create a new notification
  static async createNotification(userId, type, title, message, additionalData = {}) {
    try {
      console.log(`NotificationService: Creating notification for user ${userId}, type: ${type}, title: ${title}`);

      const notification = new Notification({
        userId,
        type,
        title,
        message,
        ...additionalData
      });

      await notification.save();
      console.log(`NotificationService: Notification created successfully: ${notification._id}`);
      return notification;
    } catch (error) {
      console.error('NotificationService: Error creating notification:', error);
      throw error;
    }
  }

  // Create system notification with predefined templates
  static async createSystemNotification(type, userId, data) {
    try {
      console.log(`NotificationService: Creating system notification type ${type} for user ${userId}`);

      let title = '';
      let message = '';
      let additionalData = {};

      switch (type) {
        case 'order_created':
          title = 'New Order Created';
          message = `New order #${data.orderNumber} has been created by ${data.clientName}`;
          additionalData = { relatedOrderId: data.orderId, priority: 'medium' };
          break;
        case 'assignment_received':
          title = 'New Assignment';
          message = `You have been assigned to order #${data.orderNumber}`;
          additionalData = { relatedOrderId: data.orderId, priority: 'high' };
          break;
        case 'discount_confirmation':
          title = 'Discount Confirmation Required';
          message = `Please confirm discount of ${data.discountPercent}% for order #${data.orderNumber}. Your earning will be ${data.newEarning.toLocaleString('vi-VN')} VND instead of ${data.originalEarning.toLocaleString('vi-VN')} VND.`;
          additionalData = {
            relatedOrderId: data.orderId,
            requiresConfirmation: true,
            confirmationStatus: 'pending',
            actionUrl: data.actionUrl,
            priority: 'high'
          };
          break;
        case 'order_status_changed':
          title = 'Order Status Updated';
          message = `Order #${data.orderNumber} status has been updated to ${data.status}`;
          additionalData = { relatedOrderId: data.orderId, priority: 'medium' };
          break;
        case 'order_failed':
          title = 'Order Failed';
          message = `Order #${data.orderNumber} has been marked as ${data.status} due to: ${data.reason}`;
          additionalData = { relatedOrderId: data.orderId, priority: 'high' };
          break;
        case 'order_reopened':
          title = 'Order Reopened';
          message = `Order #${data.orderNumber} has been reopened from ${data.oldStatus} to ${data.newStatus}`;
          additionalData = { relatedOrderId: data.orderId, priority: 'medium' };
          break;
        case 'quote_sent':
          title = 'Quote Sent';
          message = `Quote has been sent for order #${data.orderNumber}`;
          additionalData = { relatedOrderId: data.orderId, priority: 'medium' };
          break;
        case 'payment_confirmed':
          title = 'Payment Confirmed';
          message = `Payment has been confirmed for order #${data.orderNumber}`;
          additionalData = { relatedOrderId: data.orderId, priority: 'high' };
          break;
        case 'progress_started':
          title = 'Work Started';
          message = `Work has started on order #${data.orderNumber}`;
          additionalData = { relatedOrderId: data.orderId, priority: 'medium' };
          break;
        case 'order_completed':
          title = 'Order Completed';
          message = `Order #${data.orderNumber} has been completed`;
          additionalData = { relatedOrderId: data.orderId, priority: 'high' };
          break;
        case 'order_delivered':
          title = 'Order Delivered';
          message = `Order #${data.orderNumber} has been delivered`;
          additionalData = { relatedOrderId: data.orderId, priority: 'medium' };
          break;
        case 'order_archived':
          title = 'Order Archived';
          message = `Order #${data.orderNumber} has been archived`;
          additionalData = { relatedOrderId: data.orderId, priority: 'low' };
          break;
        default:
          title = 'System Notification';
          message = `System notification: ${type}`;
          additionalData = { priority: 'low' };
      }

      return await this.createNotification(userId, type, title, message, additionalData);
    } catch (error) {
      console.error('NotificationService: Error creating system notification:', error);
      throw error;
    }
  }

  // Get notifications for a user with pagination
  static async getNotifications(userId, options = {}) {
    try {
      console.log(`NotificationService: Fetching notifications for user ${userId}, page ${options.page || 1}, limit ${options.limit || 20}`);

      const { page = 1, limit = 20 } = options;
      const skip = (page - 1) * limit;

      const notifications = await Notification.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await Notification.countDocuments({ userId });
      const totalPages = Math.ceil(total / limit);

      console.log(`NotificationService: Found ${notifications.length} notifications for user ${userId}`);

      return {
        notifications,
        total,
        page,
        totalPages
      };
    } catch (error) {
      console.error('NotificationService: Error fetching notifications:', error);
      throw error;
    }
  }

  // Get unread notification count for a user
  static async getUnreadNotificationCount(userId) {
    try {
      console.log(`NotificationService: Getting unread count for user ${userId}`);

      const count = await Notification.countDocuments({
        userId,
        isRead: false
      });

      console.log(`NotificationService: User ${userId} has ${count} unread notifications`);
      return count;
    } catch (error) {
      console.error('NotificationService: Error getting unread notification count:', error);
      throw error;
    }
  }

  // Mark notification as read
  static async markNotificationAsRead(notificationId, userId) {
    try {
      console.log(`NotificationService: Marking notification ${notificationId} as read for user ${userId}`);

      const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, userId },
        { isRead: true, readAt: new Date() },
        { new: true }
      );

      if (!notification) {
        throw new Error('Notification not found or access denied');
      }

      console.log(`NotificationService: Notification ${notificationId} marked as read`);
      return notification;
    } catch (error) {
      console.error('NotificationService: Error marking notification as read:', error);
      throw error;
    }
  }

  // Delete notification
  static async deleteNotification(notificationId, userId) {
    try {
      console.log(`NotificationService: Deleting notification ${notificationId} for user ${userId}`);

      const result = await Notification.findOneAndDelete({
        _id: notificationId,
        userId
      });

      if (!result) {
        throw new Error('Notification not found or access denied');
      }

      console.log(`NotificationService: Notification ${notificationId} deleted`);
      return true;
    } catch (error) {
      console.error('NotificationService: Error deleting notification:', error);
      throw error;
    }
  }

  // Confirm notification (for contractor discount confirmations, etc.)
  static async confirmNotification(notificationId, userId, confirmed) {
    try {
      console.log(`NotificationService: Confirming notification ${notificationId} for user ${userId}, confirmed: ${confirmed}`);

      const notification = await Notification.findOneAndUpdate(
        {
          _id: notificationId,
          userId,
          requiresConfirmation: true,
          confirmationStatus: 'pending'
        },
        {
          confirmationStatus: confirmed ? 'confirmed' : 'rejected',
          isRead: true,
          readAt: new Date()
        },
        { new: true }
      );

      if (!notification) {
        throw new Error('Notification not found, access denied, or already processed');
      }

      console.log(`NotificationService: Notification ${notificationId} ${confirmed ? 'confirmed' : 'rejected'}`);
      return notification;
    } catch (error) {
      console.error('NotificationService: Error confirming notification:', error);
      throw error;
    }
  }
}

module.exports = NotificationService;