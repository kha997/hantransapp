const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');

// Middleware to ensure only accountants can access these routes
router.use(authenticateToken);
router.use(requireRole(['accountant', 'admin']));

// Get financial reports
router.get('/reports/financial', async (req, res) => {
  try {
    console.log('Fetching financial reports for accountant:', req.user.id);
    
    // Mock financial data - replace with actual database queries
    const financialReports = {
      totalRevenue: 125000,
      totalExpenses: 45000,
      netProfit: 80000,
      pendingPayments: 15000,
      monthlyBreakdown: [
        { month: 'January', revenue: 20000, expenses: 8000 },
        { month: 'February', revenue: 25000, expenses: 9000 },
        { month: 'March', revenue: 30000, expenses: 10000 },
        { month: 'April', revenue: 22000, expenses: 7000 },
        { month: 'May', revenue: 28000, expenses: 11000 }
      ]
    };

    console.log('Financial reports retrieved successfully');
    res.json(financialReports);
  } catch (error) {
    console.error('Error fetching financial reports:', error);
    res.status(500).json({ error: 'Failed to fetch financial reports' });
  }
});

// Get payment tracking data
router.get('/payments/tracking', async (req, res) => {
  try {
    console.log('Fetching payment tracking data for accountant:', req.user.id);
    
    // Mock payment tracking data - replace with actual database queries
    const paymentTracking = {
      pendingPayments: [
        { id: 1, client: 'ABC Corp', amount: 5000, dueDate: '2024-01-15', status: 'pending' },
        { id: 2, client: 'XYZ Ltd', amount: 3500, dueDate: '2024-01-20', status: 'overdue' },
        { id: 3, client: 'Tech Solutions', amount: 6500, dueDate: '2024-01-25', status: 'pending' }
      ],
      completedPayments: [
        { id: 4, client: 'Global Inc', amount: 8000, paidDate: '2024-01-10', status: 'completed' },
        { id: 5, client: 'StartupCo', amount: 2500, paidDate: '2024-01-08', status: 'completed' }
      ],
      totalPending: 15000,
      totalCompleted: 10500
    };

    console.log('Payment tracking data retrieved successfully');
    res.json(paymentTracking);
  } catch (error) {
    console.error('Error fetching payment tracking data:', error);
    res.status(500).json({ error: 'Failed to fetch payment tracking data' });
  }
});

// Get invoice management data
router.get('/invoices', async (req, res) => {
  try {
    console.log('Fetching invoices for accountant:', req.user.id);
    
    // Mock invoice data - replace with actual database queries
    const invoices = [
      { 
        id: 1, 
        invoiceNumber: 'INV-2024-001', 
        client: 'ABC Corp', 
        amount: 5000, 
        issueDate: '2024-01-01', 
        dueDate: '2024-01-15', 
        status: 'sent' 
      },
      { 
        id: 2, 
        invoiceNumber: 'INV-2024-002', 
        client: 'XYZ Ltd', 
        amount: 3500, 
        issueDate: '2023-12-20', 
        dueDate: '2024-01-20', 
        status: 'overdue' 
      },
      { 
        id: 3, 
        invoiceNumber: 'INV-2024-003', 
        client: 'Tech Solutions', 
        amount: 6500, 
        issueDate: '2024-01-05', 
        dueDate: '2024-01-25', 
        status: 'draft' 
      }
    ];

    console.log('Invoices retrieved successfully');
    res.json(invoices);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Create new invoice
router.post('/invoices', async (req, res) => {
  try {
    console.log('Creating new invoice for accountant:', req.user.id);
    const { client, amount, dueDate, description } = req.body;

    if (!client || !amount || !dueDate) {
      console.log('Missing required fields for invoice creation');
      return res.status(400).json({ error: 'Client, amount, and due date are required' });
    }

    // Mock invoice creation - replace with actual database operations
    const newInvoice = {
      id: Date.now(),
      invoiceNumber: `INV-2024-${String(Date.now()).slice(-3)}`,
      client,
      amount,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate,
      description,
      status: 'draft'
    };

    console.log('Invoice created successfully:', newInvoice.invoiceNumber);
    res.status(201).json(newInvoice);
  } catch (error) {
    console.error('Error creating invoice:', error);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Update invoice status
router.put('/invoices/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    console.log(`Updating invoice ${id} status to ${status} by accountant:`, req.user.id);

    if (!status || !['draft', 'sent', 'paid', 'overdue', 'cancelled'].includes(status)) {
      console.log('Invalid status provided for invoice update');
      return res.status(400).json({ error: 'Valid status is required' });
    }

    // Mock invoice update - replace with actual database operations
    const updatedInvoice = {
      id: parseInt(id),
      status,
      updatedAt: new Date().toISOString()
    };

    console.log('Invoice status updated successfully');
    res.json(updatedInvoice);
  } catch (error) {
    console.error('Error updating invoice status:', error);
    res.status(500).json({ error: 'Failed to update invoice status' });
  }
});

// Get expense tracking data
router.get('/expenses', async (req, res) => {
  try {
    console.log('Fetching expenses for accountant:', req.user.id);
    
    // Mock expense data - replace with actual database queries
    const expenses = [
      { 
        id: 1, 
        category: 'Office Supplies', 
        amount: 250, 
        date: '2024-01-10', 
        description: 'Printer paper and ink',
        status: 'approved'
      },
      { 
        id: 2, 
        category: 'Software Licenses', 
        amount: 1200, 
        date: '2024-01-05', 
        description: 'Annual CAT tool license',
        status: 'pending'
      },
      { 
        id: 3, 
        category: 'Marketing', 
        amount: 800, 
        date: '2024-01-08', 
        description: 'Website maintenance',
        status: 'approved'
      }
    ];

    console.log('Expenses retrieved successfully');
    res.json(expenses);
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// Add new expense
router.post('/expenses', async (req, res) => {
  try {
    console.log('Adding new expense for accountant:', req.user.id);
    const { category, amount, date, description } = req.body;

    if (!category || !amount || !date) {
      console.log('Missing required fields for expense creation');
      return res.status(400).json({ error: 'Category, amount, and date are required' });
    }

    // Mock expense creation - replace with actual database operations
    const newExpense = {
      id: Date.now(),
      category,
      amount: parseFloat(amount),
      date,
      description,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    console.log('Expense added successfully');
    res.status(201).json(newExpense);
  } catch (error) {
    console.error('Error adding expense:', error);
    res.status(500).json({ error: 'Failed to add expense' });
  }
});

// Get tax reports
router.get('/reports/tax', async (req, res) => {
  try {
    console.log('Fetching tax reports for accountant:', req.user.id);
    
    // Mock tax report data - replace with actual database queries
    const taxReports = {
      quarterlyTax: {
        Q1: { revenue: 75000, taxableIncome: 65000, taxOwed: 13000 },
        Q2: { revenue: 80000, taxableIncome: 70000, taxOwed: 14000 },
        Q3: { revenue: 85000, taxableIncome: 75000, taxOwed: 15000 },
        Q4: { revenue: 90000, taxableIncome: 80000, taxOwed: 16000 }
      },
      annualSummary: {
        totalRevenue: 330000,
        totalDeductions: 50000,
        taxableIncome: 280000,
        totalTaxOwed: 58000,
        taxPaid: 45000,
        remainingTax: 13000
      }
    };

    console.log('Tax reports retrieved successfully');
    res.json(taxReports);
  } catch (error) {
    console.error('Error fetching tax reports:', error);
    res.status(500).json({ error: 'Failed to fetch tax reports' });
  }
});

module.exports = router;