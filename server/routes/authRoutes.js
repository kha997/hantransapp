const express = require('express');
const router = express.Router();
const UserService = require('../services/userService');
const { generateAccessToken, generateRefreshToken } = require('../utils/auth');

console.log('[AUTH_ROUTES] Auth routes loading...');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  console.log('[AUTH_ROUTES] Login attempt received');
  console.log('[AUTH_ROUTES] Request body:', { 
    email: req.body.email, 
    password: req.body.password ? '***' : undefined 
  });

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('[AUTH_ROUTES] Missing email or password');
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    console.log('[AUTH_ROUTES] Attempting to authenticate user:', email);
    const user = await UserService.authenticateUser(email, password);
    
    if (!user) {
      console.log('[AUTH_ROUTES] Authentication failed for user:', email);
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    console.log('[AUTH_ROUTES] User authenticated successfully:', {
      id: user._id,
      email: user.email,
      role: user.role
    });

    // FIXED: Ensure user object has _id field for JWT generation
    const userForToken = {
      _id: user._id || user.id,
      email: user.email,
      role: user.role,
      name: user.name
    };

    console.log('[AUTH_ROUTES] User object for token generation:', {
      _id: userForToken._id,
      email: userForToken.email,
      role: userForToken.role,
      name: userForToken.name
    });

    // Generate tokens
    console.log('[AUTH_ROUTES] Generating access token...');
    const accessToken = generateAccessToken(userForToken);
    console.log('[AUTH_ROUTES] Access token generated, length:', accessToken.length);

    console.log('[AUTH_ROUTES] Generating refresh token...');
    const refreshToken = generateRefreshToken(userForToken);
    console.log('[AUTH_ROUTES] Refresh token generated, length:', refreshToken.length);

    // Update last login
    console.log('[AUTH_ROUTES] Updating last login...');
    await UserService.updateLastLogin(user._id || user.id);
    console.log('[AUTH_ROUTES] User last login updated');

    // Prepare response user object (without sensitive data)
    const responseUser = {
      _id: user._id || user.id,
      id: user._id || user.id, // Include both for compatibility
      email: user.email,
      role: user.role,
      name: user.name
    };

    const response = {
      success: true,
      message: 'Login successful',
      user: responseUser,
      accessToken,
      refreshToken
    };

    console.log('[AUTH_ROUTES] Login response prepared:', {
      success: response.success,
      message: response.message,
      user: {
        _id: response.user._id,
        id: response.user.id,
        email: response.user.email,
        role: response.user.role
      },
      hasAccessToken: !!response.accessToken,
      hasRefreshToken: !!response.refreshToken
    });

    res.json(response);

  } catch (error) {
    console.error('[AUTH_ROUTES] Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed. Please try again.'
    });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  console.log('[AUTH_ROUTES] Registration attempt received');
  console.log('[AUTH_ROUTES] Request body:', {
    name: req.body.name,
    email: req.body.email,
    role: req.body.role,
    password: req.body.password ? '***' : undefined
  });

  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      console.log('[AUTH_ROUTES] Missing required registration fields');
      return res.status(400).json({
        success: false,
        error: 'Name, email, and password are required'
      });
    }

    console.log('[AUTH_ROUTES] Creating new user:', { name, email, role });
    const user = await UserService.createUser({
      name,
      email,
      password,
      role: role || 'client'
    });

    console.log('[AUTH_ROUTES] User created successfully:', {
      id: user._id,
      email: user.email,
      role: user.role
    });

    // FIXED: Ensure user object has _id field for JWT generation
    const userForToken = {
      _id: user._id || user.id,
      email: user.email,
      role: user.role,
      name: user.name
    };

    console.log('[AUTH_ROUTES] Generating tokens for new user...');
    const accessToken = generateAccessToken(userForToken);
    console.log('[AUTH_ROUTES] Access token generated for registration');

    // Prepare response user object
    const responseUser = {
      _id: user._id || user.id,
      id: user._id || user.id,
      email: user.email,
      role: user.role,
      name: user.name
    };

    const response = {
      success: true,
      message: 'Registration successful',
      user: responseUser,
      accessToken
    };

    console.log('[AUTH_ROUTES] Registration response prepared:', {
      success: response.success,
      user: {
        _id: response.user._id,
        email: response.user.email,
        role: response.user.role
      },
      hasAccessToken: !!response.accessToken
    });

    res.status(201).json(response);

  } catch (error) {
    console.error('[AUTH_ROUTES] Registration error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Email already exists'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Registration failed. Please try again.'
    });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  console.log('[AUTH_ROUTES] Logout request received');
  
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

console.log('[AUTH_ROUTES] Auth routes loaded successfully');
module.exports = router;