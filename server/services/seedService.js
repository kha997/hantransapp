const User = require('../models/User');
const Client = require('../models/Client');
const Contractor = require('../models/Contractor');
const Order = require('../models/Order');
const PricingRule = require('../models/PricingRule');
const { hashPassword } = require('../utils/password');

class SeedService {
  static async seedAdminUser() {
    try {
      console.log('SeedService: Starting admin user seeding...');
      
      // Check if admin user already exists
      const existingAdmin = await User.findOne({ email: 'admin@hanu.com' });
      if (existingAdmin) {
        console.log('SeedService: Admin user already exists');
        return { success: true, message: 'Admin user already exists' };
      }

      // Create admin user
      const hashedPassword = await hashPassword('admin123');
      const adminUser = new User({
        name: 'Admin User',
        email: 'admin@hanu.com',
        password: hashedPassword,
        role: 'admin',
        company: 'HANU Translation Company',
        address: '123 Main St, Hanoi, Vietnam'
      });

      await adminUser.save();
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
      const existingRules = await PricingRule.countDocuments({ isActive: true });
      if (existingRules > 0) {
        console.log('SeedService: Pricing rules already exist');
        return { success: true, message: 'Pricing rules already exist' };
      }

      const pricingRules = [
        {
          sourceLanguage: 'English',
          targetLanguage: 'Vietnamese',
          documentType: 'General',
          pricePerWord: 0.15,
          pricePerPage: 25,
          urgencyMultiplier: { standard: 1, urgent: 1.3, express: 1.5 },
          notarizationFee: 10,
          isActive: true
        },
        {
          sourceLanguage: 'Vietnamese',
          targetLanguage: 'English',
          documentType: 'General',
          pricePerWord: 0.12,
          pricePerPage: 20,
          urgencyMultiplier: { standard: 1, urgent: 1.3, express: 1.5 },
          notarizationFee: 10,
          isActive: true
        },
        {
          sourceLanguage: 'English',
          targetLanguage: 'Japanese',
          documentType: 'Technical',
          pricePerWord: 0.25,
          pricePerPage: 40,
          urgencyMultiplier: { standard: 1, urgent: 1.4, express: 1.6 },
          notarizationFee: 15,
          isActive: true
        },
        {
          sourceLanguage: 'English',
          targetLanguage: 'Vietnamese',
          documentType: 'Legal',
          pricePerWord: 0.20,
          pricePerPage: 35,
          urgencyMultiplier: { standard: 1, urgent: 1.5, express: 1.8 },
          notarizationFee: 20,
          isActive: true
        },
        {
          sourceLanguage: 'English',
          targetLanguage: 'Vietnamese',
          documentType: 'Medical',
          pricePerWord: 0.18,
          pricePerPage: 30,
          urgencyMultiplier: { standard: 1, urgent: 1.4, express: 1.7 },
          notarizationFee: 15,
          isActive: true
        }
      ];

      await PricingRule.insertMany(pricingRules);
      console.log('SeedService: Pricing rules created successfully');
      
      return { success: true, message: 'Pricing rules created successfully' };
    } catch (error) {
      console.error('SeedService: Error seeding pricing rules:', error);
      throw new Error(`Failed to seed pricing rules: ${error.message}`);
    }
  }

