const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboardController');
const { requireUser } = require('./middleware/auth');

console.log('DashboardRoutes: Route file loaded');

// Apply authentication middleware to all routes
router.use(requireUser);

// Helper to wrap async routes and catch errors
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// GET /api/dashboard - Get dashboard data based on user role
router.get('/', asyncHandler(async (req, res) => {
  console.log('DashboardRoutes: GET /api/dashboard - User:', req.user.email, 'Role:', req.user.role);

  switch (req.user.role) {
    case 'admin':
    case 'sales_manager':
    case 'accountant':
      return await DashboardController.getAdminDashboard(req, res);
    
    case 'client':
      return await DashboardController.getClientDashboard(req, res);
    
    case 'contractor':
    case 'translator':
      return await DashboardController.getContractorDashboard(req, res);
    
    default:
      console.log('DashboardRoutes: Unknown user role:', req.user.role);
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied: Unknown user role' 
      });
  }
}));

console.log('DashboardRoutes: All routes defined');
module.exports = router;