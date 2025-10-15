const scrapingService = require('../services/scrapingService');
const ScrapedPage = require('../models/ScrapedPage');
const ScrapingTask = require('../models/ScrapingTask');

/**
 * Controller for scraping-related operations
 */
const scrapingController = {
  /**
   * Scrape a single web page
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async scrapeSinglePage(req, res) {
    try {
      const { url, storeInMongoDB, storeLocally, localFormat, customSelectors } = req.body;

      if (!url) {
        return res.status(400).json({
          success: false,
          error: 'URL is required'
        });
      }

      const result = await scrapingService.scrapeSinglePage({
        url,
        storeInMongoDB,
        storeLocally,
        localFormat,
        customSelectors
      });

      res.status(200).json(result);
    } catch (error) {
      console.error('Error in scrapeSinglePage controller:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to scrape page'
      });
    }
  },

  /**
   * Scrape a full website with depth control
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async scrapeSite(req, res) {
    try {
      const {
        url,
        maxDepth,
        storeInMongoDB,
        storeLocally,
        localFormat,
        delayBetweenRequests,
        generateSitemapFirst
      } = req.body;

      if (!url) {
        return res.status(400).json({
          success: false,
          error: 'URL is required'
        });
      }

      if (maxDepth < 1 || maxDepth > 10) {
        return res.status(400).json({
          success: false,
          error: 'Max depth must be between 1 and 10'
        });
      }

      // Create a new scraping task for the entire site
      const sitemapService = require('../services/sitemapService');
      const scrapingTaskService = require('../services/scrapingTaskService');

      // First generate sitemap if requested
      let pages = [];

      if (generateSitemapFirst) {
        try {
          const sitemap = await sitemapService.generateSitemap(url, 'json', maxDepth);

          // Extract pages from the sitemap
          const extractPages = (sitemapItems, depth = 0, currentDepth = 0) => {
            if (currentDepth > depth) return;

            for (const item of sitemapItems) {
              pages.push({
                url: item.url,
                title: item.title
              });

              if (item.children && item.children.length > 0) {
                extractPages(item.children, depth, currentDepth + 1);
              }
            }
          };

          extractPages(sitemap.pages, maxDepth);
        } catch (error) {
          console.error('Error generating sitemap:', error);
          return res.status(500).json({
            success: false,
            error: `Failed to generate sitemap: ${error.message}`
          });
        }
      } else {
        // Without sitemap, start with the root URL
        pages = [{ url }];
      }

      // Create a scraping task
      const task = await scrapingTaskService.createTask({
        baseUrl: url,
        pages,
        config: {
          storeInMongoDB,
          storeLocally,
          localFormat,
          delayBetweenRequests,
          isSiteScrape: true,
          maxDepth
        }
      });

      // Start execution in the background
      scrapingTaskService.executeTask(task._id)
        .catch(error => {
          console.error(`Background site scraping task execution error for task ${task._id}:`, error);
        });

      res.status(200).json({
        success: true,
        message: 'Site scraping started',
        task_id: task._id,
        sitemap: generateSitemapFirst ? { totalUrls: pages.length } : null
      });
    } catch (error) {
      console.error('Error in scrapeSite controller:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to start site scraping'
      });
    }
  },

  /**
   * Get recent scraping operations
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async getRecentScrapes(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 10;

      const scrapes = await ScrapedPage.find()
        .sort({ scrapeDate: -1 })
        .limit(limit)
        .select('_id title url type scrapeDate codeBlocks')
        .lean();

      // Format the response
      const formattedScrapes = scrapes.map(scrape => ({
        _id: scrape._id,
        title: scrape.title,
        url: scrape.url,
        type: scrape.type,
        date: scrape.scrapeDate,
        pagesCount: 1, // For single pages
        codeBlocksCount: scrape.codeBlocks?.length || 0
      }));

      res.status(200).json({ scrapes: formattedScrapes });
    } catch (error) {
      console.error('Error in getRecentScrapes controller:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get recent scrapes'
      });
    }
  },

  /**
   * Get a scraped page by ID
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async getScrapedPageById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'Page ID is required'
        });
      }

      const scrapedPage = await ScrapedPage.findById(id).lean();

      if (!scrapedPage) {
        return res.status(404).json({
          success: false,
          error: 'Scraped page not found'
        });
      }

      res.status(200).json({
        success: true,
        page: scrapedPage
      });
    } catch (error) {
      console.error('Error in getScrapedPageById controller:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve scraped page'
      });
    }
  },

  /**
   * Get scraping task status by ID
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async getScrapingTaskStatus(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'Task ID is required'
        });
      }

      const task = await ScrapingTask.findById(id).lean();

      if (!task) {
        return res.status(404).json({
          success: false,
          error: 'Task not found'
        });
      }

      res.status(200).json({
        success: true,
        task: {
          _id: task._id,
          baseUrl: task.baseUrl,
          status: task.status,
          progress: task.progress,
          currentPage: task.currentPage,
          stats: task.stats,
          createdAt: task.createdAt,
          updatedAt: task.updatedAt,
          config: task.config
        }
      });
    } catch (error) {
      console.error('Error in getScrapingTaskStatus controller:', error);

      // Handle invalid MongoDB ID format error
      if (error.name === 'CastError') {
        return res.status(400).json({
          success: false,
          error: 'Invalid task ID format'
        });
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve task status'
      });
    }
  },

  /**
   * Get sitemap for a specific scraping job
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async getJobSitemap(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'Job ID is required'
        });
      }

      console.log(`Retrieving sitemap for job: ${id}`);

      // First try to find it as a scraping task
      let task = await ScrapingTask.findById(id);

      if (task && task.sitemap) {
        return res.status(200).json({
          success: true,
          sitemap: task.sitemap
        });
      }

      // If not found as a task, try to find it as a scraped page
      let scrapedPage = await ScrapedPage.findById(id);

      if (scrapedPage && scrapedPage.sitemap) {
        return res.status(200).json({
          success: true,
          sitemap: scrapedPage.sitemap
        });
      }

      // If no sitemap data found
      return res.status(404).json({
        success: false,
        error: 'Sitemap not found for this job ID'
      });

    } catch (error) {
      console.error('Error retrieving job sitemap:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve sitemap'
      });
    }
  }
};

module.exports = scrapingController;