// --- 1. SETUP ---
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const connectDB = require("./config/database");

// --- 2. INITIALIZATION ---
const app = express();
const PORT = process.env.PORT || 3000;

console.log("Server: Initializing...");

// --- 3. DATABASE CONNECTION ---
connectDB();

// --- 4. CORE MIDDLEWARE ---

// CORS Configuration
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', process.env.FRONTEND_URL].filter(Boolean),
  credentials: true,
}));

// Body Parsers for handling request data (JSON, URL-encoded)
// Increased limit for large file metadata or base64 uploads
const largeLimit = '200mb';
app.use(express.json({ limit: largeLimit }));
app.use(express.urlencoded({ limit: largeLimit, extended: true }));

console.log(`Server: Configured with body parser limit of ${largeLimit}`);

// --- 5. ROUTE HANDLING ---
// Centralized route management
const apiRoutes = require('./routes'); // Assuming you have an index.js in routes folder
app.use('/api', apiRoutes);

console.log("Server: API routes configured.");

// Default route
app.get('/', (req, res) => {
  res.send('HanTransApp Server is running.');
});

// --- 6. ERROR HANDLING MIDDLEWARE ---
// This should be the last middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', {
    message: error.message,
    type: error.type,
    code: error.code,
    stack: error.stack.split('\n')[1].trim() // Log the first line of the stack for context
  });

  if (error.type === 'entity.too.large' || error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      error: `Tệp quá lớn. Kích thước tối đa là ${largeLimit}.`
    });
  }

  if (error.code === 'ETIMEDOUT' || error.code === 'TIMEOUT') {
    return res.status(408).json({
      success: false,
      error: 'Yêu cầu hết thời gian. Vui lòng thử lại.'
    });
  }

  // Generic server error for security
  res.status(500).json({
    success: false,
    error: 'Lỗi máy chủ nội bộ. Vui lòng thử lại sau.'
  });
});

// --- 7. SERVER STARTUP ---
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Configure server timeouts for handling large file uploads
server.timeout = 900000; // 15 minutes
server.keepAliveTimeout = 120000; // 2 minutes
server.headersTimeout = 125000; // 2 minutes 5 seconds

console.log("Server: Configured with extended timeouts for large file processing.");
