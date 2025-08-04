// Load environment variables
require("dotenv").config();
console.log("Server: Environment variables loaded");

const express = require("express");
console.log("Server: Express loaded");

const { connectDB } = require("./config/database");
console.log("Server: Database config loaded");

const cors = require("cors");
console.log("Server: CORS loaded");

if (!process.env.DATABASE_URL) {
  console.error("Error: DATABASE_URL variables in .env missing.");
  process.exit(-1);
}

const app = express();
const PORT = process.env.PORT || 3000;
console.log(`Server: App initialized, PORT set to ${PORT}`);

// Connect to database
console.log("Server: Attempting to connect to database...");
connectDB();

// Middleware
console.log("Server: Setting up middleware...");
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
console.log("Server: Middleware configured");

// Routes
console.log("Server: Loading routes...");
try {
  app.use('/', require('./routes/index'));
  console.log("Server: Index routes loaded");
  
  app.use('/api/auth', require('./routes/authRoutes'));
  console.log("Server: Auth routes loaded");
  
  app.use('/api/users', require('./routes/userRoutes'));
  console.log("Server: User routes loaded");
  
  app.use('/api/clients', require('./routes/clientRoutes'));
  console.log("Server: Client routes loaded");
  
  app.use('/api/contractors', require('./routes/contractorRoutes'));
  console.log("Server: Contractor routes loaded");
  
  app.use('/api/orders', require('./routes/orderRoutes'));
  console.log("Server: Order routes loaded");
  
  app.use('/api/documents', require('./routes/documentRoutes'));
  console.log("Server: Document routes loaded");
  
  app.use('/api/reports', require('./routes/reportRoutes'));
  console.log("Server: Report routes loaded");
  
  app.use('/api/settings', require('./routes/settingsRoutes'));
  console.log("Server: Settings routes loaded");
  
  app.use('/api/pricing-rules', require('./routes/pricingRuleRoutes'));
  console.log("Server: Pricing rule routes loaded");
  
  app.use('/api/seed', require('./routes/seedRoutes'));
  console.log("Server: Seed routes loaded");
  
  app.use('/api/public', require('./routes/publicRoutes'));
  console.log("Server: Public routes loaded");
  
  console.log("Server: Loading translation routes...");
  app.use('/api/translate', require('./routes/translateRoutes'));
  console.log("Server: Translation routes loaded successfully");
  
} catch (error) {
  console.error("Server: Error loading routes:", error);
  process.exit(-1);
}

console.log("Server: All routes loaded successfully");

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong on the server'
  });
});

console.log(`Server: Starting server on port ${PORT}...`);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});