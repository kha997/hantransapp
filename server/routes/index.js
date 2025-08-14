const express = require('express');
const router = express.Router();

console.log('Routes: Starting to load all route modules...');

try {
  console.log('Routes: Loading auth routes...');
  const authRoutes = require('./authRoutes');
  console.log('Routes: Auth routes loaded successfully');

  console.log('Routes: Loading user routes...');
  const userRoutes = require('./userRoutes');
  console.log('Routes: User routes loaded successfully');

  console.log('Routes: Loading client routes...');
  const clientRoutes = require('./clientRoutes');
  console.log('Routes: Client routes loaded successfully');

  console.log('Routes: Loading contractor routes...');
  const contractorRoutes = require('./contractorRoutes');
  console.log('Routes: Contractor routes loaded successfully');

  console.log('Routes: Loading order routes...');
  const orderRoutes = require('./orderRoutes');
  console.log('Routes: Order routes loaded successfully');

  console.log('Routes: Loading document routes...');
  const documentRoutes = require('./documentRoutes');
  console.log('Routes: Document routes loaded successfully');

  console.log('Routes: Loading translate routes...');
  const translateRoutes = require('./translateRoutes');
  console.log('Routes: Translate routes loaded successfully');

  console.log('Routes: Loading pricing rule routes...');
  const pricingRuleRoutes = require('./pricingRuleRoutes');
  console.log('Routes: Pricing rule routes loaded successfully');

  console.log('Routes: Loading settings routes...');
  const settingsRoutes = require('./settingsRoutes');
  console.log('Routes: Settings routes loaded successfully');

  console.log('Routes: Loading report routes...');
  const reportRoutes = require('./reportRoutes');
  console.log('Routes: Report routes loaded successfully');

  console.log('Routes: Loading notification routes...');
  const notificationRoutes = require('./notificationRoutes');
  console.log('Routes: Notification routes loaded successfully');

  console.log('Routes: Loading language routes...');
  const languageRoutes = require('./languageRoutes');
  console.log('Routes: Language routes loaded successfully');

  console.log('Routes: Loading public routes...');
  const publicRoutes = require('./publicRoutes');
  console.log('Routes: Public routes loaded successfully');

  console.log('Routes: Loading seed routes...');
  const seedRoutes = require('./seedRoutes');
  console.log('Routes: Seed routes loaded successfully');

  console.log('Routes: Loading rate routes...');
  const rateRoutes = require('./rateRoutes');
  console.log('Routes: Rate routes loaded successfully');

  console.log('Routes: Loading dashboard routes...');
  const dashboardRoutes = require('./dashboard');
  console.log('Routes: Dashboard routes loaded successfully');

  // Mount routes
  console.log('Routes: Mounting all routes...');
  router.use('/auth', authRoutes);
  console.log('Routes: Auth routes mounted on /auth');

  router.use('/users', userRoutes);
  console.log('Routes: User routes mounted on /users');

  router.use('/clients', clientRoutes);
  console.log('Routes: Client routes mounted on /clients');

  router.use('/contractors', contractorRoutes);
  console.log('Routes: Contractor routes mounted on /contractors');

  router.use('/orders', orderRoutes);
  console.log('Routes: Order routes mounted on /orders');

  router.use('/documents', documentRoutes);
  console.log('Routes: Document routes mounted on /documents');

  router.use('/translate', translateRoutes);
  console.log('Routes: Translate routes mounted on /translate');

  router.use('/pricing-rules', pricingRuleRoutes);
  console.log('Routes: Pricing rule routes mounted on /pricing-rules');

  router.use('/settings', settingsRoutes);
  console.log('Routes: Settings routes mounted on /settings');

  router.use('/reports', reportRoutes);
  console.log('Routes: Report routes mounted on /reports');

  router.use('/notifications', notificationRoutes);
  console.log('Routes: Notification routes mounted on /notifications');

  router.use('/languages', languageRoutes);
  console.log('Routes: Language routes mounted on /languages');

  router.use('/public', publicRoutes);
  console.log('Routes: Public routes mounted on /public');

  router.use('/seed', seedRoutes);
  console.log('Routes: Seed routes mounted on /seed');

  router.use('/rates', rateRoutes);
  console.log('Routes: Rate routes mounted on /rates');

  router.use('/dashboard', dashboardRoutes);
  console.log('Routes: Dashboard routes mounted on /dashboard');

  console.log('Routes: All routes mounted successfully');

} catch (error) {
  console.error('Routes: Error loading routes:', error);
  console.error('Routes: Error stack:', error.stack);
  throw error;
}

module.exports = router;