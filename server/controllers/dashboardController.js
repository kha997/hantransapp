const User = require('../models/User');
const Order = require('../models/Order');
const Client = require('../models/Client');
const Contractor = require('../models/Contractor');
const Notification = require('../models/Notification');

class DashboardController {
  // Get dashboard data for admin users
  static async getAdminDashboard(req, res) {
    try {
      console.log('DashboardController: Getting admin dashboard data');

      // Get basic counts
      const [totalOrders, totalClients, totalContractors, totalRevenue] = await Promise.all([
        Order.countDocuments({ isActive: true }),
        Client.countDocuments({ isActive: true }),
        Contractor.countDocuments({ isActive: true }),
        Order.aggregate([
          { $match: { isActive: true, status: { $in: ['completed', 'delivered'] } } },
          { $group: { _id: null, total: { $sum: '$pricing.customer.total' } } }
        ])
      ]);

      // Get recent orders
      const recentOrders = await Order.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('assignedContractors', 'name email')
        .lean();

      // Get orders by status
      const ordersByStatus = await Order.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const dashboardData = {
        stats: {
          totalOrders,
          totalClients,
          totalContractors,
          totalRevenue: totalRevenue[0]?.total || 0
        },
        recentOrders,
        ordersByStatus: ordersByStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      };

      console.log('DashboardController: Admin dashboard data prepared');
      res.json({ success: true, data: dashboardData });
    } catch (error) {
      console.error('DashboardController: Error getting admin dashboard:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Get dashboard data for client users
  static async getClientDashboard(req, res) {
    try {
      console.log('DashboardController: Getting client dashboard data for user:', req.user.email);

      const clientEmail = req.user.email;

      // Get client's orders
      const [totalOrders, completedOrders, inProgressOrders, recentOrders] = await Promise.all([
        Order.countDocuments({ clientEmail, isActive: true }),
        Order.countDocuments({ clientEmail, status: { $in: ['completed', 'delivered'] }, isActive: true }),
        Order.countDocuments({ clientEmail, status: 'in_progress', isActive: true }),
        Order.find({ clientEmail, isActive: true })
          .sort({ createdAt: -1 })
          .limit(5)
          .lean()
      ]);

      // Calculate total spent
      const totalSpent = await Order.aggregate([
        { $match: { clientEmail, isActive: true, status: { $in: ['completed', 'delivered'] } } },
        { $group: { _id: null, total: { $sum: '$pricing.customer.total' } } }
      ]);

      const dashboardData = {
        stats: {
          totalOrders,
          completedOrders,
          inProgressOrders,
          totalSpent: totalSpent[0]?.total || 0
        },
        recentOrders
      };

      console.log('DashboardController: Client dashboard data prepared');
      res.json({ success: true, data: dashboardData });
    } catch (error) {
      console.error('DashboardController: Error getting client dashboard:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Get dashboard data for contractor users
  static async getContractorDashboard(req, res) {
    try {
      console.log('DashboardController: Getting contractor dashboard data for user:', req.user.email);

      const contractorEmail = req.user.email;

      // Find contractor record
      const contractor = await Contractor.findOne({ email: contractorEmail, isActive: true });
      if (!contractor) {
        return res.status(404).json({ success: false, error: 'Contractor profile not found' });
      }

      // Get contractor's assigned orders
      const [totalAssignments, completedAssignments, inProgressAssignments, recentAssignments] = await Promise.all([
        Order.countDocuments({ assignedContractors: contractor._id, isActive: true }),
        Order.countDocuments({ assignedContractors: contractor._id, status: { $in: ['completed', 'delivered'] }, isActive: true }),
        Order.countDocuments({ assignedContractors: contractor._id, status: 'in_progress', isActive: true }),
        Order.find({ assignedContractors: contractor._id, isActive: true })
          .sort({ createdAt: -1 })
          .limit(5)
          .lean()
      ]);

      // Calculate total earnings
      const totalEarnings = await Order.aggregate([
        { $match: { assignedContractors: contractor._id, isActive: true, status: { $in: ['completed', 'delivered'] } } },
        { $group: { _id: null, total: { $sum: '$pricing.contractor.total' } } }
      ]);

      // Get pending notifications
      const pendingNotifications = await Notification.countDocuments({
        userId: req.user._id,
        isRead: false,
        requiresConfirmation: true,
        confirmationStatus: 'pending'
      });

      const dashboardData = {
        stats: {
          totalAssignments,
          completedAssignments,
          inProgressAssignments,
          totalEarnings: totalEarnings[0]?.total || 0,
          pendingNotifications
        },
        recentAssignments
      };

      console.log('DashboardController: Contractor dashboard data prepared');
      res.json({ success: true, data: dashboardData });
    } catch (error) {
      console.error('DashboardController: Error getting contractor dashboard:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = DashboardController;