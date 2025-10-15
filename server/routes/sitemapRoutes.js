const express = require('express');
const router = express.Router();
const sitemapController = require('../controllers/sitemapController');

// Generate a sitemap for a website
router.post('/generate', sitemapController.generateSitemap);

module.exports = router;