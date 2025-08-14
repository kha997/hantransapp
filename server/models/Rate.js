const mongoose = require('mongoose');

const rateSchema = new mongoose.Schema({
  contractorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contractor',
    required: [true, 'Contractor ID is required'],
    index: true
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
  specialization: {
    type: String,
    trim: true,
    default: 'general'
  },
  pricePerPage: {
    type: Number,
    required: [true, 'Price per page is required'],
    min: [0, 'Price per page cannot be negative']
  },
  pricePerWord: {
    type: Number,
    required: [true, 'Price per word is required'],
    min: [0, 'Price per word cannot be negative']
  },
  version: {
    type: Number,
    required: [true, 'Version is required'],
    default: 1
  },
  effectiveFrom: {
    type: Date,
    required: [true, 'Effective from date is required'],
    default: Date.now
  },
  effectiveTo: {
    type: Date,
    required: false,
    validate: {
      validator: function(value) {
        return !value || value > this.effectiveFrom;
      },
      message: 'Effective to date must be after effective from date'
    }
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Created by user is required']
  }
}, {
  timestamps: true
});

// Compound indexes for efficient querying
rateSchema.index({ contractorId: 1, isActive: 1, effectiveFrom: -1 });
rateSchema.index({ contractorId: 1, sourceLanguage: 1, targetLanguage: 1, documentType: 1, isActive: 1 });
rateSchema.index({ effectiveFrom: 1, effectiveTo: 1 });

// Virtual for checking if rate is currently effective
rateSchema.virtual('isCurrentlyEffective').get(function() {
  const now = new Date();
  return this.effectiveFrom <= now && (!this.effectiveTo || this.effectiveTo >= now);
});

// Method to expire current rate
rateSchema.methods.expire = async function() {
  this.effectiveTo = new Date();
  this.isActive = false;
  await this.save();
  console.log(`Rate ${this._id} expired for contractor ${this.contractorId}`);
  return this;
};

// Static method to get current rates for contractor
rateSchema.statics.getCurrentRates = async function(contractorId) {
  try {
    const now = new Date();
    const rates = await this.find({
      contractorId,
      isActive: true,
      effectiveFrom: { $lte: now },
      $or: [
        { effectiveTo: { $exists: false } },
        { effectiveTo: { $gte: now } }
      ]
    }).sort({ version: -1 });
    
    console.log(`Found ${rates.length} current rates for contractor ${contractorId}`);
    return rates;
  } catch (error) {
    console.error('Error getting current rates:', error);
    throw error;
  }
};

// Static method to get rate history for contractor
rateSchema.statics.getRateHistory = async function(contractorId, options = {}) {
  try {
    const { page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;

    const rates = await this.find({ contractorId })
      .populate('createdBy', 'email')
      .sort({ version: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await this.countDocuments({ contractorId });
    
    console.log(`Found ${rates.length} rate history records for contractor ${contractorId}`);
    
    return {
      rates,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    console.error('Error getting rate history:', error);
    throw error;
  }
};

module.exports = mongoose.model('Rate', rateSchema);