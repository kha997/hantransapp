const jwt = require('jsonwebtoken');

console.log('Auth utils: Loading JWT utilities...');

const generateAccessToken = (user) => {
  console.log('Auth utils: Generating access token for user:', {
    id: user._id,
    email: user.email,
    role: user.role,
    name: user.name
  });

  const payload = {
    userId: user._id.toString(), // Use userId instead of sub
    id: user._id.toString(),     // Also include id for compatibility
    _id: user._id.toString(),    // Also include _id for compatibility
    email: user.email,
    role: user.role,
    name: user.name || user.email.split('@')[0], // Fallback name
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  };

  console.log('Auth utils: JWT payload being signed:', payload);

  const token = jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key');
  
  console.log('Auth utils: Access token generated successfully');
  return token;
};

const generateRefreshToken = (user) => {
  console.log('Auth utils: Generating refresh token for user:', user.email);

  const payload = {
    userId: user._id.toString(),
    id: user._id.toString(),
    _id: user._id.toString(),
    email: user.email,
    role: user.role,
    name: user.name || user.email.split('@')[0],
    type: 'refresh',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days
  };

  console.log('Auth utils: Refresh token payload:', payload);

  const token = jwt.sign(payload, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'your-refresh-secret');
  
  console.log('Auth utils: Refresh token generated successfully');
  return token;
};

console.log('Auth utils: JWT utilities loaded successfully');

module.exports = {
  generateAccessToken,
  generateRefreshToken
};