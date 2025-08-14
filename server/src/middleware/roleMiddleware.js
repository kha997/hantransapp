const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to check if user has required role
const requireRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      console.log('Role middleware: Checking user role permissions');
      
      // Check if user is authenticated
      if (!req.user) {
        console.error('Role middleware: No user found in request');
        return res.status(401).json({ error: 'Authentication required' });
      }

      console.log(`Role middleware: User ${req.user.email} has role: ${req.user.role}`);
      console.log(`Role middleware: Required roles: ${allowedRoles.join(', ')}`);

      // Check if user's role is in the allowed roles array
      if (!allowedRoles.includes(req.user.role)) {
        console.error(`Role middleware: Access denied. User role '${req.user.role}' not in allowed roles: ${allowedRoles.join(', ')}`);
        return res.status(403).json({ 
          error: 'Access denied. Insufficient permissions.',
          userRole: req.user.role,
          requiredRoles: allowedRoles
        });
      }

      console.log(`Role middleware: Access granted for user ${req.user.email} with role ${req.user.role}`);
      next();
    } catch (error) {
      console.error('Role middleware error:', error);
      return res.status(500).json({ error: 'Internal server error during role verification' });
    }
  };
};

// Middleware to check if user is admin
const requireAdmin = requireRole(['admin']);

// Middleware to check if user is client
const requireClient = requireRole(['client']);

// Middleware to check if user is contractor
const requireContractor = requireRole(['contractor']);

// Middleware to check if user is sales manager
const requireSalesManager = requireRole(['sales_manager']);

// Middleware to check if user is accountant
const requireAccountant = requireRole(['accountant']);

// Middleware to check if user is admin or sales manager (for client management)
const requireAdminOrSalesManager = requireRole(['admin', 'sales_manager']);

// Middleware to check if user is admin or accountant (for financial operations)
const requireAdminOrAccountant = requireRole(['admin', 'accountant']);

// Middleware to check if user can access translation features
const requireTranslationAccess = requireRole(['admin', 'contractor']);

module.exports = {
  requireRole,
  requireAdmin,
  requireClient,
  requireContractor,
  requireSalesManager,
  requireAccountant,
  requireAdminOrSalesManager,
  requireAdminOrAccountant,
  requireTranslationAccess
};