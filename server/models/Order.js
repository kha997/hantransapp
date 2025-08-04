const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Client ID is required']
  },
  clientName: {
    type: String,
    required: [true, 'Client name is required'],
    trim: true
  },
  clientEmail: {
    type: String,
    required: [true, 'Client email is required'],
    trim: true,
    lowercase: true
  },
  sourceLanguage: {
    type: String,
    required: [true, 'Source language is required'],
    trim: true
  },
  targetLanguage: {
    type: String,
    required: [true, 'Target language is required'],
    trim: true
  },
  documentType: {
    type: String,
    required: [true, 'Document type is required'],
    trim: true
  },
  wordCount: {
    type: Number,
    required: [true, 'Word count is required'],
    min: [1, 'Word count must be at least 1']
  },
  pageCount: {
    type: Number,
    required: [true, 'Page count is required'],
    min: [1, 'Page count must be at least 1']
  },
  urgencyLevel: {
    type: String,
    enum: {
      values: ['standard', 'urgent', 'express'],
      message: 'Urgency level must be one of: standard, urgent, express'
    },
    required: [true, 'Urgency level is required'],
    default: 'standard'
  },
  needsNotarization: {
    type: Boolean,
    default: false
  },
  specialInstructions: {
    type: String,
    trim: true,
    maxlength: [2000, 'Special instructions cannot exceed 2000 characters']
  },
  status: {
    type: String,
    enum: {
      values: ['new', 'quoted', 'awaiting_payment', 'paid', 'in_progress', 'completed', 'delivered', 'archived'],
      message: 'Status must be one of: new, quoted, awaiting_payment, paid, in_progress, completed, delivered, archived'
    },
    default: 'new'
  },
  basePrice: {
    type: Number,
    required: [true, 'Base price is required'],
    min: [0, 'Base price cannot be negative']
  },
  urgencyFee: {
    type: Number,
    default: 0,
    min: [0, 'Urgency fee cannot be negative']
  },
  notarizationFee: {
    type: Number,
    default: 0,
    min: [0, 'Notarization fee cannot be negative']
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative']
  },
  estimatedDelivery: {
    type: Date,
    required: [true, 'Estimated delivery date is required']
  },
  actualDelivery: {
    type: Date
  },
  assignedContractors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contractor'
  }],
  files: [{
    name: {
      type: String,
      required: [true, 'File name is required']
    },
    url: {
      type: String,
      required: [true, 'File URL is required']
    },
    type: {
      type: String,
      enum: {
        values: ['source', 'translated', 'final'],
        message: 'File type must be one of: source, translated, final'
      },
      required: [true, 'File type is required']
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for search functionality
orderSchema.index({
  clientName: 'text',
  clientEmail: 'text',
  sourceLanguage: 1,
  targetLanguage: 1,
  documentType: 1
});

// Index for filtering and sorting
orderSchema.index({ status: 1, isActive: 1 });
orderSchema.index({ clientId: 1, isActive: 1 });
orderSchema.index({ assignedContractors: 1, isActive: 1 });
orderSchema.index({ createdAt: -1 });

// Virtual for order number (using last 6 characters of _id)
orderSchema.virtual('orderNumber').get(function() {
  return this._id.toString().slice(-6).toUpperCase();
});

// Method to calculate total price
orderSchema.methods.calculateTotalPrice = function() {
  this.totalPrice = this.basePrice + this.urgencyFee + this.notarizationFee;
  return this.totalPrice;
};

// Pre-save middleware to calculate total price
orderSchema.pre('save', function(next) {
  if (this.isModified('basePrice') || this.isModified('urgencyFee') || this.isModified('notarizationFee')) {
    this.calculateTotalPrice();
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);