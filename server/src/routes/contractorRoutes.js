const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get contractor dashboard data
router.get('/dashboard', authenticateToken, requireRole(['contractor']), async (req, res) => {
  try {
    console.log('Fetching contractor dashboard data for user:', req.user.id);
    
    // Mock contractor dashboard data
    const dashboardData = {
      activeProjects: 5,
      completedProjects: 12,
      pendingTasks: 8,
      totalEarnings: 15000,
      recentProjects: [
        {
          id: 1,
          title: 'Website Translation - English to Vietnamese',
          client: 'Tech Corp',
          status: 'in_progress',
          deadline: '2024-01-15',
          progress: 75
        },
        {
          id: 2,
          title: 'Legal Document Translation',
          client: 'Law Firm ABC',
          status: 'pending',
          deadline: '2024-01-20',
          progress: 0
        }
      ]
    };

    console.log('Successfully retrieved contractor dashboard data');
    res.json(dashboardData);
  } catch (error) {
    console.error('Error fetching contractor dashboard data:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Get contractor projects
router.get('/projects', authenticateToken, requireRole(['contractor']), async (req, res) => {
  try {
    console.log('Fetching contractor projects for user:', req.user.id);
    
    // Mock contractor projects data
    const projects = [
      {
        id: 1,
        title: 'Website Translation - English to Vietnamese',
        client: 'Tech Corp',
        status: 'in_progress',
        deadline: '2024-01-15',
        progress: 75,
        wordCount: 5000,
        rate: 0.10,
        totalAmount: 500
      },
      {
        id: 2,
        title: 'Legal Document Translation',
        client: 'Law Firm ABC',
        status: 'pending',
        deadline: '2024-01-20',
        progress: 0,
        wordCount: 3000,
        rate: 0.15,
        totalAmount: 450
      },
      {
        id: 3,
        title: 'Marketing Materials Translation',
        client: 'Marketing Agency XYZ',
        status: 'completed',
        deadline: '2023-12-30',
        progress: 100,
        wordCount: 2000,
        rate: 0.12,
        totalAmount: 240
      }
    ];

    console.log('Successfully retrieved contractor projects');
    res.json(projects);
  } catch (error) {
    console.error('Error fetching contractor projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get specific project details
router.get('/projects/:id', authenticateToken, requireRole(['contractor']), async (req, res) => {
  try {
    const projectId = req.params.id;
    console.log('Fetching project details for project:', projectId, 'user:', req.user.id);
    
    // Mock project details
    const project = {
      id: projectId,
      title: 'Website Translation - English to Vietnamese',
      client: 'Tech Corp',
      status: 'in_progress',
      deadline: '2024-01-15',
      progress: 75,
      wordCount: 5000,
      rate: 0.10,
      totalAmount: 500,
      description: 'Translation of company website content from English to Vietnamese',
      sourceLanguage: 'English',
      targetLanguage: 'Vietnamese',
      files: [
        { name: 'homepage.txt', size: '2.5 KB', uploaded: '2024-01-01' },
        { name: 'about.txt', size: '1.8 KB', uploaded: '2024-01-01' }
      ],
      comments: [
        {
          id: 1,
          author: 'Client',
          message: 'Please ensure technical terms are accurately translated',
          timestamp: '2024-01-02T10:00:00Z'
        }
      ]
    };

    console.log('Successfully retrieved project details for project:', projectId);
    res.json(project);
  } catch (error) {
    console.error('Error fetching project details:', error);
    res.status(500).json({ error: 'Failed to fetch project details' });
  }
});

// Update project progress
router.put('/projects/:id/progress', authenticateToken, requireRole(['contractor']), async (req, res) => {
  try {
    const projectId = req.params.id;
    const { progress, status } = req.body;
    
    console.log('Updating project progress for project:', projectId, 'progress:', progress, 'status:', status);
    
    if (progress < 0 || progress > 100) {
      return res.status(400).json({ error: 'Progress must be between 0 and 100' });
    }

    // Mock update response
    const updatedProject = {
      id: projectId,
      progress: progress,
      status: status || 'in_progress',
      updatedAt: new Date().toISOString()
    };

    console.log('Successfully updated project progress for project:', projectId);
    res.json(updatedProject);
  } catch (error) {
    console.error('Error updating project progress:', error);
    res.status(500).json({ error: 'Failed to update project progress' });
  }
});

// Submit completed work
router.post('/projects/:id/submit', authenticateToken, requireRole(['contractor']), async (req, res) => {
  try {
    const projectId = req.params.id;
    const { files, notes } = req.body;
    
    console.log('Submitting completed work for project:', projectId, 'user:', req.user.id);
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'At least one file must be submitted' });
    }

    // Mock submission response
    const submission = {
      id: Date.now(),
      projectId: projectId,
      files: files,
      notes: notes || '',
      submittedAt: new Date().toISOString(),
      status: 'submitted'
    };

    console.log('Successfully submitted work for project:', projectId);
    res.json(submission);
  } catch (error) {
    console.error('Error submitting work:', error);
    res.status(500).json({ error: 'Failed to submit work' });
  }
});

// Get contractor earnings
router.get('/earnings', authenticateToken, requireRole(['contractor']), async (req, res) => {
  try {
    console.log('Fetching contractor earnings for user:', req.user.id);
    
    // Mock earnings data
    const earnings = {
      totalEarnings: 15000,
      currentMonthEarnings: 2500,
      pendingPayments: 1200,
      paidAmount: 13800,
      earningsHistory: [
        {
          month: '2024-01',
          amount: 2500,
          projects: 3,
          status: 'pending'
        },
        {
          month: '2023-12',
          amount: 3200,
          projects: 4,
          status: 'paid'
        },
        {
          month: '2023-11',
          amount: 2800,
          projects: 3,
          status: 'paid'
        }
      ]
    };

    console.log('Successfully retrieved contractor earnings');
    res.json(earnings);
  } catch (error) {
    console.error('Error fetching contractor earnings:', error);
    res.status(500).json({ error: 'Failed to fetch earnings data' });
  }
});

// Get contractor profile
router.get('/profile', authenticateToken, requireRole(['contractor']), async (req, res) => {
  try {
    console.log('Fetching contractor profile for user:', req.user.id);
    
    // Mock contractor profile
    const profile = {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      specializations: ['English-Vietnamese', 'Technical Translation', 'Legal Translation'],
      experience: '5 years',
      rating: 4.8,
      completedProjects: 45,
      languages: ['English', 'Vietnamese', 'French'],
      certifications: ['Certified Translator', 'Legal Translation Certificate'],
      hourlyRate: 25,
      availability: 'full-time'
    };

    console.log('Successfully retrieved contractor profile');
    res.json(profile);
  } catch (error) {
    console.error('Error fetching contractor profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile data' });
  }
});

// Update contractor profile
router.put('/profile', authenticateToken, requireRole(['contractor']), async (req, res) => {
  try {
    const { specializations, experience, languages, certifications, hourlyRate, availability } = req.body;
    
    console.log('Updating contractor profile for user:', req.user.id);
    
    // Mock profile update
    const updatedProfile = {
      id: req.user.id,
      specializations: specializations || [],
      experience: experience || '',
      languages: languages || [],
      certifications: certifications || [],
      hourlyRate: hourlyRate || 0,
      availability: availability || 'part-time',
      updatedAt: new Date().toISOString()
    };

    console.log('Successfully updated contractor profile');
    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating contractor profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;