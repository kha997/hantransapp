const mongoose = require('mongoose');

const systemSettingsSchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: true,
    trim: true,
    default: 'HANU Translation Company'
  },
  companyAddress: {
    type: String,
    required: false,
    trim: true,
    default: ''
  },
  companyPhone: {
    type: String,
    required: false,
    trim: true,
    default: ''
  },
  companyEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: 'Please enter a valid email address'
    },
    default: 'info@hanu.com'
  },
  defaultCurrency: {
    type: String,
    required: true,
    enum: ['USD', 'EUR', 'VND', 'JPY', 'GBP'],
    default: 'VND'
  },
  taxRate: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 10
  },
  paymentTerms: {
    type: String,
    required: true,
    default: '30 days'
  },
  defaultPageWordCount: {
    type: Number,
    required: true,
    min: 1,
    default: 300
  },
  supportedLanguages: {
    type: [String],
    default: ['English', 'Vietnamese', 'Spanish', 'French', 'German', 'Japanese', 'Korean', 'Chinese', 'Thai', 'Indonesian']
  },
  documentTypes: {
    type: [String],
    default: ['General', 'Legal', 'Medical', 'Technical', 'Business', 'Academic', 'Marketing', 'Financial']
  },
  emailTemplates: {
    orderConfirmation: {
      type: String,
      default: 'Dear {clientName}, your order #{orderNumber} has been confirmed. We will process it shortly.'
    },
    statusUpdate: {
      type: String,
      default: 'Dear {clientName}, your order #{orderNumber} status has been updated to {status}.'
    },
    paymentReminder: {
      type: String,
      default: 'Dear {clientName}, this is a reminder that payment for order #{orderNumber} is due.'
    }
  },
  maxFileSize: {
    type: Number,
    required: true,
    min: 1,
    default: 10485760 // 10MB in bytes
  },
  allowedFileTypes: {
    type: [String],
    default: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt']
  }
}, {
  timestamps: true,
  versionKey: false
});

// Ensure only one settings document exists
systemSettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    console.log('SystemSettings: No settings found, creating default settings');
    settings = new this({});
    await settings.save();
    console.log('SystemSettings: Default settings created');
  }
  return settings;
};

systemSettingsSchema.statics.updateSettings = async function(updates) {
  let settings = await this.findOne();
  if (!settings) {
    console.log('SystemSettings: No settings found, creating new settings with updates');
    settings = new this(updates);
  } else {
    console.log('SystemSettings: Updating existing settings');
    Object.assign(settings, updates);
  }
  await settings.save();
  console.log('SystemSettings: Settings updated successfully');
  return settings;
};

const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);

module.exports = SystemSettings;