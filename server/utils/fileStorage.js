const multer = require('multer');
const path = require('path');
const fs = require('fs');

console.log('FileStorage: Starting to load fileStorage.js file...');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
console.log('FileStorage: Uploads directory path:', uploadsDir);

if (!fs.existsSync(uploadsDir)) {
  console.log('FileStorage: Uploads directory does not exist, creating...');
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('FileStorage: Uploads directory created successfully');
} else {
  console.log('FileStorage: Uploads directory already exists');
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log('FileStorage: Setting destination for file:', file.originalname);
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    console.log('FileStorage: Generating filename for file:', file.originalname);
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const filename = `${file.fieldname}-${uniqueSuffix}${extension}`;
    console.log('FileStorage: Generated filename:', filename);
    cb(null, filename);
  }
});

// File filter to allow only specific file types
const fileFilter = (req, file, cb) => {
  console.log('FileStorage: Filtering file:', file.originalname, 'MIME type:', file.mimetype);
  
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/gif'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    console.log('FileStorage: File type allowed:', file.mimetype);
    cb(null, true);
  } else {
    console.error('FileStorage: Invalid file type rejected:', file.mimetype);
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX, TXT, and image files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

console.log('FileStorage: Multer upload middleware configured successfully');

// Utility function to delete file from filesystem
const deleteFile = (filePath) => {
  console.log('FileStorage: Attempting to delete file:', filePath);
  
  return new Promise((resolve, reject) => {
    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('FileStorage: Error deleting file:', filePath, err);
        reject(err);
      } else {
        if (err && err.code === 'ENOENT') {
          console.log('FileStorage: File does not exist, nothing to delete:', filePath);
        } else {
          console.log('FileStorage: File deleted successfully:', filePath);
        }
        resolve();
      }
    });
  });
};

// Utility function to check if file exists
const fileExists = (filePath) => {
  console.log('FileStorage: Checking if file exists:', filePath);
  const exists = fs.existsSync(filePath);
  console.log('FileStorage: File exists result:', exists);
  return exists;
};

console.log('FileStorage: fileStorage.js loaded successfully');

module.exports = {
  upload,
  deleteFile,
  fileExists,
  uploadsDir
};