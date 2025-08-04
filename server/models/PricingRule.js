const mongoose = require('mongoose');

const pricingRuleSchema = new mongoose.Schema({
  sourceLanguage: {
    type: String,
    required: true,
    trim: true,
  },
  targetLanguage: {
    type: String,
    required: true,
    trim: true,
  },
  documentType: {
    type: String,
    required: true,
    trim: true,
  },
  pricePerWord: {
    type: Number,
    required: true,
    min: 0,
  },
  pricePerPage: {
    type: Number,
    required: true,
    min: 0,
  },
  urgencyMultiplier: {
    standard: {
      type: Number,
      required: true,
      default: 1.0,
      min: 0,
    },
    urgent: {
      type: Number,
      required: true,
      default: 1.3,
      min: 0,
    },
    express: {
      type: Number,
      required: true,
      default: 1.5,
      min: 0,
    },
  },
  minimumCharge: {
    type: Number,
    required: true,
    min: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  versionKey: false,
});

// Update the updatedAt field before saving
pricingRuleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const PricingRule = mongoose.model('PricingRule', pricingRuleSchema);

module.exports = PricingRule;