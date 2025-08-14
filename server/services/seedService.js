const User = require('../models/User');
const Client = require('../models/Client');
const Contractor = require('../models/Contractor');
const Order = require('../models/Order');
const PricingRule = require('../models/PricingRule');
const Notification = require('../models/Notification');
const { generatePasswordHash } = require('../utils/password');

class SeedService {
  static async seedAdmin() {
    try {
      console.log('SeedService: Starting admin user seeding...');

      // Check if admin already exists
      const existingAdmin = await User.findOne({ email: 'admin@hanu.com' });
      if (existingAdmin) {
        console.log('SeedService: Admin user already exists');
        return { success: true, message: 'Admin user already exists' };
      }

      // Create admin user
      const adminData = {
        email: 'admin@hanu.com',
        password: 'admin123',
        role: 'admin',
        company: 'HANU Translation Company',
        address: {
          street: '123 Translation Street',
          city: 'Hanoi',
          state: 'Hanoi',
          zipCode: '100000',
          country: 'Vietnam'
        }
      };

      const passwordHash = await generatePasswordHash(adminData.password);
      const admin = new User({
        ...adminData,
        password: passwordHash
      });

      await admin.save();
      console.log('SeedService: Admin user created successfully');

      return { success: true, message: 'Admin user created successfully' };
    } catch (error) {
      console.error('SeedService: Error seeding admin user:', error);
      throw new Error(`Failed to seed admin user: ${error.message}`);
    }
  }

  static async seedPricingRules() {
    try {
      console.log('SeedService: Starting pricing rules seeding...');

      // Check if pricing rules already exist
      const existingRules = await PricingRule.find({ isActive: true });
      if (existingRules.length > 0) {
        console.log('SeedService: Pricing rules already exist');
        return { success: true, message: 'Pricing rules already exist' };
      }

      const pricingRules = [
        {
          name: 'English to Vietnamese - Standard',
          sourceLanguage: 'en',
          targetLanguage: 'vi',
          documentType: 'general',
          pricePerWord: 0.08,
          pricePerPage: 15.0,
          urgencyMultiplier: 1.0,
          isActive: true,
          description: 'Standard rate for English to Vietnamese translation'
        },
        {
          name: 'Vietnamese to English - Standard',
          sourceLanguage: 'vi',
          targetLanguage: 'en',
          documentType: 'general',
          pricePerWord: 0.10,
          pricePerPage: 18.0,
          urgencyMultiplier: 1.0,
          isActive: true,
          description: 'Standard rate for Vietnamese to English translation'
        },
        {
          name: 'English to Vietnamese - Legal',
          sourceLanguage: 'en',
          targetLanguage: 'vi',
          documentType: 'legal',
          pricePerWord: 0.12,
          pricePerPage: 25.0,
          urgencyMultiplier: 1.0,
          isActive: true,
          description: 'Legal document translation rate'
        },
        {
          name: 'English to Vietnamese - Medical',
          sourceLanguage: 'en',
          targetLanguage: 'vi',
          documentType: 'medical',
          pricePerWord: 0.15,
          pricePerPage: 30.0,
          urgencyMultiplier: 1.0,
          isActive: true,
          description: 'Medical document translation rate'
        },
        {
          name: 'Urgent Translation Surcharge',
          sourceLanguage: 'any',
          targetLanguage: 'any',
          documentType: 'any',
          pricePerWord: 0.0,
          pricePerPage: 0.0,
          urgencyMultiplier: 1.5,
          isActive: true,
          description: '50% surcharge for urgent translations (24-48 hours)'
        },
        {
          name: 'Express Translation Surcharge',
          sourceLanguage: 'any',
          targetLanguage: 'any',
          documentType: 'any',
          pricePerWord: 0.0,
          pricePerPage: 0.0,
          urgencyMultiplier: 2.0,
          isActive: true,
          description: '100% surcharge for express translations (under 24 hours)'
        }
      ];

      const createdRules = await PricingRule.insertMany(pricingRules);
      console.log(`SeedService: Created ${createdRules.length} pricing rules`);

      return { success: true, message: `Created ${createdRules.length} pricing rules` };
    } catch (error) {
      console.error('SeedService: Error seeding pricing rules:', error);
      throw new Error(`Failed to seed pricing rules: ${error.message}`);
    }
  }

