const jwt = require('jsonwebtoken');
const User = require('../../models/User');

console.log('[AUTH_MIDDLEWARE] Auth middleware loading...');

const requireUser = async (req, res, next) => {
  console.log('[AUTH_MIDDLEWARE] requireUser called for:', req.method, req.path);
  
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    console.log('[AUTH_MIDDLEWARE] Authorization header:', authHeader ? `Bearer ${authHeader.substring(7, 20)}...` : 'Not provided');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('[AUTH_MIDDLEWARE] No valid authorization header found');
      return res.status(401).json({
        success: false,
        error: 'Access token required'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    console.log('[AUTH_MIDDLEWARE] Extracted token length:', token.length);
    console.log('[AUTH_MIDDLEWARE] Token preview:', token.substring(0, 50) + '...');

    // Verify token
    console.log('[AUTH_MIDDLEWARE] Verifying JWT token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    console.log('[AUTH_MIDDLEWARE] JWT decoded successfully:', {
      userId: decoded.userId,
      id: decoded.id,
      _id: decoded._id,
      email: decoded.email,
      role: decoded.role,
      iat: decoded.iat,
      exp: decoded.exp
    });

    // Extract user ID from token (try multiple field names)
    const userId = decoded.userId || decoded.id || decoded._id || decoded.sub;
    console.log('[AUTH_MIDDLEWARE] Extracted user ID:', userId);

    if (!userId) {
      console.error('[AUTH_MIDDLEWARE] No user ID found in token payload');
      return res.status(401).json({
        success: false,
        error: 'Invalid token payload'
      });
    }

    // Fetch user from database
    console.log('[AUTH_MIDDLEWARE] Fetching user from database with ID:', userId);
    const user = await User.findById(userId);
    
    if (!user) {
      console.log('[AUTH_MIDDLEWARE] User not found in database with ID:', userId);
      return res.status(401).json({
        success: false,
        error: 'User not found'
      });
    }

    console.log('[AUTH_MIDDLEWARE] User found:', {
      id: user._id,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });

    if (!user.isActive) {
      console.log('[AUTH_MIDDLEWARE] User account is inactive:', user.email);
      return res.status(401).json({
        success: false,
        error: 'Account is inactive'
      });
    }

    // Attach user to request
    req.user = {
      _id: user._id,
      id: user._id, // Include both for compatibility
      email: user.email,
      role: user.role,
      name: user.name
    };

    console.log('[AUTH_MIDDLEWARE] User attached to request:', {
      _id: req.user._id,
      email: req.user.email,
      role: req.user.role
    });

    next();

  } catch (error) {
    console.error('[AUTH_MIDDLEWARE] Token validation error:', error);
    console.error('[AUTH_MIDDLEWARE] Error type:', error.name);
    console.error('[AUTH_MIDDLEWARE] Error message:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      console.log('[AUTH_MIDDLEWARE] Token has expired');
      return res.status(401).json({
        success: false,
        error: 'Token expired'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      console.log('[AUTH_MIDDLEWARE] Invalid JWT token');
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }

    console.log('[AUTH_MIDDLEWARE] Generic token validation error');
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }
};

console.log('[AUTH_MIDDLEWARE] Auth middleware loaded successfully');

module.exports = {
  requireUser
};