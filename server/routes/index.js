const express = require('express');
const router = express.Router();
const scrapingRoutes = require('./scrapingRoutes');
const websiteAnalysisRoutes = require('./websiteAnalysisRoutes');
const sitemapRoutes = require('./sitemapRoutes');
const scrapingTaskRoutes = require('./scrapingTaskRoutes');

// Mount routes
router.use('/scrape', scrapingRoutes);
router.use('/website-analysis', websiteAnalysisRoutes);
router.use('/sitemap', sitemapRoutes);
router.use('/scraping-tasks', scrapingTaskRoutes);

module.exports = router;