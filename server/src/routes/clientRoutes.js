const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get client dashboard data
router.get('/dashboard', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    console.log(`Client dashboard accessed by user: ${req.user.id}`);
    
    // Mock client dashboard data - replace with actual database queries
    const dashboardData = {
      activeProjects: 3,
      completedProjects: 12,
      pendingQuotes: 2,
      totalSpent: 15000,
      recentProjects: [
        {
          id: 1,
          name: "Website Translation",
          status: "in_progress",
          deadline: "2024-02-15",
          progress: 75
        },
        {
          id: 2,
          name: "Marketing Materials",
          status: "completed",
          deadline: "2024-01-30",
          progress: 100
        }
      ]
    };

    console.log('Client dashboard data retrieved successfully');
    res.json(dashboardData);
  } catch (error) {
    console.error('Error fetching client dashboard data:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Get client projects
router.get('/projects', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    console.log(`Client projects requested by user: ${req.user.id}`);
    
    // Mock projects data - replace with actual database queries
    const projects = [
      {
        id: 1,
        name: "Website Translation",
        description: "Translate company website to Vietnamese",
        status: "in_progress",
        createdAt: "2024-01-15",
        deadline: "2024-02-15",
        progress: 75,
        assignedContractor: "John Doe",
        totalCost: 5000
      },
      {
        id: 2,
        name: "Marketing Materials",
        description: "Translate brochures and flyers",
        status: "completed",
        createdAt: "2024-01-01",
        deadline: "2024-01-30",
        progress: 100,
        assignedContractor: "Jane Smith",
        totalCost: 3000
      }
    ];

    console.log(`Retrieved ${projects.length} projects for client`);
    res.json(projects);
  } catch (error) {
    console.error('Error fetching client projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get specific project details
router.get('/projects/:id', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    const projectId = req.params.id;
    console.log(`Client project details requested for project: ${projectId} by user: ${req.user.id}`);
    
    // Mock project details - replace with actual database query
    const project = {
      id: projectId,
      name: "Website Translation",
      description: "Translate company website to Vietnamese",
      status: "in_progress",
      createdAt: "2024-01-15",
      deadline: "2024-02-15",
      progress: 75,
      assignedContractor: {
        id: 1,
        name: "John Doe",
        email: "john@example.com"
      },
      totalCost: 5000,
      files: [
        {
          id: 1,
          name: "homepage.html",
          status: "completed",
          uploadedAt: "2024-01-15"
        },
        {
          id: 2,
          name: "about.html",
          status: "in_progress",
          uploadedAt: "2024-01-16"
        }
      ],
      messages: [
        {
          id: 1,
          sender: "contractor",
          message: "Started working on the homepage translation",
          timestamp: "2024-01-16T10:00:00Z"
        }
      ]
    };

    console.log(`Project details retrieved for project: ${projectId}`);
    res.json(project);
  } catch (error) {
    console.error('Error fetching project details:', error);
    res.status(500).json({ error: 'Failed to fetch project details' });
  }
});

// Create new project request
router.post('/projects', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    const { name, description, deadline, sourceLanguage, targetLanguage, files } = req.body;
    console.log(`New project creation requested by user: ${req.user.id}`);
    
    if (!name || !description || !deadline || !sourceLanguage || !targetLanguage) {
      console.log('Missing required fields for project creation');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Mock project creation - replace with actual database insertion
    const newProject = {
      id: Date.now(),
      name,
      description,
      deadline,
      sourceLanguage,
      targetLanguage,
      status: "pending_quote",
      createdAt: new Date().toISOString(),
      clientId: req.user.id,
      progress: 0,
      files: files || []
    };

    console.log(`Project created successfully with ID: ${newProject.id}`);
    res.status(201).json(newProject);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// Get client quotes
router.get('/quotes', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    console.log(`Client quotes requested by user: ${req.user.id}`);
    
    // Mock quotes data - replace with actual database queries
    const quotes = [
      {
        id: 1,
        projectId: 3,
        projectName: "Legal Document Translation",
        amount: 2500,
        status: "pending",
        createdAt: "2024-02-01",
        validUntil: "2024-02-15",
        contractor: "Mike Johnson"
      },
      {
        id: 2,
        projectId: 4,
        projectName: "Technical Manual Translation",
        amount: 4000,
        status: "accepted",
        createdAt: "2024-01-25",
        validUntil: "2024-02-10",
        contractor: "Sarah Wilson"
      }
    ];

    console.log(`Retrieved ${quotes.length} quotes for client`);
    res.json(quotes);
  } catch (error) {
    console.error('Error fetching client quotes:', error);
    res.status(500).json({ error: 'Failed to fetch quotes' });
  }
});

// Accept or reject quote
router.put('/quotes/:id', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    const quoteId = req.params.id;
    const { action } = req.body; // 'accept' or 'reject'
    console.log(`Quote ${action} requested for quote: ${quoteId} by user: ${req.user.id}`);
    
    if (!action || !['accept', 'reject'].includes(action)) {
      console.log('Invalid action for quote update');
      return res.status(400).json({ error: 'Invalid action. Must be "accept" or "reject"' });
    }

    // Mock quote update - replace with actual database update
    const updatedQuote = {
      id: quoteId,
      status: action === 'accept' ? 'accepted' : 'rejected',
      updatedAt: new Date().toISOString()
    };

    console.log(`Quote ${quoteId} ${action}ed successfully`);
    res.json(updatedQuote);
  } catch (error) {
    console.error('Error updating quote:', error);
    res.status(500).json({ error: 'Failed to update quote' });
  }
});

// Get client invoices
router.get('/invoices', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    console.log(`Client invoices requested by user: ${req.user.id}`);
    
    // Mock invoices data - replace with actual database queries
    const invoices = [
      {
        id: 1,
        projectId: 1,
        projectName: "Website Translation",
        amount: 5000,
        status: "paid",
        createdAt: "2024-01-30",
        dueDate: "2024-02-15",
        paidAt: "2024-02-10"
      },
      {
        id: 2,
        projectId: 2,
        projectName: "Marketing Materials",
        amount: 3000,
        status: "overdue",
        createdAt: "2024-01-15",
        dueDate: "2024-02-01",
        paidAt: null
      }
    ];

    console.log(`Retrieved ${invoices.length} invoices for client`);
    res.json(invoices);
  } catch (error) {
    console.error('Error fetching client invoices:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Get client profile
router.get('/profile', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    console.log(`Client profile requested by user: ${req.user.id}`);
    
    // Mock profile data - replace with actual database query
    const profile = {
      id: req.user.id,
      name: "Client Company Ltd",
      email: req.user.email,
      phone: "+1234567890",
      address: "123 Business St, City, Country",
      contactPerson: "John Client",
      registeredAt: "2023-12-01",
      totalProjects: 15,
      activeProjects: 3
    };

    console.log('Client profile retrieved successfully');
    res.json(profile);
  } catch (error) {
    console.error('Error fetching client profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update client profile
router.put('/profile', authenticateToken, requireRole(['client']), async (req, res) => {
  try {
    const { name, phone, address, contactPerson } = req.body;
    console.log(`Client profile update requested by user: ${req.user.id}`);
    
    // Mock profile update - replace with actual database update
    const updatedProfile = {
      id: req.user.id,
      name: name || "Client Company Ltd",
      email: req.user.email,
      phone: phone || "+1234567890",
      address: address || "123 Business St, City, Country",
      contactPerson: contactPerson || "John Client",
      updatedAt: new Date().toISOString()
    };

    console.log('Client profile updated successfully');
    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating client profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;