const express = require('express');
const router = express.Router();
const SeedService = require('../services/seedService');
const { requireUser } = require('./middleware/auth');
const { requireRole } = require('./middleware/authorization');

// --- Helper to wrap async routes and catch errors ---
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// --- Middleware ---
// Chỉ người dùng đã đăng nhập và có vai trò 'admin' mới được phép thực hiện seeding
router.use(requireUser);
router.use(requireRole(['admin']));

// --- Route Handlers (Controllers) ---

/**
 * Kích hoạt việc tạo tất cả dữ liệu mẫu.
 */
const seedAllData = async (req, res) => {
  const result = await SeedService.seedAll();
  res.status(200).json(result);
};

/**
 * Kích hoạt việc chỉ tạo tài khoản admin.
 */
const seedAdmin = async (req, res) => {
    const result = await SeedService.seedAdmin();
    res.status(200).json(result);
};

// --- Route Definitions ---

// Endpoint: POST /api/seed/all
// Kích hoạt toàn bộ quá trình seeding
router.post('/all', asyncHandler(seedAllData));

// Endpoint: POST /api/seed/admin
// Chỉ tạo tài khoản admin
router.post('/admin', asyncHandler(seedAdmin));

module.exports = router;
