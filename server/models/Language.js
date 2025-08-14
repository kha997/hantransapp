const mongoose = require('mongoose');

const languageSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Tên ngôn ngữ là bắt buộc.'], 
    unique: true, 
    trim: true 
  },
  code: { 
    type: String, 
    required: [true, 'Mã ngôn ngữ là bắt buộc.'], 
    unique: true, 
    trim: true, 
    lowercase: true 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Language', languageSchema);