  static async seedSampleData() {
    try {
      console.log('SeedService: Starting sample data seeding...');
      
      // Check if sample data already exists
      const existingClients = await Client.countDocuments({ isActive: true });
      const existingContractors = await Contractor.countDocuments({ isActive: true });
      const existingOrders = await Order.countDocuments({ isActive: true });
      
      if (existingClients > 0 && existingContractors > 0 && existingOrders > 0) {
        console.log('SeedService: Sample data already exists');
        return { success: true, message: 'Sample data already exists' };
      }

      // Create sample clients
      const clients = [
        {
          name: 'John Smith',
          email: 'john.smith@email.com',
          phone: '+84901234567',
          company: 'ABC Corporation',
          address: '123 Business St, Ho Chi Minh City',
          clientType: 'Corporate',
          preferredLanguages: ['English', 'Vietnamese'],
          discountRate: 5,
          totalOrders: 0,
          totalSpent: 0,
          loyaltyStatus: 'bronze',
          isActive: true
        },
        {
          name: 'Maria Garcia',
          email: 'maria.garcia@email.com',
          phone: '+84901234568',
          company: 'XYZ Legal Firm',
          address: '456 Legal Ave, Hanoi',
          clientType: 'Legal',
          preferredLanguages: ['English', 'Vietnamese'],
          discountRate: 10,
          totalOrders: 0,
          totalSpent: 0,
          loyaltyStatus: 'silver',
          isActive: true
        },
        {
          name: 'Takeshi Yamamoto',
          email: 'takeshi.yamamoto@email.com',
          phone: '+84901234569',
          company: 'Tokyo Tech Solutions',
          address: '789 Tech Park, Da Nang',
          clientType: 'Technical',
          preferredLanguages: ['Japanese', 'English'],
          discountRate: 0,
          totalOrders: 0,
          totalSpent: 0,
          loyaltyStatus: 'bronze',
          isActive: true
        },
        {
          name: 'Sarah Johnson',
          email: 'sarah.johnson@email.com',
          phone: '+84901234570',
          company: 'Global Medical Center',
          address: '321 Health St, Ho Chi Minh City',
          clientType: 'Medical',
          preferredLanguages: ['English', 'Vietnamese'],
          discountRate: 15,
          totalOrders: 0,
          totalSpent: 0,
          loyaltyStatus: 'gold',
          isActive: true
        },
        {
          name: 'David Wilson',
          email: 'david.wilson@email.com',
          phone: '+84901234571',
          company: 'Individual Client',
          address: '654 Residential St, Hanoi',
          clientType: 'Individual',
          preferredLanguages: ['English', 'Vietnamese'],
          discountRate: 0,
          totalOrders: 0,
          totalSpent: 0,
          loyaltyStatus: 'bronze',
          isActive: true
        }
      ];

      const createdClients = await Client.insertMany(clients);
      console.log(`SeedService: Created ${createdClients.length} sample clients`);

      // Create sample contractors
      const contractors = [
        {
          name: 'Nguyen Van A',
          email: 'nguyen.vana@contractor.com',
          phone: '+84901111111',
          languagePairs: [
            { source: 'English', target: 'Vietnamese' },
            { source: 'Vietnamese', target: 'English' }
          ],
          specializations: ['Legal', 'Business'],
          certifications: ['Certified Legal Translator', 'Business Translation Certificate'],
          ratePerWord: 0.10,
          ratePerPage: 15,
          qualityRating: 4.8,
          deadlineCompliance: 95,
          totalJobsCompleted: 0,
          totalEarnings: 0,
          availability: 'available',
          isActive: true
        },
        {
          name: 'Tran Thi B',
          email: 'tran.thib@contractor.com',
          phone: '+84901111112',
          languagePairs: [
            { source: 'English', target: 'Vietnamese' },
            { source: 'Vietnamese', target: 'English' }
          ],
          specializations: ['Medical', 'Technical'],
          certifications: ['Medical Translation Certificate', 'Technical Translation Diploma'],
          ratePerWord: 0.12,
          ratePerPage: 18,
          qualityRating: 4.9,
          deadlineCompliance: 98,
          totalJobsCompleted: 0,
          totalEarnings: 0,
          availability: 'available',
          isActive: true
        },
        {
          name: 'Le Van C',
          email: 'le.vanc@contractor.com',
          phone: '+84901111113',
          languagePairs: [
            { source: 'Japanese', target: 'English' },
            { source: 'English', target: 'Japanese' }
          ],
          specializations: ['Technical', 'Business'],
          certifications: ['JLPT N1', 'Technical Translation Certificate'],
          ratePerWord: 0.15,
          ratePerPage: 25,
          qualityRating: 4.7,
          deadlineCompliance: 92,
          totalJobsCompleted: 0,
          totalEarnings: 0,
          availability: 'available',
          isActive: true
        },
        {
          name: 'Pham Thi D',
          email: 'pham.thid@contractor.com',
          phone: '+84901111114',
          languagePairs: [
            { source: 'English', target: 'Vietnamese' },
            { source: 'Vietnamese', target: 'English' }
          ],
          specializations: ['General', 'Marketing'],
          certifications: ['General Translation Certificate'],
          ratePerWord: 0.08,
          ratePerPage: 12,
          qualityRating: 4.5,
          deadlineCompliance: 88,
          totalJobsCompleted: 0,
          totalEarnings: 0,
          availability: 'available',
          isActive: true
        },
        {
          name: 'Hoang Van E',
          email: 'hoang.vane@contractor.com',
          phone: '+84901111115',
          languagePairs: [
            { source: 'English', target: 'Vietnamese' },
            { source: 'Vietnamese', target: 'English' }
          ],
          specializations: ['Legal', 'Government'],
          certifications: ['Certified Legal Translator', 'Government Translation License'],
          ratePerWord: 0.14,
          ratePerPage: 22,
          qualityRating: 4.6,
          deadlineCompliance: 90,
          totalJobsCompleted: 0,
          totalEarnings: 0,
          availability: 'available',
          isActive: true
        }
      ];

      const createdContractors = await Contractor.insertMany(contractors);
      console.log(`SeedService: Created ${createdContractors.length} sample contractors`);

      // Create sample orders with various dates and statuses
      const orders = [];
      const statuses = ['completed', 'delivered', 'paid', 'in_progress', 'new'];
      const documentTypes = ['Legal', 'Medical', 'Technical', 'General', 'Business'];
      const languagePairs = [
        { source: 'English', target: 'Vietnamese' },
        { source: 'Vietnamese', target: 'English' },
        { source: 'Japanese', target: 'English' },
        { source: 'English', target: 'Japanese' }
      ];
      const urgencyLevels = ['standard', 'urgent', 'express'];

      // Create orders for the last 6 months
      for (let i = 0; i < 50; i++) {
        const randomClient = createdClients[Math.floor(Math.random() * createdClients.length)];
        const randomContractor = createdContractors[Math.floor(Math.random() * createdContractors.length)];
        const randomLanguagePair = languagePairs[Math.floor(Math.random() * languagePairs.length)];
        const randomDocumentType = documentTypes[Math.floor(Math.random() * documentTypes.length)];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        const randomUrgency = urgencyLevels[Math.floor(Math.random() * urgencyLevels.length)];

        // Random date within last 6 months
        const randomDate = new Date();
        randomDate.setMonth(randomDate.getMonth() - Math.floor(Math.random() * 6));
        randomDate.setDate(Math.floor(Math.random() * 28) + 1);

        const wordCount = Math.floor(Math.random() * 2000) + 500; // 500-2500 words
        const pageCount = Math.ceil(wordCount / 300); // ~300 words per page
        const basePrice = wordCount * 0.15; // $0.15 per word
        const urgencyMultiplier = randomUrgency === 'standard' ? 1 : (randomUrgency === 'urgent' ? 1.3 : 1.5);
        const urgencyFee = basePrice * (urgencyMultiplier - 1);
        const notarizationFee = Math.random() > 0.7 ? 15 : 0; // 30% chance of notarization
        const totalPrice = basePrice + urgencyFee + notarizationFee;

        // Set delivery dates for completed/delivered orders
        let actualDelivery = null;
        if (['completed', 'delivered'].includes(randomStatus)) {
          actualDelivery = new Date(randomDate);
          actualDelivery.setDate(actualDelivery.getDate() + Math.floor(Math.random() * 7) + 1); // 1-7 days later
        }

        const estimatedDelivery = new Date(randomDate);
        estimatedDelivery.setDate(estimatedDelivery.getDate() + Math.floor(Math.random() * 5) + 3); // 3-8 days

        const order = {
          clientId: randomClient._id,
          clientName: randomClient.name,
          clientEmail: randomClient.email,
          sourceLanguage: randomLanguagePair.source,
          targetLanguage: randomLanguagePair.target,
          documentType: randomDocumentType,
          wordCount,
          pageCount,
          urgencyLevel: randomUrgency,
          needsNotarization: notarizationFee > 0,
          specialInstructions: `Sample order ${i + 1} - ${randomDocumentType} translation`,
          status: randomStatus,
          basePrice: Math.round(basePrice),
          urgencyFee: Math.round(urgencyFee),
          notarizationFee,
          totalPrice: Math.round(totalPrice),
          estimatedDelivery,
          actualDelivery,
          assignedContractors: [randomContractor._id],
          files: [
            {
              name: `source_document_${i + 1}.pdf`,
              url: `/uploads/source_document_${i + 1}.pdf`,
              type: 'source'
            }
          ],
          createdAt: randomDate,
          updatedAt: randomDate,
          isActive: true
        };

        orders.push(order);
      }

      const createdOrders = await Order.insertMany(orders);
      console.log(`SeedService: Created ${createdOrders.length} sample orders`);

      // Update client statistics
      for (const client of createdClients) {
        const clientOrders = createdOrders.filter(order => order.clientId.toString() === client._id.toString());
        const totalSpent = clientOrders.reduce((sum, order) => sum + order.totalPrice, 0);
        const totalOrders = clientOrders.length;
        
        // Get last order date
        const lastOrder = clientOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
        const lastOrderDate = lastOrder ? lastOrder.createdAt : null;

        await Client.findByIdAndUpdate(client._id, {
          totalOrders,
          totalSpent: Math.round(totalSpent),
          lastOrderDate,
          loyaltyStatus: totalSpent >= 10000 ? 'platinum' : (totalSpent >= 5000 ? 'gold' : (totalSpent >= 1000 ? 'silver' : 'bronze'))
        });
      }

      // Update contractor statistics
      for (const contractor of createdContractors) {
        const contractorOrders = createdOrders.filter(order => 
          order.assignedContractors.some(id => id.toString() === contractor._id.toString()) &&
          ['completed', 'delivered'].includes(order.status)
        );
        
        const totalEarnings = contractorOrders.reduce((sum, order) => sum + (order.totalPrice * 0.6), 0); // 60% to contractor
        const totalJobs = contractorOrders.length;

        await Contractor.findByIdAndUpdate(contractor._id, {
          totalJobsCompleted: totalJobs,
          totalEarnings: Math.round(totalEarnings)
        });
      }

      console.log('SeedService: Sample data created and statistics updated successfully');
      return { success: true, message: 'Sample data created successfully' };
    } catch (error) {
      console.error('SeedService: Error seeding sample data:', error);
      throw new Error(`Failed to seed sample data: ${error.message}`);
    }
  }

  static async seedAll() {
    try {
      console.log('SeedService: Starting complete seeding process...');
      
      const adminResult = await this.seedAdminUser();
      const pricingResult = await this.seedPricingRules();
      const sampleDataResult = await this.seedSampleData();
      
      return {
        success: true,
        message: 'All seeding completed successfully',
        results: {
          admin: adminResult,
          pricing: pricingResult,
          sampleData: sampleDataResult
        }
      };
    } catch (error) {
      console.error('SeedService: Error in complete seeding:', error);
      throw new Error(`Failed to complete seeding: ${error.message}`);
    }
  }
}

module.exports = SeedService;