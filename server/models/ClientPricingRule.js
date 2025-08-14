const mongoose = require('mongoose');

const clientPricingRuleSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  sourceLanguage: {
    type: String,
    required: true,
    trim: true
  },
  targetLanguage: {
    type: String,
    required: true,
    trim: true
  },
  documentType: {
    type: String,
    required: true,
    trim: true
  },
  unitType: {
    type: String,
    enum: ['Page', 'Set', 'Word'],
    required: true
  },
  baseRate: {
    type: Number,
    required: true,
    min: 0
  },
  specializationRate: {
    type: Number,
    default: 1.0,
    min: 1.0
  },
  sealFees: {
    Company: { type: Number, default: 0, min: 0 },
    VPCC: { type: Number, default: 0, min: 0 },
    Justice: { type: Number, default: 0, min: 0 }
  },
  printingFeePerCopy: {
    type: Number,
    default: 5000, // 5,000 VND per copy
    min: 0
  },
  defaultUrgencyRate: {
    type: Number,
    default: 0.3, // 30%
    min: 0
  },
  defaultVatRate: {
    type: Number,
    default: 0.1, // 10%
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  effectiveFrom: {
    type: Date,
    default: Date.now
  },
  effectiveTo: {
    type: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for efficient querying
clientPricingRuleSchema.index({ 
  clientId: 1, 
  sourceLanguage: 1, 
  targetLanguage: 1, 
  documentType: 1,
  isActive: 1 
});

// Index for effective date range queries
clientPricingRuleSchema.index({ effectiveFrom: 1, effectiveTo: 1 });

module.exports = mongoose.model('ClientPricingRule', clientPricingRuleSchema);