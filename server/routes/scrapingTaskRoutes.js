const express = require('express');
const router = express.Router();
const scrapingTaskController = require('../controllers/scrapingTaskController');

// Create a new scraping task
router.post('/', scrapingTaskController.createTask);

// Get task status by ID
router.get('/:id', scrapingTaskController.getTaskById);

// Execute a task by ID
router.post('/:id/execute', scrapingTaskController.executeTask);

module.exports = router;