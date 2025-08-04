const Client = require('../models/Client');

class ClientService {
  // Get all clients with filtering and pagination
  static async getAll(filters = {}) {
    try {
      console.log('ClientService: Fetching clients with filters:', filters);
      
      const {
        clientType,
        loyaltyStatus,
        search,
        page = 1,
        limit = 50
      } = filters;

      // Build query
      const query = { isActive: true };

      if (clientType && clientType !== 'all') {
        query.clientType = clientType;
      }

      if (loyaltyStatus && loyaltyStatus !== 'all') {
        query.loyaltyStatus = loyaltyStatus;
      }

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } }
        ];
      }

      // Calculate pagination
      const skip = (page - 1) * limit;
      const total = await Client.countDocuments(query);
      const totalPages = Math.ceil(total / limit);

      // Fetch clients
      const clients = await Client.find(query)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

      console.log(`ClientService: Found ${clients.length} clients out of ${total} total`);

      return {
        clients,
        total,
        page: parseInt(page),
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };
    } catch (error) {
      console.error('ClientService: Error fetching clients:', error);
      throw new Error(`Failed to fetch clients: ${error.message}`);
    }
  }

  // Get client by ID
  static async getById(clientId) {
    try {
      console.log('ClientService: Fetching client by ID:', clientId);
      
      const client = await Client.findOne({ 
        _id: clientId, 
        isActive: true 
      }).lean();

      if (!client) {
        throw new Error('Client not found');
      }

      console.log('ClientService: Client found:', client.name);
      return client;
    } catch (error) {
      console.error('ClientService: Error fetching client by ID:', error);
      throw new Error(`Failed to fetch client: ${error.message}`);
    }
  }

  // Create new client
  static async create(clientData) {
    try {
      console.log('ClientService: Creating new client:', clientData.name);

      // Check if email already exists
      const existingClient = await Client.findOne({ 
        email: clientData.email,
        isActive: true 
      });

      if (existingClient) {
        throw new Error('A client with this email already exists');
      }

      const client = new Client(clientData);
      await client.save();

      console.log('ClientService: Client created successfully:', client._id);
      return client.toObject();
    } catch (error) {
      console.error('ClientService: Error creating client:', error);
      
      if (error.code === 11000) {
        throw new Error('A client with this email already exists');
      }
      
      if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(err => err.message);
        throw new Error(`Validation error: ${messages.join(', ')}`);
      }
      
      throw new Error(`Failed to create client: ${error.message}`);
    }
  }

  // Update client
  static async update(clientId, updateData) {
    try {
      console.log('ClientService: Updating client:', clientId);

      // Remove fields that shouldn't be updated directly
      const { totalOrders, totalSpent, loyaltyStatus, ...allowedUpdates } = updateData;

      const client = await Client.findOneAndUpdate(
        { _id: clientId, isActive: true },
        { 
          ...allowedUpdates,
          updatedAt: new Date()
        },
        { 
          new: true, 
          runValidators: true 
        }
      );

      if (!client) {
        throw new Error('Client not found');
      }

      console.log('ClientService: Client updated successfully:', client.name);
      return client.toObject();
    } catch (error) {
      console.error('ClientService: Error updating client:', error);
      
      if (error.code === 11000) {
        throw new Error('A client with this email already exists');
      }
      
      if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(err => err.message);
        throw new Error(`Validation error: ${messages.join(', ')}`);
      }
      
      throw new Error(`Failed to update client: ${error.message}`);
    }
  }

  // Soft delete client
  static async delete(clientId) {
    try {
      console.log('ClientService: Deleting client:', clientId);

      const client = await Client.findOneAndUpdate(
        { _id: clientId, isActive: true },
        { 
          isActive: false,
          updatedAt: new Date()
        },
        { new: true }
      );

      if (!client) {
        throw new Error('Client not found');
      }

      console.log('ClientService: Client deleted successfully:', client.name);
      return { success: true };
    } catch (error) {
      console.error('ClientService: Error deleting client:', error);
      throw new Error(`Failed to delete client: ${error.message}`);
    }
  }

  // Update client statistics (called when orders are created/updated)
  static async updateStatistics(clientId, orderData) {
    try {
      console.log('ClientService: Updating client statistics:', clientId);

      const client = await Client.findById(clientId);
      if (!client) {
        throw new Error('Client not found');
      }

      // Update statistics based on order data
      if (orderData.amount) {
        client.totalSpent += orderData.amount;
      }
      
      if (orderData.incrementOrders) {
        client.totalOrders += 1;
      }

      client.lastOrderDate = new Date();
      
      await client.save(); // This will trigger loyalty status update

      console.log('ClientService: Client statistics updated successfully');
      return client.toObject();
    } catch (error) {
      console.error('ClientService: Error updating client statistics:', error);
      throw new Error(`Failed to update client statistics: ${error.message}`);
    }
  }
}

module.exports = ClientService;