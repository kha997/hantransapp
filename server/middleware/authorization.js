const User = require('../models/User');

/**
 * Middleware to check if user has required role(s)
 * @param {string|string[]} requiredRoles - Single role or array of roles
 * @returns {Function} Express middleware function
 */
const requireRole = (requiredRoles) => {
  return async (req, res, next) => {
    try {
      console.log('Authorization: Checking role requirements');
      console.log('Authorization: Required roles:', requiredRoles);
      console.log('Authorization: User role:', req.user?.role);

      if (!req.user) {
        console.error('Authorization: No user found in request');
        return res.status(401).json({
          success: false,
          error: 'Unauthorized: No user authenticated'
        });
      }

      // Convert single role to array for consistent handling
      const rolesArray = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
      
      // Check if user has any of the required roles
      const hasRequiredRole = rolesArray.includes(req.user.role);

      if (!hasRequiredRole) {
        console.error('Authorization: User does not have required role');
        console.error('Authorization: User role:', req.user.role);
        console.error('Authorization: Required roles:', rolesArray);
        
        return res.status(403).json({
          success: false,
          error: 'Forbidden: Insufficient permissions'
        });
      }

      console.log('Authorization: Role check passed');
      next();
    } catch (error) {
      console.error('Authorization: Error in requireRole middleware:', error);
      console.error('Authorization: Error stack:', error.stack);
      
      return res.status(500).json({
        success: false,
        error: 'Internal server error during authorization'
      });
    }
  };
};

/**
 * Middleware to check if user is admin
 */
const requireAdmin = requireRole(['admin']);

/**
 * Middleware to check if user is admin or sales manager
 */
const requireManagerOrAdmin = requireRole(['admin', 'sales_manager']);

/**
 * Middleware to check if user can access financial data
 */
const requireFinancialAccess = requireRole(['admin', 'sales_manager', 'accountant']);

/**
 * Middleware to check if user can manage contractors
 */
const requireContractorManagement = requireRole(['admin', 'sales_manager']);

/**
 * Check if user owns resource or has admin privileges
 * @param {string} resourceUserField - Field name that contains the user ID in the resource
 * @returns {Function} Express middleware function
 */
const requireOwnershipOrAdmin = (resourceUserField = 'userId') => {
  return async (req, res, next) => {
    try {
      console.log('Authorization: Checking ownership or admin privileges');
      
      if (!req.user) {
        console.error('Authorization: No user found in request');
        return res.status(401).json({
          success: false,
          error: 'Unauthorized: No user authenticated'
        });
      }

      // Admin can access everything
      if (req.user.role === 'admin') {
        console.log('Authorization: Admin access granted');
        return next();
      }

      // For other users, check ownership
      const resourceId = req.params.id;
      if (!resourceId) {
        console.error('Authorization: No resource ID provided');
        return res.status(400).json({
          success: false,
          error: 'Bad request: Resource ID required'
        });
      }

      // This middleware assumes the resource will be loaded by the route handler
      // and ownership will be verified there, or you can implement specific
      // resource loading logic here based on your needs
      
      console.log('Authorization: Ownership check passed to route handler');
      next();
    } catch (error) {
      console.error('Authorization: Error in requireOwnershipOrAdmin middleware:', error);
      console.error('Authorization: Error stack:', error.stack);
      
      return res.status(500).json({
        success: false,
        error: 'Internal server error during authorization'
      });
    }
  };
};

/**
 * Middleware to check if user can access orders
 * Different roles have different access levels
 */
const requireOrderAccess = (action = 'read') => {
  return async (req, res, next) => {
    try {
      console.log('Authorization: Checking order access for action:', action);
      console.log('Authorization: User role:', req.user?.role);

      if (!req.user) {
        console.error('Authorization: No user found in request');
        return res.status(401).json({
          success: false,
          error: 'Unauthorized: No user authenticated'
        });
      }

      const userRole = req.user.role;
      let hasAccess = false;

      switch (action) {
        case 'read':
          // All authenticated users can read orders (with different scopes)
          hasAccess = true;
          break;
        
        case 'create':
        case 'update':
        case 'delete':
          // Only admin and sales_manager can create/update/delete orders
          hasAccess = ['admin', 'sales_manager'].includes(userRole);
          break;
        
        case 'assign':
          // Only admin and sales_manager can assign contractors
          hasAccess = ['admin', 'sales_manager'].includes(userRole);
          break;
        
        case 'financial':
          // Only admin, sales_manager, and accountant can access financial data
          hasAccess = ['admin', 'sales_manager', 'accountant'].includes(userRole);
          break;
        
        default:
          console.error('Authorization: Unknown action:', action);
          hasAccess = false;
      }

      if (!hasAccess) {
        console.error('Authorization: User does not have required order access');
        console.error('Authorization: User role:', userRole);
        console.error('Authorization: Required action:', action);
        
        return res.status(403).json({
          success: false,
          error: 'Forbidden: Insufficient permissions for this action'
        });
      }

      console.log('Authorization: Order access check passed');
      next();
    } catch (error) {
      console.error('Authorization: Error in requireOrderAccess middleware:', error);
      console.error('Authorization: Error stack:', error.stack);
      
      return res.status(500).json({
        success: false,
        error: 'Internal server error during authorization'
      });
    }
  };
};

module.exports = {
  requireRole,
  requireAdmin,
  requireManagerOrAdmin,
  requireFinancialAccess,
  requireContractorManagement,
  requireOwnershipOrAdmin,
  requireOrderAccess
};