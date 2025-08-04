const mongoose = require('mongoose');

const contractorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Contractor name is required'],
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
  languagePairs: [{
    source: {
      type: String,
      required: [true, 'Source language is required'],
      trim: true
    },
    target: {
      type: String,
      required: [true, 'Target language is required'],
      trim: true
    }
  }],
  specializations: [{
    type: String,
    trim: true
  }],
  certifications: [{
    type: String,
    trim: true
  }],
  ratePerWord: {
    type: Number,
    required: [true, 'Rate per word is required'],
    min: [0, 'Rate per word cannot be negative']
  },
  ratePerPage: {
    type: Number,
    required: [true, 'Rate per page is required'],
    min: [0, 'Rate per page cannot be negative']
  },
  qualityRating: {
    type: Number,
    default: 0,
    min: [0, 'Quality rating cannot be negative'],
    max: [5, 'Quality rating cannot exceed 5']
  },
  deadlineCompliance: {
    type: Number,
    default: 0,
    min: [0, 'Deadline compliance cannot be negative'],
    max: [100, 'Deadline compliance cannot exceed 100']
  },
  totalJobsCompleted: {
    type: Number,
    default: 0,
    min: [0, 'Total jobs completed cannot be negative']
  },
  totalEarnings: {
    type: Number,
    default: 0,
    min: [0, 'Total earnings cannot be negative']
  },
  availability: {
    type: String,
    enum: {
      values: ['available', 'busy', 'unavailable'],
      message: 'Availability must be one of: available, busy, unavailable'
    },
    default: 'available'
  },
  lastActive: {
    type: Date,
    default: Date.now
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
contractorSchema.index({
  name: 'text',
  email: 'text',
  specializations: 'text'
});

// Index for filtering
contractorSchema.index({ availability: 1, isActive: 1 });
contractorSchema.index({ 'languagePairs.source': 1, 'languagePairs.target': 1 });
contractorSchema.index({ specializations: 1 });

// Virtual for display name
contractorSchema.virtual('displayName').get(function() {
  return this.name;
});

// Method to update performance metrics
contractorSchema.methods.updatePerformanceMetrics = function(jobData) {
  if (jobData.completed) {
    this.totalJobsCompleted += 1;
  }
  if (jobData.earnings) {
    this.totalEarnings += jobData.earnings;
  }
  if (jobData.qualityRating) {
    // Calculate weighted average quality rating
    const totalRatings = this.totalJobsCompleted;
    this.qualityRating = ((this.qualityRating * (totalRatings - 1)) + jobData.qualityRating) / totalRatings;
  }
  if (jobData.onTime !== undefined) {
    // Update deadline compliance percentage
    const totalJobs = this.totalJobsCompleted;
    const currentCompliantJobs = Math.round((this.deadlineCompliance / 100) * (totalJobs - 1));
    const newCompliantJobs = currentCompliantJobs + (jobData.onTime ? 1 : 0);
    this.deadlineCompliance = Math.round((newCompliantJobs / totalJobs) * 100);
  }
};

// Pre-save middleware to update lastActive
contractorSchema.pre('save', function(next) {
  if (this.isModified() && !this.isModified('lastActive')) {
    this.lastActive = new Date();
  }
  next();
});

module.exports = mongoose.model('Contractor', contractorSchema);