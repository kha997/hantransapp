const Order = require('../models/Order');
const Client = require('../models/Client');
const Contractor = require('../models/Contractor');
const ClientService = require('./clientService');

class OrderService {
  // Get orders with filtering and pagination
  static async getOrders(filters = {}, options = {}) {
    try {
      console.log('OrderService: Getting orders with filters:', filters);
      console.log('OrderService: Options:', options);

      const { page = 1, limit = 10, search } = options;
      const skip = (page - 1) * limit;

      // Build query
      let query = { isActive: true, ...filters };

      // Add search functionality
      if (search) {
        query.$or = [
          { clientName: { $regex: search, $options: 'i' } },
          { clientEmail: { $regex: search, $options: 'i' } },
          { sourceLanguage: { $regex: search, $options: 'i' } },
          { targetLanguage: { $regex: search, $options: 'i' } },
          { documentType: { $regex: search, $options: 'i' } }
        ];
      }

      console.log('OrderService: Final query:', JSON.stringify(query, null, 2));

      // Execute query with pagination
      const orders = await Order.find(query)
        .populate('assignedContractors', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Get total count for pagination
      const total = await Order.countDocuments(query);
      const totalPages = Math.ceil(total / limit);

      console.log(`OrderService: Found ${orders.length} orders out of ${total} total`);

      return {
        orders,
        total,
        page,
        totalPages
      };
    } catch (error) {
      console.error('OrderService: Error getting orders:', error);
      throw new Error(`Failed to get orders: ${error.message}`);
    }
  }

  // Get single order by ID
  static async getOrderById(id) {
    try {
      console.log('OrderService: Getting order by ID:', id);

      const order = await Order.findOne({ _id: id, isActive: true })
        .populate('assignedContractors', 'name email')
        .lean();

      if (!order) {
        console.log('OrderService: Order not found:', id);
        return null;
      }

      console.log('OrderService: Order found:', order._id, 'Client:', order.clientEmail);
      return order;
    } catch (error) {
      console.error('OrderService: Error getting order by ID:', error);
      throw new Error(`Failed to get order: ${error.message}`);
    }
  }

  // Add this method to handle client creation properly for quote submissions
  static async findOrCreateClientFromQuote(clientData) {
    try {
      console.log('OrderService: Finding or creating client from quote data:', clientData);

      // Try to find existing client by email
      let client = await Client.findOne({
        email: clientData.clientEmail,
        isActive: true
      });

      if (!client) {
        console.log('OrderService: Client not found, creating new client');

        // Create new client directly using the Client model
        const newClientData = {
          name: clientData.clientName,
          email: clientData.clientEmail,
          phone: clientData.clientPhone || '', // Provide empty string if not available
          address: 'Address not provided (Public Quote)', // Provide meaningful default for required address field
          clientType: 'individual', // Default to individual for public quotes
          tags: ['public-quote'], // Tag to identify clients from public quotes
          notes: 'Client created from public quote submission'
        };

        console.log('OrderService: Creating client with data:', newClientData);

        // Create client directly using the Client model
        client = new Client(newClientData);
        await client.save();

        console.log('OrderService: Client created successfully:', client._id);
      } else {
        console.log('OrderService: Found existing client:', client._id);
      }

      return client;
    } catch (error) {
      console.error('OrderService: Error finding or creating client:', error);
      throw new Error(`Failed to find or create client: ${error.message}`);
    }
  }

  // Update the createOrder method to use the new client creation method
  static async createOrder(orderData) {
    try {
      console.log('OrderService: Creating order with data:', orderData);

      // Find or create client using the new method
      const client = await this.findOrCreateClientFromQuote(orderData);

      // Create the order
      const order = new Order({
        clientId: client._id,
        clientName: orderData.clientName,
        clientEmail: orderData.clientEmail,
        sourceLanguage: orderData.sourceLanguage,
        targetLanguage: orderData.targetLanguage,
        documentType: orderData.documentType,
        wordCount: orderData.wordCount,
        pageCount: orderData.pageCount,
        urgencyLevel: orderData.urgencyLevel,
        needsNotarization: orderData.needsNotarization,
        specialInstructions: orderData.specialInstructions,
        basePrice: orderData.basePrice,
        urgencyFee: orderData.urgencyFee,
        notarizationFee: orderData.notarizationFee,
        totalPrice: orderData.totalPrice,
        estimatedDelivery: orderData.estimatedDelivery,
        status: 'new'
      });

      const savedOrder = await order.save();
      console.log('OrderService: Order created successfully:', savedOrder._id);

      return savedOrder;
    } catch (error) {
      console.error('OrderService: Error creating order:', error);
      throw new Error(`Failed to create order: ${error.message}`);
    }
  }

  // Update order status
  static async updateOrderStatus(id, status) {
    try {
      console.log('OrderService: Updating order status:', id, 'to', status);

      const order = await Order.findOneAndUpdate(
        { _id: id, isActive: true },
        { status },
        { new: true }
      ).populate('assignedContractors', 'name email');

      if (!order) {
        throw new Error('Order not found');
      }

      console.log('OrderService: Order status updated successfully:', order._id);
      return order;
    } catch (error) {
      console.error('OrderService: Error updating order status:', error);
      throw new Error(`Failed to update order status: ${error.message}`);
    }
  }

  // Soft delete order
  static async deleteOrder(id) {
    try {
      console.log('OrderService: Deleting order:', id);

      const order = await Order.findOneAndUpdate(
        { _id: id, isActive: true },
        { isActive: false },
        { new: true }
      );

      if (!order) {
        throw new Error('Order not found');
      }

      console.log('OrderService: Order deleted successfully:', order._id);
      return order;
    } catch (error) {
      console.error('OrderService: Error deleting order:', error);
      throw new Error(`Failed to delete order: ${error.message}`);
    }
  }

  // Assign contractor to order
  static async assignContractor(orderId, contractorId) {
    try {
      console.log('OrderService: Assigning contractor:', contractorId, 'to order:', orderId);

      // Verify contractor exists
      const contractor = await Contractor.findOne({ _id: contractorId, isActive: true });
      if (!contractor) {
        throw new Error('Contractor not found');
      }

      // Update order
      const order = await Order.findOneAndUpdate(
        { _id: orderId, isActive: true },
        { $addToSet: { assignedContractors: contractorId } },
        { new: true }
      ).populate('assignedContractors', 'name email');

      if (!order) {
        throw new Error('Order not found');
      }

      console.log('OrderService: Contractor assigned successfully to order:', order._id);
      return order;
    } catch (error) {
      console.error('OrderService: Error assigning contractor:', error);
      throw new Error(`Failed to assign contractor: ${error.message}`);
    }
  }
}

module.exports = OrderService;