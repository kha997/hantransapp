const express = require('express');
const { requireUser } = require('./middleware/auth.js');
const UserService = require('../services/userService.js');

const router = express.Router();

// Get current user profile
router.get('/me', requireUser, async (req, res) => {
  try {
    console.log(`Fetching profile for user: ${req.user.email}`);
    
    // req.user is already populated by the requireUser middleware
    const user = await UserService.get(req.user._id);
    
    if (!user) {
      console.error(`User not found: ${req.user._id}`);
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    console.log(`Profile retrieved successfully for user: ${user.email}`);
    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(`Error fetching user profile: ${error.message}`);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error while fetching profile' 
    });
  }
});

module.exports = router;