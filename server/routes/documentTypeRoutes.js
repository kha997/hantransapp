const express = require('express');
const router = express.Router();
const LanguageService = require('../services/languageService');
const { requireUser } = require('./middleware/auth');

// --- Helper to wrap async routes and catch errors ---
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// --- Middleware ---
// Yêu cầu người dùng phải đăng nhập để truy cập
router.use(requireUser);

// --- Route Handler (Controller) ---

const getAllLanguages = async (req, res) => {
  const languages = await LanguageService.getAll();
  res.status(200).json({ success: true, languages });
};

// --- Route Definition ---
router.get('/', asyncHandler(getAllLanguages));

module.exports = router;
