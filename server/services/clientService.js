const Client = require('../models/Client');

class ClientService {
  /**
   * Get clients with filtering and pagination
   */
  static async getClients(filters = {}, options = {}) {
    try {
      console.log('ClientService: getClients called with filters:', filters, 'options:', options);

      const { page = 1, limit = 10 } = options;
      const skip = (page - 1) * limit;

      // Build query
      let query = {};

      // Apply filters
      if (filters.search) {
        const searchRegex = { $regex: filters.search, $options: 'i' };
        query.$or = [
          { name: searchRegex },
          { email: searchRegex },
          { phone: searchRegex }
        ];
      }

      if (filters.clientType) {
        query.clientType = filters.clientType;
      }

      if (filters.isActive !== undefined) {
        query.isActive = filters.isActive;
      } else {
        query.isActive = true; // Default to active clients only
      }

      console.log('ClientService: MongoDB query:', query);

      // Execute query with pagination
      const clients = await Client.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const total = await Client.countDocuments(query);

      console.log('ClientService: Found', clients.length, 'clients out of', total, 'total');

      return {
        clients,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        currentPage: page
      };
    } catch (error) {
      console.error('ClientService Error in getClients:', error);
      throw new Error('Failed to fetch clients');
    }
  }

  /**
   * Get a single client by ID
   */
  static async getClientById(clientId) {
    try {
      console.log('ClientService: getClientById called with ID:', clientId);

      const client = await Client.findOne({ _id: clientId, isActive: true }).lean();

      if (!client) {
        console.log('ClientService: Client not found with ID:', clientId);
        return null;
      }

      console.log('ClientService: Client found:', client.name);
      return client;
    } catch (error) {
      console.error('ClientService Error in getClientById:', error);
      throw new Error('Failed to fetch client');
    }
  }

  /**
   * Create a new client
   */
  static async createClient(clientData) {
    try {
      console.log('ClientService: createClient called with data:', clientData);

      // Validate required fields
      if (!clientData.name || !clientData.email) {
        throw new Error('Name and email are required');
      }

      // Check if client with this email already exists
      const existingClient = await Client.findOne({ email: clientData.email.toLowerCase() });
      if (existingClient) {
        if (existingClient.isActive) {
          throw new Error('Client with this email already exists');
        } else {
          // Reactivate existing client
          existingClient.isActive = true;
          existingClient.name = clientData.name;
          existingClient.phone = clientData.phone || existingClient.phone;
          existingClient.address = clientData.address || existingClient.address;
          existingClient.clientType = clientData.clientType || existingClient.clientType;
          existingClient.notes = clientData.notes || existingClient.notes;
          
          const updatedClient = await existingClient.save();
          console.log('ClientService: Reactivated existing client:', updatedClient._id);
          return updatedClient;
        }
      }

      // Create new client
      const newClient = new Client({
        name: clientData.name.trim(),
        email: clientData.email.toLowerCase().trim(),
        phone: clientData.phone || '',
        address: clientData.address || '',
        clientType: clientData.clientType || 'individual',
        notes: clientData.notes || '',
        isActive: true
      });

      const savedClient = await newClient.save();
      console.log('ClientService: New client created:', savedClient._id);
      return savedClient;
    } catch (error) {
      console.error('ClientService Error in createClient:', error);
      throw new Error(error.message || 'Failed to create client');
    }
  }

  /**
   * Update an existing client
   */
  static async updateClient(clientId, updateData) {
    try {
      console.log('ClientService: updateClient called with ID:', clientId, 'data:', updateData);

      const client = await Client.findOne({ _id: clientId, isActive: true });
      if (!client) {
        console.log('ClientService: Client not found for update:', clientId);
        return null;
      }

      // Check if email is being changed and if it conflicts with another client
      if (updateData.email && updateData.email.toLowerCase() !== client.email) {
        const existingClient = await Client.findOne({ 
          email: updateData.email.toLowerCase(),
          _id: { $ne: clientId },
          isActive: true
        });
        if (existingClient) {
          throw new Error('Another client with this email already exists');
        }
      }

      // Update fields
      if (updateData.name) client.name = updateData.name.trim();
      if (updateData.email) client.email = updateData.email.toLowerCase().trim();
      if (updateData.phone !== undefined) client.phone = updateData.phone;
      if (updateData.address !== undefined) client.address = updateData.address;
      if (updateData.clientType) client.clientType = updateData.clientType;
      if (updateData.notes !== undefined) client.notes = updateData.notes;

      const updatedClient = await client.save();
      console.log('ClientService: Client updated:', updatedClient._id);
      return updatedClient;
    } catch (error) {
      console.error('ClientService Error in updateClient:', error);
      throw new Error(error.message || 'Failed to update client');
    }
  }

  /**
   * Delete a client (soft delete)
   */
  static async deleteClient(clientId) {
    try {
      console.log('ClientService: deleteClient called with ID:', clientId);

      const client = await Client.findOne({ _id: clientId, isActive: true });
      if (!client) {
        console.log('ClientService: Client not found for deletion:', clientId);
        return false;
      }

      client.isActive = false;
      await client.save();

      console.log('ClientService: Client soft deleted:', clientId);
      return true;
    } catch (error) {
      console.error('ClientService Error in deleteClient:', error);
      throw new Error('Failed to delete client');
    }
  }
}

module.exports = ClientService;