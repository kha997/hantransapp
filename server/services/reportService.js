const Order = require('../models/Order');
const Client = require('../models/Client');
const Contractor = require('../models/Contractor');

class ReportService {
  /**
   * Tạo báo cáo doanh thu.
   */
  static async getRevenueReport(filters = {}) {
    try {
      const { startDate, endDate } = filters;
      const dateFilter = {};
      if (startDate || endDate) {
        dateFilter.createdAt = {};
        if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
        if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
      }

      const orders = await Order.find({
        ...dateFilter,
        status: { $in: ['completed', 'delivered', 'paid'] }, // Chỉ tính doanh thu trên các đơn đã hoàn thành/thanh toán
        isActive: true
      }).lean();

      // SỬA LỖI: Sử dụng cấu trúc pricing mới
      const totalRevenue = orders.reduce((sum, order) => sum + (order.pricing?.customer?.total || 0), 0);
      const totalOrders = orders.length;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Phân tích theo cặp ngôn ngữ và loại tài liệu
      const revenueByLanguage = this._groupRevenueBy(orders, 'languagePair');
      const revenueByDocumentType = this._groupRevenueBy(orders, 'documentType');

      return {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        revenueByLanguage,
        revenueByDocumentType
      };
    } catch (error) {
      console.error('ReportService Error in getRevenueReport:', error);
      throw new Error('Không thể tạo báo cáo doanh thu.');
    }
  }

  /**
   * Tạo báo cáo hiệu suất của cộng tác viên.
   */
  static async getContractorReport(filters = {}) {
    try {
        const { startDate, endDate, contractorId } = filters;
        const contractorFilter = { isActive: true };
        if (contractorId) contractorFilter._id = contractorId;

        const contractors = await Contractor.find(contractorFilter).lean();
        const contractorReports = [];

        for (const contractor of contractors) {
            const orders = await Order.find({
                'assignedContractors.contractor': contractor._id,
                status: { $in: ['completed', 'delivered'] },
                isActive: true
            }).lean();

            // SỬA LỖI: Tính tổng thu nhập thực tế của CTV từ đơn hàng
            const totalEarnings = orders.reduce((sum, order) => {
                // Tìm đúng phần chi phí của CTV này trong đơn hàng
                const assignment = order.assignedContractors.find(a => a.contractor.toString() === contractor._id.toString());
                if (assignment) {
                    // Giả sử chi phí CTV được tính trên đơn giá đã chốt
                    const contractorSubtotal = (assignment.agreedRate || 0) * (order.quantity || 0);
                    return sum + contractorSubtotal;
                }
                return sum;
            }, 0);
            
            const totalJobs = orders.length;

            contractorReports.push({
                contractorId: contractor._id,
                contractorName: contractor.name,
                totalJobs,
                totalEarnings,
                qualityRating: contractor.qualityRating || 0,
            });
        }
        return contractorReports.sort((a, b) => b.totalEarnings - a.totalEarnings);
    } catch (error) {
        console.error('ReportService Error in getContractorReport:', error);
        throw new Error('Không thể tạo báo cáo cộng tác viên.');
    }
  }

  /**
   * Tạo báo cáo phân tích khách hàng.
   */
  static async getClientReport(filters = {}) {
    try {
        const clients = await Client.find({ isActive: true }).lean();
        const clientReports = [];

        for (const client of clients) {
            const orders = await Order.find({ clientId: client._id, isActive: true }).lean();
            
            const totalOrders = orders.length;
            // SỬA LỖI: Sử dụng cấu trúc pricing mới
            const totalSpent = orders.reduce((sum, order) => sum + (order.pricing?.customer?.total || 0), 0);
            
            clientReports.push({
                clientId: client._id,
                clientName: client.name,
                totalOrders,
                totalSpent,
                loyaltyStatus: client.loyaltyStatus,
            });
        }
        return clientReports.sort((a, b) => b.totalSpent - a.totalSpent);
    } catch (error) {
        console.error('ReportService Error in getClientReport:', error);
        throw new Error('Không thể tạo báo cáo khách hàng.');
    }
  }

  /**
   * Lấy dữ liệu tổng quan cho Dashboard.
   */
  static async getDashboardAnalytics() {
    try {
      const allOrders = await Order.find({ isActive: true }).lean();
      const activeClients = await Client.countDocuments({ isActive: true });
      const activeContractors = await Contractor.countDocuments({ isActive: true });

      // SỬA LỖI: Sử dụng cấu trúc pricing mới
      const totalRevenue = allOrders.reduce((sum, order) => sum + (order.pricing?.customer?.total || 0), 0);
      const totalOrders = allOrders.length;
      const pendingOrders = allOrders.filter(o => ['new', 'quoted', 'awaiting_payment', 'in_progress'].includes(o.status)).length;
      
      return {
        totalRevenue,
        totalOrders,
        activeClients,
        activeContractors,
        pendingOrders,
      };
    } catch (error) {
      console.error('ReportService Error in getDashboardAnalytics:', error);
      throw new Error('Không thể tải dữ liệu dashboard.');
    }
  }

  // --- Private Helper Methods ---

  /**
   * Hàm helper để nhóm doanh thu theo một tiêu chí nhất định.
   * @private
   */
  static _groupRevenueBy(orders, key) {
    const map = {};
    orders.forEach(order => {
      let groupKey;
      if (key === 'languagePair') {
        groupKey = `${order.sourceLanguage} → ${order.targetLanguage}`;
      } else {
        groupKey = order[key];
      }

      if (!map[groupKey]) {
        map[groupKey] = { revenue: 0, orders: 0 };
      }
      // SỬA LỖI: Sử dụng cấu trúc pricing mới
      map[groupKey].revenue += order.pricing?.customer?.total || 0;
      map[groupKey].orders += 1;
    });

    return Object.entries(map).map(([group, data]) => ({
      [key]: group,
      ...data
    })).sort((a, b) => b.revenue - a.revenue);
  }
}

module.exports = ReportService;
