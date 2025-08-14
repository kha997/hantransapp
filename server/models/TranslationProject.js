const mongoose = require('mongoose');

const translationProjectSchema = new mongoose.Schema({
  // Project Information
  projectId: {
    type: String,
    required: true,
    unique: true,
    default: () => `PROJ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  assignedTranslator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contractor'
  },
  assignedEditor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contractor'
  },
  assignedProofreader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contractor'
  },

  // Document Information
  originalDocument: {
    fileName: String,
    filePath: String,
    fileSize: Number,
    fileType: String,
    uploadedAt: { type: Date, default: Date.now }
  },

  // Translation Settings
  sourceLanguage: { type: String, required: true },
  targetLanguage: { type: String, required: true },
  documentType: {
    type: String,
    enum: ['legal', 'medical', 'technical', 'business', 'academic', 'general'],
    default: 'general'
  },
  specialization: String,
  urgency: {
    type: String,
    enum: ['standard', 'urgent', 'express'],
    default: 'standard'
  },

  // Structure Analysis
  documentStructure: {
    sections: [{
      type: { type: String, enum: ['header', 'paragraph', 'table', 'list', 'footer', 'image'] },
      content: String,
      position: Number,
      formatting: mongoose.Schema.Types.Mixed,
      boundingBox: {
        x: Number, y: Number, width: Number, height: Number
      }
    }],
    tables: [{
      tableId: String,
      rows: Number,
      columns: Number,
      cells: [{
        rowIndex: Number,
        columnIndex: Number,
        content: String,
        formatting: mongoose.Schema.Types.Mixed
      }]
    }],
    images: [{
      imageId: String,
      position: { x: Number, y: Number },
      size: { width: Number, height: Number },
      caption: String
    }]
  },

  // Glossary and Terminology
  appliedGlossaries: [{
    glossaryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Glossary' },
    termCount: Number
  }],
  customTerms: [{
    source: String,
    target: String,
    context: String,
    approved: { type: Boolean, default: false }
  }],

  // Translation Pipeline Status
  pipelineStatus: {
    structureAnalysis: {
      status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
      completedAt: Date,
      details: String
    },
    machineTranslation: {
      status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
      completedAt: Date,
      provider: String,
      confidence: Number
    },
    humanTranslation: {
      status: { type: String, enum: ['pending', 'in_progress', 'completed', 'revision_needed'], default: 'pending' },
      startedAt: Date,
      completedAt: Date,
      translatorNotes: String
    },
    editing: {
      status: { type: String, enum: ['pending', 'in_progress', 'completed', 'revision_needed'], default: 'pending' },
      startedAt: Date,
      completedAt: Date,
      editorNotes: String
    },
    proofreading: {
      status: { type: String, enum: ['pending', 'in_progress', 'completed', 'revision_needed'], default: 'pending' },
      startedAt: Date,
      completedAt: Date,
      proofreaderNotes: String
    },
    qualityAssurance: {
      status: { type: String, enum: ['pending', 'processing', 'passed', 'failed'], default: 'pending' },
      completedAt: Date,
      score: Number,
      issues: [String]
    },
    finalDelivery: {
      status: { type: String, enum: ['pending', 'ready', 'delivered'], default: 'pending' },
      deliveredAt: Date,
      deliveryMethod: String
    }
  },

  // Version Management
  versions: [{
    versionNumber: { type: Number, default: 1 },
    stage: { type: String, enum: ['machine', 'translation', 'editing', 'proofreading', 'final'] },
    filePath: String,
    createdAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changes: String,
    approved: { type: Boolean, default: false }
  }],

  // Quality Metrics
  qualityMetrics: {
    wordCount: Number,
    characterCount: Number,
    translationMemoryMatches: {
      exact: Number,
      fuzzy: Number,
      noMatch: Number
    },
    consistencyScore: Number,
    terminologyAccuracy: Number,
    formatPreservation: Number,
    overallScore: Number
  },

  // Comments and Feedback
  comments: [{
    commentId: String,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    stage: String,
    position: {
      section: String,
      paragraph: Number,
      sentence: Number
    },
    content: String,
    type: { type: String, enum: ['suggestion', 'correction', 'question', 'approval'] },
    status: { type: String, enum: ['open', 'resolved', 'rejected'], default: 'open' },
    createdAt: { type: Date, default: Date.now },
    resolvedAt: Date,
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],

  // Project Status
  status: {
    type: String,
    enum: ['created', 'analyzing', 'translating', 'editing', 'proofreading', 'qa', 'ready', 'delivered', 'archived'],
    default: 'created'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },

  // Deadlines
  estimatedDelivery: Date,
  actualDelivery: Date,
  clientDeadline: Date,

  // Pricing
  pricing: {
    wordRate: Number,
    totalWords: Number,
    basePrice: Number,
    urgencyMultiplier: Number,
    specialtyMultiplier: Number,
    finalPrice: Number
  },

  // Metadata
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

// Indexes for performance
translationProjectSchema.index({ projectId: 1 });
translationProjectSchema.index({ clientId: 1 });
translationProjectSchema.index({ status: 1 });
translationProjectSchema.index({ assignedTranslator: 1 });
translationProjectSchema.index({ createdAt: -1 });

// Update timestamp on save
translationProjectSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Methods
translationProjectSchema.methods.updatePipelineStatus = function(stage, status, details) {
  if (this.pipelineStatus[stage]) {
    this.pipelineStatus[stage].status = status;
    this.pipelineStatus[stage].completedAt = status === 'completed' ? new Date() : null;
    if (details) this.pipelineStatus[stage].details = details;
  }
};

translationProjectSchema.methods.addVersion = function(stage, filePath, createdBy, changes) {
  const versionNumber = this.versions.length + 1;
  this.versions.push({
    versionNumber,
    stage,
    filePath,
    createdBy,
    changes
  });
  return versionNumber;
};

translationProjectSchema.methods.addComment = function(userId, stage, position, content, type) {
  const commentId = `COMMENT-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  this.comments.push({
    commentId,
    userId,
    stage,
    position,
    content,
    type
  });
  return commentId;
};

module.exports = mongoose.model('TranslationProject', translationProjectSchema);