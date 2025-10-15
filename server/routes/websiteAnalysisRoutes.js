const express = require('express');
const router = express.Router();
const websiteAnalysisController = require('../controllers/websiteAnalysisController');

console.log('=== Website Analysis Routes Loaded ===');
console.log('websiteAnalysisController:', websiteAnalysisController);
console.log('websiteAnalysisController.analyzeWebsite:', websiteAnalysisController.analyzeWebsite);

// Analyze a website to get its structure
router.post('/analyze', (req, res, next) => {
  console.log('=== POST /analyze route hit ===');
  console.log('Request URL:', req.url);
  console.log('Request method:', req.method);
  websiteAnalysisController.analyzeWebsite(req, res, next);
});

module.exports = router;