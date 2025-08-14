const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const DocumentService = require('../services/documentService');
const { requireUser } = require('./middleware/auth');
const { requireRole } = require('./middleware/authorization');

console.log('DocumentRoutes: Starting to load document routes...');

// --- Cấu hình Multer để xử lý việc tải tệp lên ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Đảm bảo thư mục 'uploads/documents' đã tồn tại
    const fs = require('fs');
    const uploadsDir = path.join(__dirname, '../uploads/documents');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Tạo một tên tệp duy nhất để tránh trùng lặp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    console.log('DocumentRoutes: File filter - checking file:', {
      fieldname: file.fieldname,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size
    });

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/octet-stream' // Allow octet-stream for translated files
    ];

    // Additional check for file extensions if MIME type is generic
    const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['pdf', 'doc', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'gif'];

    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
      console.log('DocumentRoutes: File accepted:', file.originalname);
      cb(null, true);
    } else {
      console.log('DocumentRoutes: File rejected - invalid type:', file.mimetype, 'extension:', fileExtension);
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, TXT, and image files are allowed.'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

console.log('DocumentRoutes: Multer configuration completed');

// --- Helper để bắt lỗi trong các hàm async ---
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// --- Middleware ---
// Yêu cầu người dùng phải đăng nhập để truy cập tất cả các route này
router.use(requireUser);
console.log('DocumentRoutes: Auth middleware applied');

// --- Route Handlers (Controllers) ---

const getDocuments = async (req, res) => {
  console.log('DocumentRoutes: GET /documents - Query params:', JSON.stringify(req.query, null, 2));
  console.log('DocumentRoutes: User:', req.user.email, 'Role:', req.user.role);
  
  try {
    const result = await DocumentService.getDocuments(req.query, req.query);
    console.log('DocumentRoutes: DocumentService returned result with', result.documents?.length || 0, 'documents');
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error('DocumentRoutes: Error in getDocuments:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

const createDocument = async (req, res) => {
  console.log('DocumentRoutes: POST /documents/upload - User:', req.user.email);
  console.log('DocumentRoutes: Request body:', JSON.stringify(req.body, null, 2));
  console.log('DocumentRoutes: File received:', req.file ? req.file.originalname : 'No file');
  
  try {
    if (!req.file) {
      console.log('DocumentRoutes: No file uploaded');
      return res.status(400).json({ success: false, error: 'Không có tệp nào được tải lên.' });
    }
    
    // Gắn ID của người dùng đã tải tệp lên vào dữ liệu
    const documentData = {
      ...req.body,
      uploadedBy: req.user._id
    };
    
    console.log('DocumentRoutes: Creating document with data:', JSON.stringify(documentData, null, 2));
    const newDocument = await DocumentService.createDocument(documentData, req.file);
    console.log('DocumentRoutes: Document created successfully:', newDocument._id);
    
    res.status(201).json({ success: true, data: newDocument, message: 'Tài liệu đã được tải lên thành công.' });
  } catch (error) {
    console.error('DocumentRoutes: Error in createDocument:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

const getDocumentById = async (req, res) => {
    console.log('DocumentRoutes: GET /documents/:id - Document ID:', req.params.id);
    console.log('DocumentRoutes: User:', req.user.email);
    
    try {
        const document = await DocumentService.getDocumentById(req.params.id);
        console.log('DocumentRoutes: Document retrieved successfully:', document._id);
        res.status(200).json({ success: true, data: document });
    } catch (error) {
        console.error('DocumentRoutes: Error in getDocumentById:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

const updateDocument = async (req, res) => {
    console.log('DocumentRoutes: PUT /documents/:id - Document ID:', req.params.id);
    console.log('DocumentRoutes: Update data:', JSON.stringify(req.body, null, 2));
    console.log('DocumentRoutes: User:', req.user.email);
    
    try {
        const updatedDocument = await DocumentService.updateDocument(req.params.id, req.body);
        console.log('DocumentRoutes: Document updated successfully:', updatedDocument._id);
        res.status(200).json({ success: true, data: updatedDocument, message: 'Thông tin tài liệu đã được cập nhật.' });
    } catch (error) {
        console.error('DocumentRoutes: Error in updateDocument:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

const deleteDocument = async (req, res) => {
    console.log('DocumentRoutes: DELETE /documents/:id - Document ID:', req.params.id);
    console.log('DocumentRoutes: User:', req.user.email);
    
    try {
        await DocumentService.deleteDocument(req.params.id);
        console.log('DocumentRoutes: Document deleted successfully:', req.params.id);
        res.status(200).json({ success: true, message: 'Tài liệu đã được xóa thành công.' });
    } catch (error) {
        console.error('DocumentRoutes: Error in deleteDocument:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

const downloadDocument = async (req, res) => {
    console.log('DocumentRoutes: GET /documents/:id/download - Document ID:', req.params.id);
    console.log('DocumentRoutes: User:', req.user.email);
    
    try {
        const { filePath, originalName } = await DocumentService.getDocumentFilePath(req.params.id);
        console.log('DocumentRoutes: File path retrieved:', filePath);
        console.log('DocumentRoutes: Original name:', originalName);
        
        // Gửi tệp về cho người dùng để tải xuống
        res.download(filePath, originalName);
        console.log('DocumentRoutes: File download initiated');
    } catch (error) {
        console.error('DocumentRoutes: Error in downloadDocument:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- Route Definitions ---
const adminAndSalesRoles = ['admin', 'sales_manager'];

console.log('DocumentRoutes: Defining routes...');

router.get('/', asyncHandler(getDocuments));
console.log('DocumentRoutes: GET / route defined');

// 'file' is the field name that matches the frontend form
router.post('/upload', upload.single('file'), asyncHandler(createDocument));
console.log('DocumentRoutes: POST /upload route defined');

router.get('/:id', asyncHandler(getDocumentById));
console.log('DocumentRoutes: GET /:id route defined');

router.put('/:id', requireRole(adminAndSalesRoles), asyncHandler(updateDocument));
console.log('DocumentRoutes: PUT /:id route defined');

router.delete('/:id', requireRole(adminAndSalesRoles), asyncHandler(deleteDocument));
console.log('DocumentRoutes: DELETE /:id route defined');

router.get('/:id/download', asyncHandler(downloadDocument));
console.log('DocumentRoutes: GET /:id/download route defined');

console.log('DocumentRoutes: All document routes defined successfully');

module.exports = router;