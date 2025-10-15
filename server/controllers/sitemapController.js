const sitemapService = require('../services/sitemapService');

/**
 * Controller for sitemap generation operations
 */
const sitemapController = {
  /**
   * Generate a sitemap for a website
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async generateSitemap(req, res) {
    try {
      const { url, format = 'xml', maxDepth = 3 } = req.body;

      if (!url) {
        return res.status(400).json({
          success: false,
          error: 'URL is required'
        });
      }

      console.log(`Generating sitemap for website: ${url} in ${format} format`);

      const sitemap = await sitemapService.generateSitemap({
        url,
        format,
        maxDepth
      });

      res.status(200).json({
        success: true,
        sitemap
      });
    } catch (error) {
      console.error('Error in generateSitemap controller:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate sitemap'
      });
    }
  }
};

module.exports = sitemapController;