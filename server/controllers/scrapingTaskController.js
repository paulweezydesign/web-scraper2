const scrapingTaskService = require('../services/scrapingTaskService');
const sitemapService = require('../services/sitemapService');

/**
 * Controller for scraping task management
 */
const scrapingTaskController = {
  /**
   * Create a new scraping task
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async createTask(req, res) {
    try {
      const taskData = req.body;

      console.log('Creating new scraping task:', taskData.baseUrl);

      // Generate sitemap if requested and baseUrl is provided
      let sitemap = null;
      if (taskData.baseUrl && taskData.config?.generateSitemapFirst) {
        try {
          console.log('Generating sitemap for task...');
          const sitemapResult = await sitemapService.generateSitemap({
            url: taskData.baseUrl,
            maxDepth: taskData.config.maxDepth || 3,
            format: 'xml'
          });
          sitemap = sitemapResult;
          console.log(`Sitemap generated with ${sitemap.totalUrls} URLs`);
        } catch (sitemapError) {
          console.warn('Failed to generate sitemap for task, proceeding without it:', sitemapError.message);
        }
      }

      // Add sitemap to task data
      if (sitemap) {
        taskData.sitemap = sitemap;
        // Update pages from sitemap if not provided
        if (!taskData.pages || taskData.pages.length === 0) {
          taskData.pages = sitemap.pages.map(page => ({
            url: page.url,
            title: page.title,
            selected: true
          }));
        }
        // Update total pages in stats
        if (!taskData.stats) {
          taskData.stats = {};
        }
        taskData.stats.totalPages = sitemap.totalUrls;
      }

      const task = await scrapingTaskService.createTask(taskData);

      res.status(201).json({
        success: true,
        task_id: task._id.toString(),
        message: 'Scraping task created successfully',
        sitemap: sitemap
      });
    } catch (error) {
      console.error('Error creating scraping task:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create scraping task'
      });
    }
  },

  /**
   * Get task by ID
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async getTaskById(req, res) {
    try {
      const taskId = req.params.id;

      if (!taskId) {
        return res.status(400).json({
          success: false,
          error: 'Task ID is required'
        });
      }

      const task = await scrapingTaskService.getTaskById(taskId);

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
      console.error('Error in getTaskById controller:', error);

      // Handle invalid MongoDB ID format error
      if (error.name === 'CastError') {
        return res.status(400).json({
          success: false,
          error: 'Invalid task ID format'
        });
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve task'
      });
    }
  },

  /**
   * Execute a task by ID
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async executeTask(req, res) {
    try {
      const taskId = req.params.id;

      if (!taskId) {
        return res.status(400).json({
          success: false,
          error: 'Task ID is required'
        });
      }

      const task = await scrapingTaskService.getTaskById(taskId);

      if (!task) {
        return res.status(404).json({
          success: false,
          error: 'Task not found'
        });
      }

      // Check if task is already running
      if (task.status === 'in_progress') {
        return res.status(400).json({
          success: false,
          error: 'Task is already in progress'
        });
      }

      // Start execution in the background
      scrapingTaskService.executeTask(taskId)
        .catch(error => {
          console.error(`Background task execution error for task ${taskId}:`, error);
        });

      res.status(200).json({
        success: true,
        message: 'Task execution started',
        task_id: taskId
      });
    } catch (error) {
      console.error('Error in executeTask controller:', error);

      // Handle invalid MongoDB ID format error
      if (error.name === 'CastError') {
        return res.status(400).json({
          success: false,
          error: 'Invalid task ID format'
        });
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to execute task'
      });
    }
  }
};

module.exports = scrapingTaskController;