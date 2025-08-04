const express = require('express');
const router = express.Router();
const ReportService = require('../services/reportService');
const { requireUser } = require('./middleware/auth');

// Apply authentication middleware to all routes
router.use(requireUser);

// GET /api/reports/revenue - Get revenue report
router.get('/revenue', async (req, res) => {
  try {
    console.log('GET /api/reports/revenue - Query params:', req.query);

    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      groupBy: req.query.groupBy || 'month'
    };

    const report = await ReportService.getRevenueReport(filters);

    res.json({
      success: true,
      data: { report },
      message: 'Revenue report generated successfully'
    });
  } catch (error) {
    console.error('GET /api/reports/revenue - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/reports/contractors - Get contractor performance report
router.get('/contractors', async (req, res) => {
  try {
    console.log('GET /api/reports/contractors - Query params:', req.query);

    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      contractorId: req.query.contractorId
    };

    const contractors = await ReportService.getContractorReport(filters);

    res.json({
      success: true,
      data: { contractors },
      message: 'Contractor performance report generated successfully'
    });
  } catch (error) {
    console.error('GET /api/reports/contractors - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/reports/clients - Get client analysis report
router.get('/clients', async (req, res) => {
  try {
    console.log('GET /api/reports/clients - Query params:', req.query);

    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      clientId: req.query.clientId
    };

    const clients = await ReportService.getClientReport(filters);

    res.json({
      success: true,
      data: { clients },
      message: 'Client analysis report generated successfully'
    });
  } catch (error) {
    console.error('GET /api/reports/clients - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/reports/dashboard - Get dashboard analytics
router.get('/dashboard', async (req, res) => {
  try {
    console.log('GET /api/reports/dashboard - Generating dashboard analytics');

    const analytics = await ReportService.getDashboardAnalytics();

    res.json({
      success: true,
      data: { analytics },
      message: 'Dashboard analytics generated successfully'
    });
  } catch (error) {
    console.error('GET /api/reports/dashboard - Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;