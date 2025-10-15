const websiteAnalysisService = require('../services/websiteAnalysisService');

/**
 * Controller for website analysis operations
 */
const websiteAnalysisController = {
  /**
   * Analyze a website to get its structure and pages
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async analyzeWebsite(req, res) {
    console.log('=== Website Analysis Request Received ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Request headers:', JSON.stringify(req.headers, null, 2));
    
    try {
      const { url, maxPages = 100 } = req.body;

      console.log(`Analyzing website: ${url} with maxPages: ${maxPages}`);

      if (!url) {
        console.log('ERROR: URL is required but not provided');
        return res.status(400).json({
          success: false,
          error: 'URL is required'
        });
      }

      console.log('Calling websiteAnalysisService.analyzeWebsite...');
      const result = await websiteAnalysisService.analyzeWebsite({
        url,
        maxPages
      });

      console.log('Website analysis completed successfully');
      console.log('Result:', JSON.stringify(result, null, 2));

      res.status(200).json({
        success: true,
        pages: result
      });
    } catch (error) {
      console.error('=== ERROR in analyzeWebsite controller ===');
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('Full error object:', error);
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to analyze website'
      });
    }
  }
};

module.exports = websiteAnalysisController;