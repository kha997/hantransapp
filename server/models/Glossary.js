const mongoose = require('mongoose');

const glossarySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  
  // Language pair
  sourceLanguage: {
    type: String,
    required: true
  },
  targetLanguage: {
    type: String,
    required: true
  },

  // Domain/Specialization
  domain: {
    type: String,
    enum: ['legal', 'medical', 'technical', 'business', 'academic', 'general'],
    default: 'general'
  },
  specialization: String,

  // Terms
  terms: [{
    sourceText: {
      type: String,
      required: true,
      trim: true
    },
    targetText: {
      type: String,
      required: true,
      trim: true
    },
    context: String,
    notes: String,
    partOfSpeech: {
      type: String,
      enum: ['noun', 'verb', 'adjective', 'adverb', 'phrase', 'other']
    },
    approved: {
      type: Boolean,
      default: true
    },
    frequency: {
      type: Number,
      default: 0
    },
    lastUsed: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Usage statistics
  statistics: {
    totalTerms: {
      type: Number,
      default: 0
    },
    usageCount: {
      type: Number,
      default: 0
    },
    lastUsed: Date
  },

  // Access control
  isPublic: {
    type: Boolean,
    default: false
  },
  allowedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  allowedClients: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client'
  }],

  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

// Indexes
glossarySchema.index({ sourceLanguage: 1, targetLanguage: 1 });
glossarySchema.index({ domain: 1 });
glossarySchema.index({ 'terms.sourceText': 'text' });
glossarySchema.index({ 'terms.targetText': 'text' });
glossarySchema.index({ createdAt: -1 });

// Update statistics and timestamp
glossarySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  this.statistics.totalTerms = this.terms.length;
  next();
});

// Methods
glossarySchema.methods.findTerm = function(sourceText) {
  return this.terms.find(term => 
    term.sourceText.toLowerCase() === sourceText.toLowerCase() && term.approved
  );
};

glossarySchema.methods.addTerm = function(sourceText, targetText, context, createdBy) {
  // Check if term already exists
  const existingTerm = this.findTerm(sourceText);
  if (existingTerm) {
    return { success: false, message: 'Term already exists' };
  }

  this.terms.push({
    sourceText,
    targetText,
    context,
    createdBy
  });

  return { success: true, message: 'Term added successfully' };
};

glossarySchema.methods.updateUsage = function(sourceText) {
  const term = this.findTerm(sourceText);
  if (term) {
    term.frequency += 1;
    term.lastUsed = new Date();
    this.statistics.usageCount += 1;
    this.statistics.lastUsed = new Date();
  }
};

module.exports = mongoose.model('Glossary', glossarySchema);