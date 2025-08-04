const { randomUUID } = require('crypto');

const User = require('../models/User.js');
const { generatePasswordHash, validatePassword } = require('../utils/password.js');

class UserService {
  static async list() {
    try {
      return User.find();
    } catch (err) {
      throw new Error(`Database error while listing users: ${err}`);
    }
  }

  static async get(id) {
    try {
      return User.findOne({ _id: id }).exec();
    } catch (err) {
      throw new Error(`Database error while getting the user by their ID: ${err}`);
    }
  }

  static async getByEmail(email) {
    try {
      return User.findOne({ email }).exec();
    } catch (err) {
      throw new Error(`Database error while getting the user by their email: ${err}`);
    }
  }

  static async update(id, data) {
    try {
      return User.findOneAndUpdate({ _id: id }, data, { new: true, upsert: false });
    } catch (err) {
      throw new Error(`Database error while updating user ${id}: ${err}`);
    }
  }

  static async delete(id) {
    try {
      const result = await User.deleteOne({ _id: id }).exec();
      return (result.deletedCount === 1);
    } catch (err) {
      throw new Error(`Database error while deleting user ${id}: ${err}`);
    }
  }

  static async authenticateWithPassword(email, password) {
    if (!email) throw new Error('Email is required');
    if (!password) throw new Error('Password is required');

    try {
      console.log(`[AUTH] Attempting to authenticate user: ${email}`);
      const user = await User.findOne({email}).exec();
      
      if (!user) {
        console.log(`[AUTH] User not found: ${email}`);
        return null;
      }

      console.log(`[AUTH] User found: ${email}, stored password hash: ${user.password}`);
      console.log(`[AUTH] Attempting to validate password for user: ${email}`);
      console.log(`[AUTH] Plain password length: ${password.length}`);
      console.log(`[AUTH] Stored hash length: ${user.password.length}`);
      
      const passwordValid = await validatePassword(password, user.password);
      console.log(`[AUTH] Password validation result for ${email}: ${passwordValid}`);
      
      if (!passwordValid) {
        console.log(`[AUTH] Password validation failed for user: ${email}`);
        return null;
      }

      user.lastLoginAt = Date.now();
      const updatedUser = await user.save();
      console.log(`[AUTH] User ${email} authenticated successfully`);
      return updatedUser;
    } catch (err) {
      console.error(`[AUTH] Authentication error for ${email}: ${err.message}`);
      console.error(`[AUTH] Authentication error stack: ${err.stack}`);
      throw new Error(`Database error while authenticating user ${email} with password: ${err}`);
    }
  }

  static async create({ email, password, role = 'client', company = '', address = {} }) {
    if (!email) throw new Error('Email is required');
    if (!password) throw new Error('Password is required');

    const existingUser = await UserService.getByEmail(email);
    if (existingUser) throw new Error('User with this email already exists');

    console.log(`[CREATE] Creating user: ${email} with password length: ${password.length}`);
    const hash = await generatePasswordHash(password);
    console.log(`[CREATE] Generated password hash for ${email}: ${hash}`);
    console.log(`[CREATE] Hash length: ${hash.length}`);

    try {
      const userData = {
        email,
        password: hash,
        role,
      };

      if (company) {
        userData.company = company;
      }

      if (address && Object.keys(address).length > 0) {
        userData.address = {
          street: address.street || '',
          city: address.city || '',
          state: address.state || '',
          zipCode: address.zipCode || '',
          country: address.country || '',
        };
      }

      const user = new User(userData);
      await user.save();

      console.log(`[CREATE] New user created: ${email} with role: ${role}`);
      console.log(`[CREATE] Saved user password hash: ${user.password}`);
      return user;
    } catch (err) {
      console.error(`[CREATE] Error creating user ${email}: ${err.message}`);
      throw new Error(`Database error while creating new user: ${err}`);
    }
  }

  static async setPassword(user, password) {
    if (!password) throw new Error('Password is required');
    user.password = await generatePasswordHash(password); // eslint-disable-line

    try {
      if (!user.isNew) {
        await user.save();
      }

      return user;
    } catch (err) {
      throw new Error(`Database error while setting user password: ${err}`);
    }
  }
}

module.exports = UserService;