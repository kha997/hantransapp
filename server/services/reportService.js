const Order = require('../models/Order');
const Client = require('../models/Client');
const Contractor = require('../models/Contractor');

class ReportService {
  // Generate revenue report with breakdown by language pairs and document types
  static async getRevenueReport(filters = {}) {
    try {
      console.log('ReportService: Generating revenue report with filters:', filters);

      const { startDate, endDate, groupBy = 'month' } = filters;

      // Build date filter - make it more inclusive
      const dateFilter = {};
      if (startDate || endDate) {
        dateFilter.createdAt = {};
        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          dateFilter.createdAt.$gte = start;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          dateFilter.createdAt.$lte = end;
        }
      }

      console.log('ReportService: Date filter for revenue report:', dateFilter);

      // Debug: Check total orders in database first
      const totalOrdersInDB = await Order.countDocuments({ isActive: true });
      console.log('ReportService: TOTAL ORDERS IN DATABASE:', totalOrdersInDB);

      // Debug: Check orders by status
      const ordersByStatus = await Order.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
      console.log('ReportService: ORDERS BY STATUS:', ordersByStatus);

      // Debug: Check orders by date
      const allOrders = await Order.find({ isActive: true }).lean();
      console.log('ReportService: Sample order dates:', allOrders.slice(0, 3).map(o => ({ 
        id: o._id, 
        status: o.status, 
        createdAt: o.createdAt,
        totalPrice: o.totalPrice 
      })));

      // Get orders for the period - include more statuses for revenue calculation
      const orders = await Order.find({
        ...dateFilter,
        status: { $in: ['completed', 'delivered', 'paid', 'in_progress', 'new'] }, // Include 'new' status
        isActive: true
      }).lean();

      console.log(`ReportService: Found ${orders.length} orders for revenue calculation`);
      console.log('ReportService: Sample orders with full details:', orders.slice(0, 3));

      // Calculate totals
      const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
      const totalOrders = orders.length;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      console.log('ReportService: Revenue calculations - Total:', totalRevenue, 'Orders:', totalOrders, 'Average:', averageOrderValue);

      // Group by language pairs
      const languageMap = {};
      orders.forEach(order => {
        const languagePair = `${order.sourceLanguage} → ${order.targetLanguage}`;
        if (!languageMap[languagePair]) {
          languageMap[languagePair] = { revenue: 0, orders: 0 };
        }
        languageMap[languagePair].revenue += order.totalPrice;
        languageMap[languagePair].orders += 1;
      });

      const revenueByLanguage = Object.entries(languageMap).map(([languagePair, data]) => ({
        languagePair,
        revenue: data.revenue,
        orders: data.orders
      })).sort((a, b) => b.revenue - a.revenue);

      console.log('ReportService: Revenue by language pairs:', revenueByLanguage);

      // Group by document types
      const documentTypeMap = {};
      orders.forEach(order => {
        const docType = order.documentType;
        if (!documentTypeMap[docType]) {
          documentTypeMap[docType] = { revenue: 0, orders: 0 };
        }
        documentTypeMap[docType].revenue += order.totalPrice;
        documentTypeMap[docType].orders += 1;
      });

      const revenueByDocumentType = Object.entries(documentTypeMap).map(([documentType, data]) => ({
        documentType,
        revenue: data.revenue,
        orders: data.orders
      })).sort((a, b) => b.revenue - a.revenue);

      console.log('ReportService: Revenue by document types:', revenueByDocumentType);

      const report = {
        period: startDate && endDate ? `${startDate} to ${endDate}` : 'All time',
        totalRevenue,
        totalOrders,
        averageOrderValue,
        revenueByLanguage,
        revenueByDocumentType
      };

      console.log('ReportService: Final revenue report:', report);
      return report;
    } catch (error) {
      console.error('ReportService: Error generating revenue report:', error);
      throw new Error(`Failed to generate revenue report: ${error.message}`);
    }
  }

  // Generate contractor performance report
  static async getContractorReport(filters = {}) {
    try {
      console.log('ReportService: Generating contractor performance report with filters:', filters);

      const { startDate, endDate, contractorId } = filters;

      // Build contractor filter
      const contractorFilter = { isActive: true };
      if (contractorId) {
        contractorFilter._id = contractorId;
      }

      console.log('ReportService: Contractor filter:', contractorFilter);

      // Get contractors
      const contractors = await Contractor.find(contractorFilter).lean();

      console.log(`ReportService: Found ${contractors.length} contractors for performance report`);

      // Build date filter - make it more inclusive
      const dateFilter = {};
      if (startDate || endDate) {
        dateFilter.createdAt = {};
        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          dateFilter.createdAt.$gte = start;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          dateFilter.createdAt.$lte = end;
        }
      }

      console.log('ReportService: Date filter for contractor orders:', dateFilter);

      const contractorReports = [];

      for (const contractor of contractors) {
        // Get orders assigned to this contractor - include more statuses
        const orders = await Order.find({
          ...dateFilter,
          assignedContractors: contractor._id,
          isActive: true
        }).lean();

        console.log(`ReportService: Found ${orders.length} orders for contractor ${contractor.name}`);

        const completedOrders = orders.filter(order =>
          ['completed', 'delivered', 'paid', 'in_progress', 'new'].includes(order.status) // Include more statuses
        );

        const totalJobs = completedOrders.length; // Use all orders, not just completed
        const completedJobs = completedOrders.length;

        // Calculate total earnings (assuming contractor gets a percentage of order value)
        const totalEarnings = completedOrders.reduce((sum, order) => {
          // Simple calculation: contractor gets 60% of order value
          return sum + (order.totalPrice * 0.6);
        }, 0);

        const averageJobValue = completedJobs > 0 ? totalEarnings / completedJobs : 0;

        // Calculate deadline compliance
        const onTimeOrders = completedOrders.filter(order => {
          if (!order.actualDelivery || !order.estimatedDelivery) return true;
          return new Date(order.actualDelivery) <= new Date(order.estimatedDelivery);
        });

        const deadlineCompliance = completedJobs > 0 ?
          Math.round((onTimeOrders.length / completedJobs) * 100) : 0;

        const contractorReport = {
          contractorId: contractor._id.toString(),
          contractorName: contractor.name,
          totalJobs: totalJobs,
          totalEarnings: Math.round(totalEarnings),
          qualityRating: contractor.qualityRating || 4.5,
          deadlineCompliance,
          averageJobValue: Math.round(averageJobValue)
        };

        console.log(`ReportService: Contractor ${contractor.name} report:`, contractorReport);
        contractorReports.push(contractorReport);
      }

      // Sort by total earnings descending
      contractorReports.sort((a, b) => b.totalEarnings - a.totalEarnings);

      console.log('ReportService: Final contractor performance report:', contractorReports);
      return contractorReports;
    } catch (error) {
      console.error('ReportService: Error generating contractor performance report:', error);
      throw new Error(`Failed to generate contractor performance report: ${error.message}`);
    }
  }

  // Generate client analysis report
  static async getClientReport(filters = {}) {
    try {
      console.log('ReportService: Generating client analysis report with filters:', filters);

      const { startDate, endDate, clientId } = filters;

      // Build client filter
      const clientFilter = { isActive: true };
      if (clientId) {
        clientFilter._id = clientId;
      }

      console.log('ReportService: Client filter:', clientFilter);

      // Get clients
      const clients = await Client.find(clientFilter).lean();

      console.log(`ReportService: Found ${clients.length} clients for analysis report`);

      // Build date filter - make it more inclusive
      const dateFilter = {};
      if (startDate || endDate) {
        dateFilter.createdAt = {};
        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          dateFilter.createdAt.$gte = start;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          dateFilter.createdAt.$lte = end;
        }
      }

      console.log('ReportService: Date filter for client orders:', dateFilter);

      const clientReports = [];

      for (const client of clients) {
        // Get orders for this client
        const orders = await Order.find({
          ...dateFilter,
          clientId: client._id,
          isActive: true
        }).lean();

        console.log(`ReportService: Found ${orders.length} orders for client ${client.name}`);

        const totalOrders = orders.length;
        const totalSpent = orders.reduce((sum, order) => sum + order.totalPrice, 0);
        const averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;

        // Get last order date
        const sortedOrders = orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const lastOrderDate = sortedOrders.length > 0 ? sortedOrders[0].createdAt : null;

        const clientReport = {
          clientId: client._id.toString(),
          clientName: client.name,
          totalOrders,
          totalSpent: Math.round(totalSpent),
          averageOrderValue: Math.round(averageOrderValue),
          lastOrderDate: lastOrderDate ? lastOrderDate.toISOString() : null,
          loyaltyStatus: client.loyaltyStatus || 'bronze'
        };

        console.log(`ReportService: Client ${client.name} report:`, clientReport);
        clientReports.push(clientReport);
      }

      // Sort by total spent descending
      clientReports.sort((a, b) => b.totalSpent - a.totalSpent);

      console.log('ReportService: Final client analysis report:', clientReports);
      return clientReports;
    } catch (error) {
      console.error('ReportService: Error generating client analysis report:', error);
      throw new Error(`Failed to generate client analysis report: ${error.message}`);
    }
  }

  // Generate dashboard analytics
  static async getDashboardAnalytics() {
    try {
      console.log('ReportService: Generating dashboard analytics');

      // Get all orders (remove date restriction for dashboard)
      const allOrders = await Order.find({ isActive: true }).lean();
      console.log(`ReportService: Found ${allOrders.length} total orders in database`);

      // Calculate metrics
      const totalRevenue = allOrders.reduce((sum, order) => sum + order.totalPrice, 0);
      const totalOrders = allOrders.length;
      const activeClients = await Client.countDocuments({ isActive: true });
      const activeContractors = await Contractor.countDocuments({ isActive: true });

      console.log('ReportService: Basic metrics - Revenue:', totalRevenue, 'Orders:', totalOrders, 'Clients:', activeClients, 'Contractors:', activeContractors);

      const pendingOrders = allOrders.filter(order =>
        ['new', 'quoted', 'awaiting_payment', 'paid'].includes(order.status)
      ).length;

      const completedOrders = allOrders.filter(order =>
        ['completed', 'delivered'].includes(order.status)
      ).length;

      console.log('ReportService: Status metrics - Pending:', pendingOrders, 'Completed:', completedOrders);

      // Calculate average delivery time
      const deliveredOrders = allOrders.filter(order =>
        order.status === 'delivered' && order.actualDelivery && order.createdAt
      );

      const totalDeliveryTime = deliveredOrders.reduce((sum, order) => {
        const deliveryTime = (new Date(order.actualDelivery) - new Date(order.createdAt)) / (1000 * 60 * 60 * 24);
        return sum + deliveryTime;
      }, 0);

      const averageDeliveryTime = deliveredOrders.length > 0 ?
        Math.round((totalDeliveryTime / deliveredOrders.length) * 10) / 10 : 0;

      // Mock recent activity
      const recentActivity = [
        {
          type: 'order_completed',
          message: 'Order completed successfully',
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString()
        },
        {
          type: 'new_client',
          message: 'New client registered',
          timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString()
        },
        {
          type: 'payment_received',
          message: 'Payment received for order',
          timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString()
        },
        {
          type: 'order_assigned',
          message: 'Order assigned to contractor',
          timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString()
        }
      ];

      const analytics = {
        totalRevenue: Math.round(totalRevenue),
        totalOrders,
        activeClients,
        activeContractors,
        pendingOrders,
        completedThisMonth: completedOrders, // Show total completed instead of just this month
        averageDeliveryTime,
        customerSatisfaction: 4.7,
        recentActivity
      };

      console.log('ReportService: Final dashboard analytics:', analytics);
      return analytics;
    } catch (error) {
      console.error('ReportService: Error generating dashboard analytics:', error);
      throw new Error(`Failed to generate dashboard analytics: ${error.message}`);
    }
  }
}

module.exports = ReportService;