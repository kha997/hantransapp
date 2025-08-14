const express = require('express');
const router = express.Router();
const { sendLLMRequest } = require('../services/llmService');
const { requireUser } = require('./middleware/auth');
const { requireRole } = require('./middleware/authorization');

// --- Helper to wrap async routes and catch errors ---
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// --- Middleware ---
// Require user to be logged in
router.use(requireUser);
// Optional: Restrict access to certain roles, e.g., admin
router.use(requireRole(['admin', 'sales_manager']));

// --- Route Handler (Controller) ---

/**
 * Handles a request to an LLM provider.
 */
const handleLLMRequest = async (req, res) => {
  const { provider, model, message } = req.body;

  if (!provider || !model || !message) {
    return res.status(400).json({ 
      success: false, 
      error: 'Provider, model, and message are required fields.' 
    });
  }

  const result = await sendLLMRequest(provider, model, message);
  
  res.status(200).json({ 
    success: true, 
    response: result 
  });
};

// --- Route Definition ---

// Endpoint: POST /api/llm/request
// Body: { provider: string, model: string, message: string }
router.post('/request', asyncHandler(handleLLMRequest));

module.exports = router;
