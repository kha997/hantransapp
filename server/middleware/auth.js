const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to verify JWT token and authenticate user
 */
const requireUser = async (req, res, next) => {
  try {
    console.log('Auth middleware: Checking authentication');
    
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      console.log('Auth middleware: No token provided');
      return res.status(401).json({
        success: false,
        error: 'Không có token xác thực. Vui lòng đăng nhập.'
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET); // INPUT_REQUIRED {JWT secret key for token verification}
      console.log('Auth middleware: Token decoded successfully for user:', decoded.userId);
      
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        console.log('Auth middleware: User not found for ID:', decoded.userId);
        return res.status(401).json({
          success: false,
          error: 'Người dùng không tồn tại.'
        });
      }

      if (!user.isActive) {
        console.log('Auth middleware: User account is inactive:', user.email);
        return res.status(401).json({
          success: false,
          error: 'Tài khoản đã bị vô hiệu hóa.'
        });
      }

      req.user = user;
      console.log('Auth middleware: User authenticated successfully:', user.email, 'Role:', user.role);
      next();
    } catch (tokenError) {
      console.error('Auth middleware: Token verification failed:', tokenError.message);
      return res.status(401).json({
        success: false,
        error: 'Token không hợp lệ.'
      });
    }
  } catch (error) {
    console.error('Auth middleware: Unexpected error:', error);
    console.error('Auth middleware: Error stack:', error.stack);
    return res.status(500).json({
      success: false,
      error: 'Lỗi xác thực người dùng.'
    });
  }
};

/**
 * Middleware to check if user has required role(s)
 */
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      console.log('Role middleware: Checking role authorization');
      console.log('Role middleware: User role:', req.user?.role);
      console.log('Role middleware: Allowed roles:', allowedRoles);

      if (!req.user) {
        console.log('Role middleware: No user found in request');
        return res.status(401).json({
          success: false,
          error: 'Người dùng chưa được xác thực.'
        });
      }

      if (!allowedRoles.includes(req.user.role)) {
        console.log('Role middleware: Access denied for role:', req.user.role);
        return res.status(403).json({
          success: false,
          error: 'Không có quyền truy cập chức năng này.'
        });
      }

      console.log('Role middleware: Role authorization successful');
      next();
    } catch (error) {
      console.error('Role middleware: Unexpected error:', error);
      console.error('Role middleware: Error stack:', error.stack);
      return res.status(500).json({
        success: false,
        error: 'Lỗi kiểm tra quyền truy cập.'
      });
    }
  };
};

/**
 * Optional authentication middleware - doesn't fail if no token provided
 */
const optionalAuth = async (req, res, next) => {
  try {
    console.log('Optional auth middleware: Checking for optional authentication');
    
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      console.log('Optional auth middleware: No token provided, continuing without auth');
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET); // INPUT_REQUIRED {JWT secret key for token verification}
      console.log('Optional auth middleware: Token decoded successfully for user:', decoded.userId);
      
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
        console.log('Optional auth middleware: User authenticated:', user.email);
      } else {
        console.log('Optional auth middleware: User not found or inactive, continuing without auth');
      }
    } catch (tokenError) {
      console.log('Optional auth middleware: Token verification failed, continuing without auth:', tokenError.message);
    }

    next();
  } catch (error) {
    console.error('Optional auth middleware: Unexpected error:', error);
    console.error('Optional auth middleware: Error stack:', error.stack);
    // Don't fail the request, just continue without authentication
    next();
  }
};

module.exports = {
  requireUser,
  requireRole,
  optionalAuth
};