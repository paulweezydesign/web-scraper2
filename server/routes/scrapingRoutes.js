const express = require('express');
const router = express.Router();
const scrapingController = require('../controllers/scrapingController');

// Scrape a single web page
router.post('/single', scrapingController.scrapeSinglePage);

// Scrape a full website
router.post('/site', scrapingController.scrapeSite);

// Get recent scraping operations
router.get('/recent', scrapingController.getRecentScrapes);

// Get a scraped page by ID
router.get('/:id', scrapingController.getScrapedPageById);

// Get scraping job status by ID (alias for scraping-tasks/:id endpoint)
router.get('/:id/status', scrapingController.getScrapingTaskStatus);

// New route for sitemap retrieval
router.get('/:id/sitemap', scrapingController.getJobSitemap);

module.exports = router;