const mongoose = require('mongoose');

const documentTypeSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Tên loại tài liệu là bắt buộc.'], 
    unique: true, 
    trim: true 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('DocumentType', documentTypeSchema);
