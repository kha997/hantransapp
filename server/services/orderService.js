```
const Order = require('../models/Order');
const Client = require('../models/Client');
const Contractor = require('../models/Contractor');
const User = require('../models/User');
const NotificationService = require('./notificationService');
const DocumentService = require('./documentService');

class OrderService {
  static async getOrders(filters = {}, options = {}) {
    try {
      console.log('OrderService: ===== GET ORDERS METHOD CALLED =====');
      console.log('OrderService: Input filters:', JSON.stringify(filters, null, 2));
      console.log('OrderService: Input options:', JSON.stringify(options, null, 2));

      const { page = 1, limit = 10, search, includeInactive = false } = options;
      const skip = (page - 1) * limit;

      console.log('OrderService: Extracted parameters:');
      console.log('OrderService: - page:', page);
      console.log('OrderService: - limit:', limit);
      console.log('OrderService: - skip:', skip);
      console.log('OrderService: - search:', search);
      console.log('OrderService: - includeInactive:', includeInactive);

      let query = { isActive: true };
      console.log('OrderService: Initial query:', JSON.stringify(query, null, 2));

      // DEBUGGING: Let's see what orders exist in the database
      console.log('OrderService: ===== DATABASE INSPECTION =====');
      const totalOrdersInDB = await Order.countDocuments({});
      console.log('OrderService: TOTAL ORDERS IN DATABASE (all):', totalOrdersInDB);

      const totalActiveOrdersInDB = await Order.countDocuments({ isActive: true });
      console.log('OrderService: TOTAL ACTIVE ORDERS IN DATABASE:', totalActiveOrdersInDB);

      const totalInactiveOrdersInDB = await Order.countDocuments({ isActive: false });
      console.log('OrderService: TOTAL INACTIVE ORDERS IN DATABASE:', totalInactiveOrdersInDB);

      // Check orders by status
      const ordersByStatus = await Order.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]);
      console.log('OrderService: ORDERS BY STATUS (active only):', ordersByStatus);

      // Check all orders by status (including inactive)
      const allOrdersByStatus = await Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]);
      console.log('OrderService: ALL ORDERS BY STATUS (including inactive):', allOrdersByStatus);

      // Sample some orders to see their structure
      const sampleOrders = await Order.find({ isActive: true }).limit(3).lean();
      console.log('OrderService: SAMPLE ORDERS (first 3):');
      sampleOrders.forEach((order, index) => {
        console.log(`OrderService: Sample Order ${index + 1}:`, {
          _id: order._id,
          clientName: order.clientName,
          status: order.status,
          isActive: order.isActive,
          createdAt: order.createdAt
        });
      });

      // Apply filters
      console.log('OrderService: ===== APPLYING FILTERS =====');

      // Handle includeInactive logic
      if (!includeInactive && !filters.status) {
        query.status = { $nin: ['lost', 'cancelled'] };
        console.log('OrderService: Applied includeInactive filter - excluding lost/cancelled');
        console.log('OrderService: Query after includeInactive filter:', JSON.stringify(query, null, 2));
      } else {
        console.log('OrderService: NOT applying includeInactive filter');
        console.log('OrderService: - includeInactive:', includeInactive);
        console.log('OrderService: - filters.status:', filters.status);
      }

      // Apply other filters
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '' && key !== 'page' && key !== 'limit' && key !== 'search' && key !== 'includeInactive') {
          query[key] = filters[key];
          console.log('OrderService: Applied filter', key, ':', filters[key]);
        }
      });

      // Apply search filter
      if (search) {
        const searchRegex = { $regex: search, $options: 'i' };
        query.$or = [
          { clientName: searchRegex },
          { clientEmail: searchRegex },
          { documentType: searchRegex },
        ];
        console.log('OrderService: Applied search filter:', search);
      }

      console.log('OrderService: FINAL QUERY:', JSON.stringify(query, null, 2));

      // Test the query step by step
      console.log('OrderService: ===== TESTING QUERY =====');
      const queryTestCount = await Order.countDocuments(query);
      console.log('OrderService: Count with final query:', queryTestCount);

      if (queryTestCount === 0) {
        console.log('OrderService: ZERO RESULTS - Testing simplified queries...');

        // Test with just isActive
        const activeOnlyCount = await Order.countDocuments({ isActive: true });
        console.log('OrderService: Count with just { isActive: true }:', activeOnlyCount);

        // Test with no filters at all
        const noFilterCount = await Order.countDocuments({});
        console.log('OrderService: Count with no filters:', noFilterCount);

        // Test each part of the query separately
        if (query.status) {
          const statusFilterCount = await Order.countDocuments({
            isActive: true,
            status: query.status
          });
          console.log('OrderService: Count with status filter only:', statusFilterCount);
          console.log('OrderService: Status filter value:', query.status);
        }

        if (query.$or) {
          const searchFilterCount = await Order.countDocuments({
            isActive: true,
            $or: query.$or
          });
          console.log('OrderService: Count with search filter only:', searchFilterCount);
        }
      }

      // Execute the main query
      console.log('OrderService: ===== EXECUTING MAIN QUERY =====');
      console.log('OrderService: About to execute Order.find() with:');
      console.log('OrderService: - query:', JSON.stringify(query, null, 2));
      console.log('OrderService: - skip:', skip);
      console.log('OrderService: - limit:', limit);

      const orders = await Order.find(query)
        .populate('assignedContractors.contractor', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      console.log('OrderService: QUERY EXECUTION COMPLETED');
      console.log('OrderService: Raw orders returned from DB:', orders.length);

      if (orders.length > 0) {
        console.log('OrderService: First order sample:', {
          _id: orders[0]._id,
          clientName: orders[0].clientName,
          status: orders[0].status,
          isActive: orders[0].isActive
        });
      } else {
        console.log('OrderService: NO ORDERS RETURNED FROM QUERY');
      }

      // Process orders
      console.log('OrderService: ===== PROCESSING ORDERS =====');
      const ordersWithOrderNumber = orders.map(order => ({
        ...order,
        orderNumber: order._id.toString().slice(-6).toUpperCase()
      }));
      console.log('OrderService: Orders processed, count:', ordersWithOrderNumber.length);

      // Get total count
      console.log('OrderService: ===== GETTING TOTAL COUNT =====');
      const total = await Order.countDocuments(query);
      console.log('OrderService: Total count with same query:', total);

      const result = {
        orders: ordersWithOrderNumber,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      };

      console.log('OrderService: ===== FINAL RESULT =====');
      console.log('OrderService: Result summary:');
      console.log('OrderService: - orders.length:', result.orders.length);
      console.log('OrderService: - total:', result.total);
      console.log('OrderService: - page:', result.page);
      console.log('OrderService: - totalPages:', result.totalPages);

      return result;
    } catch (error) {
      console.error('OrderService: ===== ERROR IN GET ORDERS =====');
      console.error('OrderService: Error type:', typeof error);
      console.error('OrderService: Error message:', error.message);
      console.error('OrderService: Error stack:', error.stack);
      throw new Error('Không thể tải danh sách đơn hàng.');
    }
  }

  static async getOrderById(id) {
    try {
      const order = await Order.findOne({ _id: id, isActive: true })
        .populate('assignedContractors.contractor', 'name email')
        .populate('discountAppliedBy', 'email')
        .lean();

      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }
      return order;
    } catch (error) {
      console.error('OrderService Error in getOrderById for ID', id, ':', error);
      throw new Error('Không thể tải chi tiết đơn hàng.');
    }
  }

  static async createOrder(orderData, files = []) {
    console.log('OrderService: createOrder called with files:', files.length);

    const requiredFields = ['clientName', 'clientEmail', 'sourceLanguage', 'targetLanguage', 'documentType', 'unitType', 'quantity', 'baseRate', 'estimatedDelivery'];
    for (const field of requiredFields) {
        if (!orderData[field]) {
            throw new Error('Tạo đơn hàng thất bại: Thiếu thông tin bắt buộc ' + field);
        }
    }

    try {
      const client = await this._findOrCreateClient(orderData);

      const newOrder = new Order({
        ...orderData,
        clientId: client._id,
        status: 'new',
        assignedContractors: []
      });

      const savedOrder = await newOrder.save();
      console.log('OrderService: Order saved successfully:', savedOrder._id);

      if (files && files.length > 0) {
        console.log('OrderService: Processing', files.length, 'uploaded files');

        for (const file of files) {
          try {
            const documentData = {
              orderId: savedOrder._id,
              clientId: client._id,
              documentType: 'source',
              uploadedBy: savedOrder._id,
              tags: ['order-creation', 'source-document']
            };

            console.log('OrderService: Creating document for file:', file.originalname);
            await DocumentService.createDocument(documentData, file);
            console.log('OrderService: Document created successfully for file:', file.originalname);
          } catch (fileError) {
            console.error('OrderService: Error processing file:', file.originalname, fileError);
          }
        }
      }

      this._notifyAdminsOfNewOrder(savedOrder);

      return savedOrder;
    } catch (error) {
      console.error('OrderService Error in createOrder:', error);
      if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(err => err.message).join(', ');
        throw new Error('Tạo đơn hàng thất bại: ' + messages);
      }
      throw error;
    }
  }

  static async updateOrder(orderId, updateData) {
    try {
      console.log('OrderService: Updating order', orderId, 'with data:', Object.keys(updateData));

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      Object.keys(updateData).forEach(key => {
        if (updateData[key] !== undefined) {
          order[key] = updateData[key];
        }
      });

      const updatedOrder = await order.save();
      console.log('OrderService: Order', orderId, 'updated successfully');

      return await updatedOrder.populate('assignedContractors.contractor', 'name email');
    } catch (error) {
      console.error('OrderService Error in updateOrder for order', orderId, ':', error);
      throw new Error('Cập nhật đơn hàng thất bại.');
    }
  }

  static async sendQuote(orderId, userId) {
    try {
      console.log('OrderService: Sending quote for order', orderId);

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      if (order.status !== 'new') {
        throw new Error('Không thể gửi báo giá cho đơn hàng có trạng thái ' + order.status + '. Chỉ có thể gửi báo giá cho đơn hàng mới.');
      }

      const oldStatus = order.status;
      order.status = 'quoted';

      const updatedOrder = await order.save();

      await this._notifyStatusChange(updatedOrder, oldStatus, 'quoted');

      console.log('OrderService: Quote sent successfully for order', orderId);
      return await updatedOrder.populate('assignedContractors.contractor', 'name email');
    } catch (error) {
      console.error('OrderService Error in sendQuote for order', orderId, ':', error);
      throw new Error('Gửi báo giá thất bại.');
    }
  }

  static async confirmPayment(orderId, userId, paymentData = {}) {
    try {
      console.log('OrderService: Confirming payment for order', orderId);

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      if (!['quoted', 'awaiting_payment'].includes(order.status)) {
        throw new Error('Không thể xác nhận thanh toán cho đơn hàng có trạng thái ' + order.status);
      }

      const oldStatus = order.status;
      order.status = 'paid';

      if (paymentData.paymentMethod) {
        order.paymentMethod = paymentData.paymentMethod;
      }
      if (paymentData.paymentDate) {
        order.paymentDate = new Date(paymentData.paymentDate);
      }
      if (paymentData.paymentAmount) {
        order.paymentAmount = paymentData.paymentAmount;
      }

      const updatedOrder = await order.save();

      await this._notifyStatusChange(updatedOrder, oldStatus, 'paid');

      console.log('OrderService: Payment confirmed successfully for order', orderId);
      return await updatedOrder.populate('assignedContractors.contractor', 'name email');
    } catch (error) {
      console.error('OrderService Error in confirmPayment for order', orderId, ':', error);
      throw new Error('Xác nhận thanh toán thất bại.');
    }
  }

  static async startProgress(orderId, userId, progressData = {}) {
    try {
      console.log('OrderService: Starting progress for order', orderId);

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      if (order.status !== 'paid') {
        throw new Error('Không thể bắt đầu thực hiện đơn hàng có trạng thái ' + order.status);
      }

      const oldStatus = order.status;
      order.status = 'in_progress';

      if (progressData.startDate) {
        order.startDate = new Date(progressData.startDate);
      } else {
        order.startDate = new Date();
      }

      if (progressData.assignedContractors && progressData.assignedContractors.length > 0) {
        order.assignedContractors = progressData.assignedContractors;
      }

      const updatedOrder = await order.save();

      await this._notifyStatusChange(updatedOrder, oldStatus, 'in_progress');

      console.log('OrderService: Progress started successfully for order', orderId);
      return await updatedOrder.populate('assignedContractors.contractor', 'name email');
    } catch (error) {
      console.error('OrderService Error in startProgress for order', orderId, ':', error);
      throw new Error('Bắt đầu thực hiện đơn hàng thất bại.');
    }
  }

  static async completeOrder(orderId, userId) {
    try {
      console.log('OrderService: Completing order', orderId);

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      if (order.status !== 'in_progress') {
        throw new Error('Không thể hoàn thành đơn hàng có trạng thái ' + order.status);
      }

      const oldStatus = order.status;
      order.status = 'completed';
      order.completedDate = new Date();

      const updatedOrder = await order.save();

      await this._notifyStatusChange(updatedOrder, oldStatus, 'completed');

      console.log('OrderService: Order completed successfully for order', orderId);
      return await updatedOrder.populate('assignedContractors.contractor', 'name email');
    } catch (error) {
      console.error('OrderService Error in completeOrder for order', orderId, ':', error);
      throw new Error('Hoàn thành đơn hàng thất bại.');
    }
  }

  static async deliverOrder(orderId, userId) {
    try {
      console.log('OrderService: Delivering order', orderId);

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      if (order.status !== 'completed') {
        throw new Error('Không thể giao đơn hàng có trạng thái ' + order.status);
      }

      const oldStatus = order.status;
      order.status = 'delivered';
      order.actualDelivery = new Date();

      const updatedOrder = await order.save();

      await this._notifyStatusChange(updatedOrder, oldStatus, 'delivered');

      console.log('OrderService: Order delivered successfully for order', orderId);
      return await updatedOrder.populate('assignedContractors.contractor', 'name email');
    } catch (error) {
      console.error('OrderService Error in deliverOrder for order', orderId, ':', error);
      throw new Error('Giao đơn hàng thất bại.');
    }
  }

  static async archiveOrder(orderId, userId) {
    try {
      console.log('OrderService: Archiving order', orderId);

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      if (order.status !== 'delivered') {
        throw new Error('Không thể lưu trữ đơn hàng có trạng thái ' + order.status);
      }

      const oldStatus = order.status;
      order.status = 'archived';
      order.archivedDate = new Date();

      const updatedOrder = await order.save();

      await this._notifyStatusChange(updatedOrder, oldStatus, 'archived');

      console.log('OrderService: Order archived successfully for order', orderId);
      return await updatedOrder.populate('assignedContractors.contractor', 'name email');
    } catch (error) {
      console.error('OrderService Error in archiveOrder for order', orderId, ':', error);
      throw new Error('Lưu trữ đơn hàng thất bại.');
    }
  }

  static async calculatePricing(orderData) {
    try {
      console.log('OrderService: Calculating pricing for order data');

      const { quantity, baseRate, urgencyMultiplier = 1, complexityMultiplier = 1, customerDiscount = 0 } = orderData;

      if (!quantity || !baseRate) {
        throw new Error('Thiếu thông tin số lượng hoặc đơn giá cơ bản.');
      }

      const baseTotal = quantity * baseRate;
      const adjustedTotal = baseTotal * urgencyMultiplier * complexityMultiplier;
      const discountAmount = adjustedTotal * (customerDiscount / 100);
      const finalTotal = adjustedTotal - discountAmount;

      const pricing = {
        baseTotal,
        urgencyMultiplier,
        complexityMultiplier,
        adjustedTotal,
        customerDiscount,
        discountAmount,
        finalTotal
      };

      console.log('OrderService: Pricing calculated successfully:', pricing);
      return pricing;
    } catch (error) {
      console.error('OrderService Error in calculatePricing:', error);
      throw new Error('Tính toán giá thất bại.');
    }
  }

  static async applyDiscount(orderId, discounts, adminId) {
    try {
      console.log('OrderService: Applying discount to order', orderId, ':', discounts);

      const { customerDiscount = 0, contractorDiscount = 0 } = discounts;

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      order.discountPercentCustomer = customerDiscount;
      order.discountPercentContractor = contractorDiscount;
      order.discountAppliedBy = adminId;
      order.discountAppliedAt = new Date();

      if (contractorDiscount > 0 && order.assignedContractors.length > 0) {
        order.contractorDiscountConfirmed = false;
        await this._notifyContractorsForDiscountConfirmation(order, contractorDiscount);
      } else {
        order.contractorDiscountConfirmed = true;
      }

      const updatedOrder = await order.save();

      console.log('OrderService: Discount applied successfully to order', orderId);

      await updatedOrder.populate('assignedContractors.contractor', 'name email');

      return updatedOrder;
    } catch (error) {
      console.error('OrderService Error in applyDiscount for order', orderId, ':', error);
      throw new Error('Áp dụng chiết khấu thất bại.');
    }
  }

  static async markOrderAsFailure(orderId, failureData, userId) {
    try {
      console.log('OrderService: Marking order', orderId, 'as failure:', failureData);

      const { status, reason, note } = failureData;

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      if (!['lost', 'cancelled'].includes(status)) {
        throw new Error('Trạng thái không hợp lệ. Chỉ chấp nhận "lost" hoặc "cancelled".');
      }

      const validReasons = ['price_too_high', 'timeline_not_met', 'chose_competitor', 'project_cancelled', 'client_changed_mind', 'other'];
      if (!validReasons.includes(reason)) {
        throw new Error('Lý do thất bại không hợp lệ.');
      }

      order.status = status;
      order.failureReason = reason;
      order.failureNote = note || '';
      order.failureUpdatedBy = userId;
      order.failureUpdatedAt = new Date();

      const updatedOrder = await order.save();

      await this._notifyOrderFailure(updatedOrder, status, reason);

      console.log('OrderService: Order', orderId, 'marked as', status, 'successfully');
      return updatedOrder;
    } catch (error) {
      console.error('OrderService Error in markOrderAsFailure for order', orderId, ':', error);
      throw new Error('Đánh dấu đơn hàng thất bại thất bại.');
    }
  }

  static async reopenOrder(orderId, userId) {
    try {
      console.log('OrderService: Reopening order', orderId);

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      if (!['lost', 'cancelled'].includes(order.status)) {
        throw new Error('Chỉ có thể khôi phục đơn hàng ở trạng thái "Thất bại" hoặc "Đã hủy".');
      }

      const oldStatus = order.status;
      order.status = 'new';

      order.failureReason = undefined;
      order.failureNote = undefined;
      order.failureUpdatedBy = userId;
      order.failureUpdatedAt = new Date();

      const updatedOrder = await order.save();

      await this._notifyOrderReopened(updatedOrder, oldStatus);

      console.log('OrderService: Order', orderId, 'reopened successfully from', oldStatus, 'to', updatedOrder.status);
      return updatedOrder;
    } catch (error) {
      console.error('OrderService Error in reopenOrder for order', orderId, ':', error);
      throw new Error('Khôi phục đơn hàng thất bại.');
    }
  }

  static async deleteOrder(orderId) {
    try {
      console.log('OrderService: Soft deleting order', orderId);

      const order = await Order.findOne({ _id: orderId, isActive: true });
      if (!order) {
        throw new Error('Không tìm thấy đơn hàng.');
      }

      order.isActive = false;
      await order.save();

      console.log('OrderService: Order', orderId, 'soft deleted successfully');
      return true;
    } catch (error) {
      console.error('OrderService Error in deleteOrder for order', orderId, ':', error);
      throw new Error('Xóa đơn hàng thất bại.');
    }
  }

  static async assignContractor(orderId, contractorId, agreedRate) {
    try {
      if (!contractorId || agreedRate === undefined || agreedRate < 0) {
        throw new Error('Thiếu ID của cộng tác viên hoặc đơn giá không hợp lệ.');
      }

      const contractor = await Contractor.findOne({ _id: contractorId, isActive: true });
      if (!contractor) throw new Error('Không tìm thấy cộng tác viên.');

      const assignment = {
        contractor: contractorId,
        agreedRate: agreedRate
      };

      const order = await Order.findById(orderId);
      if (!order) throw new Error('Không tìm thấy đơn hàng.');

      order.assignedContractors.push(assignment);

      const updatedOrder = await order.save();

      this._notifyContractorOfAssignment(updatedOrder, contractor);

      return await updatedOrder.populate('assignedContractors.contractor', 'name email');
    } catch (error) {
      console.error('OrderService Error in assignContractor for order', orderId, ':', error);
      throw new Error('Gán cộng tác viên thất bại.');
    }
  }

  // Private Helper Methods
  static async _findOrCreateClient(clientData) {
    let client = await Client.findOne({ email: clientData.clientEmail });

    if (client) {
      if (!client.isActive) {
        client.isActive = true;
        client.name = clientData.clientName;
        await client.save();
      }
      return client;
    }

    return await Client.create({
      name: clientData.clientName,
      email: clientData.clientEmail,
      phone: clientData.clientPhone || 'Chưa cung cấp',
      address: clientData.clientAddress || 'Chưa cung cấp'
    });
  }

  static async _notifyAdminsOfNewOrder(order) {
    try {
      const admins = await User.find({ role: 'admin', isActive: true });

      for (const admin of admins) {
        await NotificationService.createSystemNotification('order_created', admin._id, {
          orderId: order._id,
          orderNumber: order.orderNumber,
          clientName: order.clientName
        });
      }
    } catch (error) {
      console.error('OrderService: Error notifying admins of new order:', error);
    }
  }

  static async _notifyStatusChange(order, oldStatus, newStatus) {
    try {
      console.log('OrderService: Notifying status change from', oldStatus, 'to', newStatus, 'for order', order._id);

      const admins = await User.find({ role: 'admin', isActive: true });
      for (const admin of admins) {
        await NotificationService.createSystemNotification('order_status_changed', admin._id, {
          orderId: order._id,
          orderNumber: order.orderNumber,
          oldStatus,
          newStatus,
          clientName: order.clientName
        });
      }

      if (order.assignedContractors && order.assignedContractors.length > 0) {
        for (const assignment of order.assignedContractors) {
          const contractor = await Contractor.findById(assignment.contractor);
          if (contractor && contractor.isActive) {
            await NotificationService.createSystemNotification('order_status_changed', contractor._id, {
              orderId: order._id,
              orderNumber: order.orderNumber,
              oldStatus,
              newStatus,
              clientName: order.clientName
            });
          }
        }
      }
    } catch (error) {
      console.error('OrderService: Error notifying status change:', error);
    }
  }

  static async _notifyContractorsForDiscountConfirmation(order, contractorDiscount) {
    try {
      for (const assignment of order.assignedContractors) {
        const contractor = await Contractor.findById(assignment.contractor);
        if (contractor && contractor.isActive) {
          const originalEarning = assignment.agreedRate * order.quantity;
          const newEarning = originalEarning * (1 - contractorDiscount / 100);

          await NotificationService.createSystemNotification('discount_confirmation', contractor._id, {
            orderId: order._id,
            orderNumber: order.orderNumber,
            discountPercent: contractorDiscount,
            originalEarning,
            newEarning,
            actionUrl: '/contractor-portal'
          });
        }
      }
    } catch (error) {
      console.error('OrderService: Error notifying contractors for discount confirmation:', error);
    }
  }