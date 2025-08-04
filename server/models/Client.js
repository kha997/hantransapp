const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Client name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    maxlength: [20, 'Phone number cannot exceed 20 characters']
  },
  company: {
    type: String,
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
    maxlength: [500, 'Address cannot exceed 500 characters']
  },
  clientType: {
    type: String,
    required: [true, 'Client type is required'],
    trim: true
  },
  preferredLanguages: [{
    type: String,
    trim: true
  }],
  discountRate: {
    type: Number,
    default: 0,
    min: [0, 'Discount rate cannot be negative'],
    max: [100, 'Discount rate cannot exceed 100%']
  },
  totalOrders: {
    type: Number,
    default: 0,
    min: [0, 'Total orders cannot be negative']
  },
  totalSpent: {
    type: Number,
    default: 0,
    min: [0, 'Total spent cannot be negative']
  },
  lastOrderDate: {
    type: Date
  },
  loyaltyStatus: {
    type: String,
    enum: {
      values: ['bronze', 'silver', 'gold', 'platinum'],
      message: 'Loyalty status must be one of: bronze, silver, gold, platinum'
    },
    default: 'bronze'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for search functionality
clientSchema.index({
  name: 'text',
  email: 'text',
  company: 'text'
});

// Index for filtering
clientSchema.index({ clientType: 1, loyaltyStatus: 1, isActive: 1 });

// Virtual for full name with company
clientSchema.virtual('displayName').get(function() {
  return this.company ? `${this.name} (${this.company})` : this.name;
});

// Method to calculate loyalty status based on total spent
clientSchema.methods.updateLoyaltyStatus = function() {
  if (this.totalSpent >= 10000) {
    this.loyaltyStatus = 'platinum';
  } else if (this.totalSpent >= 5000) {
    this.loyaltyStatus = 'gold';
  } else if (this.totalSpent >= 1000) {
    this.loyaltyStatus = 'silver';
  } else {
    this.loyaltyStatus = 'bronze';
  }
};

// Pre-save middleware to update loyalty status
clientSchema.pre('save', function(next) {
  if (this.isModified('totalSpent')) {
    this.updateLoyaltyStatus();
  }
  next();
});

module.exports = mongoose.model('Client', clientSchema);