  static async seedSampleData() {
    try {
      console.log('SeedService: Starting sample data seeding...');

      // Create sample clients
      const sampleClients = [
        {
          name: 'ABC Corporation',
          email: 'contact@abc-corp.com',
          phone: '+84-123-456-789',
          company: 'ABC Corporation',
          address: {
            street: '456 Business Ave',
            city: 'Ho Chi Minh City',
            state: 'Ho Chi Minh',
            zipCode: '700000',
            country: 'Vietnam'
          },
          tags: ['corporate', 'regular'],
          loyaltyStatus: 'gold'
        },
        {
          name: 'John Smith',
          email: 'john.smith@email.com',
          phone: '+1-555-123-4567',
          company: 'Individual',
          address: {
            street: '123 Main St',
            city: 'New York',
            state: 'NY',
            zipCode: '10001',
            country: 'USA'
          },
          tags: ['individual'],
          loyaltyStatus: 'silver'
        }
      ];

      let createdClients = [];
      for (const clientData of sampleClients) {
        const existingClient = await Client.findOne({ email: clientData.email });
        if (!existingClient) {
          const client = new Client(clientData);
          await client.save();
          createdClients.push(client);
        }
      }

      // Create sample contractors
      const sampleContractors = [
        {
          name: 'Nguyen Van A',
          email: 'nguyen.a@translator.com',
          phone: '+84-987-654-321',
          languagePairs: [
            { source: 'en', target: 'vi', proficiency: 'native' },
            { source: 'vi', target: 'en', proficiency: 'native' }
          ],
          specializations: ['legal', 'business'],
          ratePerWord: 0.08,
          ratePerHour: 25.0,
          availability: 'available',
          qualityRating: 4.8,
          completedProjects: 150,
          onTimeDeliveryRate: 98.5
        },
        {
          name: 'Sarah Johnson',
          email: 'sarah.johnson@translator.com',
          phone: '+1-555-987-6543',
          languagePairs: [
            { source: 'en', target: 'vi', proficiency: 'fluent' },
            { source: 'vi', target: 'en', proficiency: 'fluent' }
          ],
          specializations: ['medical', 'technical'],
          ratePerWord: 0.10,
          ratePerHour: 30.0,
          availability: 'available',
          qualityRating: 4.9,
          completedProjects: 200,
          onTimeDeliveryRate: 99.2
        }
      ];

      let createdContractors = [];
      for (const contractorData of sampleContractors) {
        const existingContractor = await Contractor.findOne({ email: contractorData.email });
        if (!existingContractor) {
          const contractor = new Contractor(contractorData);
          await contractor.save();
          createdContractors.push(contractor);
        }
      }

      // Create sample orders if we have clients
      if (createdClients.length > 0) {
        const sampleOrders = [
          {
            clientId: createdClients[0]._id,
            orderNumber: 'ORD-2024-001',
            sourceLanguage: 'en',
            targetLanguage: 'vi',
            documentType: 'legal',
            wordCount: 1500,
            pageCount: 5,
            urgency: 'standard',
            status: 'in_progress',
            totalPrice: 180.0,
            deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            specialInstructions: 'Please ensure legal terminology is accurate',
            requiresNotarization: true
          },
          {
            clientId: createdClients[1]._id,
            orderNumber: 'ORD-2024-002',
            sourceLanguage: 'vi',
            targetLanguage: 'en',
            documentType: 'general',
            wordCount: 800,
            pageCount: 3,
            urgency: 'urgent',
            status: 'completed',
            totalPrice: 120.0,
            deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
            specialInstructions: 'Standard translation required',
            requiresNotarization: false
          }
        ];

        let createdOrders = [];
        for (const orderData of sampleOrders) {
          const existingOrder = await Order.findOne({ orderNumber: orderData.orderNumber });
          if (!existingOrder) {
            const order = new Order(orderData);
            await order.save();
            createdOrders.push(order);
          }
        }

        // Create sample notifications for the admin user
        const adminUser = await User.findOne({ email: 'admin@hanu.com' });
        if (adminUser && createdOrders.length > 0) {
          const sampleNotifications = [
            {
              userId: adminUser._id,
              title: 'New Order Received',
              message: `Order ${createdOrders[0].orderNumber} has been submitted and is awaiting assignment.`,
              type: 'order_status',
              priority: 'medium',
              relatedEntityType: 'order',
              relatedEntityId: createdOrders[0]._id,
              actionUrl: `/orders/${createdOrders[0]._id}`
            },
            {
              userId: adminUser._id,
              title: 'Order Completed',
              message: `Order ${createdOrders[1].orderNumber} has been completed and is ready for delivery.`,
              type: 'order_status',
              priority: 'high',
              relatedEntityType: 'order',
              relatedEntityId: createdOrders[1]._id,
              actionUrl: `/orders/${createdOrders[1]._id}`
            },
            {
              userId: adminUser._id,
              title: 'System Maintenance',
              message: 'Scheduled system maintenance will occur this weekend from 2-4 AM.',
              type: 'system',
              priority: 'low',
              expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expires in 7 days
            }
          ];

          for (const notificationData of sampleNotifications) {
            await Notification.createNotification(notificationData);
          }

          console.log(`SeedService: Created ${sampleNotifications.length} sample notifications`);
        }

        console.log(`SeedService: Created ${createdOrders.length} sample orders`);
      }

      console.log(`SeedService: Created ${createdClients.length} sample clients`);
      console.log(`SeedService: Created ${createdContractors.length} sample contractors`);

      return {
        success: true,
        message: `Sample data created: ${createdClients.length} clients, ${createdContractors.length} contractors`
      };
    } catch (error) {
      console.error('SeedService: Error seeding sample data:', error);
      throw new Error(`Failed to seed sample data: ${error.message}`);
    }
  }

  static async seedAll() {
    try {
      console.log('SeedService: Starting complete database seeding...');

      const results = [];

      // Seed admin user
      const adminResult = await this.seedAdmin();
      results.push(adminResult);

      // Seed pricing rules
      const pricingResult = await this.seedPricingRules();
      results.push(pricingResult);

      // Seed sample data
      const sampleResult = await this.seedSampleData();
      results.push(sampleResult);

      console.log('SeedService: Complete database seeding finished successfully');

      return {
        success: true,
        message: 'All data seeded successfully',
        details: results
      };
    } catch (error) {
      console.error('SeedService: Error in complete seeding:', error);
      throw new Error(`Failed to seed all data: ${error.message}`);
    }
  }
}

module.exports = SeedService;