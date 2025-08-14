const { randomUUID } = require('crypto');

const User = require('../models/User');
const { hashPassword, validatePassword } = require('../utils/password');

class UserService {
  // Get user by ID
  static async getUserById(userId) {
    try {
      console.log(`UserService: Fetching user with ID: ${userId}`);
      
      if (!userId) {
        throw new Error('User ID is required');
      }

      const user = await User.findById(userId).select('-password');
      
      if (!user) {
        console.log(`UserService: User with ID ${userId} not found`);
        throw new Error(`User with ID ${userId} not found`);
      }

      console.log(`UserService: User found: ${user.email}`);
      return user;
    } catch (error) {
      console.error('UserService: Error fetching user:', error.message);
      throw error;
    }
  }

  // Create new user
  static async createUser(userData) {
    try {
      console.log('UserService: Creating new user:', { 
        name: userData.name, 
        email: userData.email, 
        role: userData.role 
      });

      // Hash password before saving
      const hashedPassword = await hashPassword(userData.password);

      const user = new User({
        ...userData,
        password: hashedPassword
      });

      const savedUser = await user.save();
      console.log(`UserService: User created successfully with ID: ${savedUser._id}`);

      // Return user without password
      const userResponse = savedUser.toObject();
      delete userResponse.password;
      return userResponse;
    } catch (error) {
      console.error('UserService: Error creating user:', error);
      throw error;
    }
  }

  // Authenticate user with email and password
  static async authenticateUser(email, password) {
    try {
      console.log(`UserService: Authenticating user: ${email}`);

      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      // Find user by email (include password for validation)
      const user = await User.findOne({ email: email.toLowerCase() });

      if (!user) {
        console.log(`UserService: User not found: ${email}`);
        return null;
      }

      console.log(`UserService: User found: ${user.email}, checking password...`);

      // Validate password
      const isValidPassword = await validatePassword(password, user.password);

      if (!isValidPassword) {
        console.log(`UserService: Invalid password for user: ${email}`);
        return null;
      }

      console.log(`UserService: Authentication successful for user: ${email}`);

      // Return user without password
      const userResponse = user.toObject();
      delete userResponse.password;
      return userResponse;
    } catch (error) {
      console.error('UserService: Error authenticating user:', error);
      throw error;
    }
  }

  // Update user's last login timestamp
  static async updateLastLogin(userId) {
    try {
      console.log(`UserService: Updating last login for user: ${userId}`);

      const user = await User.findByIdAndUpdate(
        userId,
        { lastLogin: new Date() },
        { new: true }
      );

      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }

      console.log(`UserService: Last login updated successfully for user: ${user.email}`);
      return user;
    } catch (error) {
      console.error('UserService: Error updating last login:', error);
      throw error;
    }
  }

  // Update user profile
  static async updateUser(userId, updateData) {
    try {
      console.log(`UserService: Updating user ${userId} with data:`, updateData);

      // Remove sensitive fields that shouldn't be updated directly
      const { password, ...safeUpdateData } = updateData;

      const user = await User.findByIdAndUpdate(
        userId,
        safeUpdateData,
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }

      console.log(`UserService: User updated successfully: ${user.email}`);
      return user;
    } catch (error) {
      console.error('UserService: Error updating user:', error);
      throw error;
    }
  }

  // Change user password
  static async changePassword(userId, currentPassword, newPassword) {
    try {
      console.log(`UserService: Changing password for user: ${userId}`);

      const user = await User.findById(userId);
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }

      // Validate current password
      const isValidPassword = await validatePassword(currentPassword, user.password);
      if (!isValidPassword) {
        throw new Error('Current password is incorrect');
      }

      // Hash new password
      const hashedNewPassword = await hashPassword(newPassword);

      // Update password
      user.password = hashedNewPassword;
      await user.save();

      console.log(`UserService: Password changed successfully for user: ${user.email}`);
      return true;
    } catch (error) {
      console.error('UserService: Error changing password:', error);
      throw error;
    }
  }
}

module.exports = UserService;