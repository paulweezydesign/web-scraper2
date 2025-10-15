const ScrapingTask = require('../models/ScrapingTask');
const scrapingService = require('./scrapingService');

/**
 * Service for managing scraping tasks
 */
class ScrapingTaskService {
  /**
   * Create a new scraping task
   * @param {Object} taskData - Task data
   * @param {string} taskData.baseUrl - Base URL
   * @param {Array<{url: string, title: string}>} taskData.pages - List of pages to scrape
   * @param {Object} taskData.config - Scraping configuration
   * @returns {Promise<Object>} Created task
   */
  async createTask(taskData) {
    try {
      const { baseUrl, pages, config } = taskData;

      // Validate URLs
      if (!baseUrl) {
        throw new Error('Base URL is required');
      }

      if (!pages || !Array.isArray(pages) || pages.length === 0) {
        throw new Error('At least one page is required');
      }

      // Validate that all pages have a URL
      const invalidPages = pages.filter(page => !page.url);
      if (invalidPages.length > 0) {
        throw new Error('All pages must have a URL');
      }

      // Create new task
      const task = new ScrapingTask({
        baseUrl,
        pages,
        config: {
          storeInMongoDB: config.storeInMongoDB ?? true,
          storeLocally: config.storeLocally ?? false,
          localFormat: config.localFormat || 'json',
          delayBetweenRequests: config.delayBetweenRequests || 1000
        },
        stats: {
          totalPages: pages.length
        }
      });

      await task.save();
      return task;
    } catch (error) {
      console.error('Error creating scraping task:', error);
      throw error;
    }
  }

  /**
   * Get a task by ID
   * @param {string} taskId - Task ID
   * @returns {Promise<Object|null>} Task object or null if not found
   */
  async getTaskById(taskId) {
    try {
      return await ScrapingTask.findById(taskId);
    } catch (error) {
      console.error(`Error retrieving task with ID ${taskId}:`, error);
      throw error;
    }
  }

  /**
   * Execute a scraping task
   * @param {string} taskId - Task ID
   * @returns {Promise<void>}
   */
  async executeTask(taskId) {
    try {
      // Get the task
      const task = await this.getTaskById(taskId);
      if (!task) {
        throw new Error(`Task with ID ${taskId} not found`);
      }

      // Check if task is already running
      if (task.status === 'in_progress') {
        throw new Error('Task is already in progress');
      }

      // Update task status to in_progress
      task.status = 'in_progress';
      task.progress = 0;
      task.currentPage = '';
      task.stats.completedPages = 0;
      task.stats.failedPages = 0;
      task.stats.codeBlocksExtracted = 0;
      await task.save();

      // Get the scraping configuration
      const config = task.config;
      const pages = task.pages;
      const baseUrl = task.baseUrl;
      const totalPages = pages.length;
      const isSiteScrape = config.isSiteScrape || false;
      const maxDepth = config.maxDepth || 3;

      // Initialize scraping service
      const scraper = scrapingService;
      
      // For site scraping, we may need to discover additional pages
      const discoveredPages = new Set(pages.map(page => page.url));
      const processedPages = new Set();
      const pageQueue = [...pages];
      let currentDepth = 0;

      // Helper to extract links from a page and add them to the queue
      const extractAndAddLinks = async (pageHtml, pageUrl) => {
        if (!isSiteScrape || currentDepth >= maxDepth) return;
        
        try {
          const cheerio = require('cheerio');
          const { URL } = require('url');
          const $ = cheerio.load(pageHtml);
          
          const links = $('a[href]')
            .map((i, el) => $(el).attr('href'))
            .get()
            .filter(href => {
              try {
                // Resolve relative URLs
                const resolvedUrl = new URL(href, pageUrl).href;
                // Only include links from the same domain
                return resolvedUrl.startsWith(baseUrl);
              } catch (e) {
                return false;
              }
            })
            .map(href => {
              try {
                return new URL(href, pageUrl).href;
              } catch (e) {
                return null;
              }
            })
            .filter(url => url && !discoveredPages.has(url));
        
          for (const url of links) {
            discoveredPages.add(url);
            pageQueue.push({ url, depth: currentDepth + 1 });
          }
        } catch (error) {
          console.error(`Error extracting links from ${pageUrl}:`, error);
        }
      };

      let completedPages = 0;
      let failedPages = 0;
      let totalCodeBlocks = 0;

      // Process pages
      while (pageQueue.length > 0) {
        const page = pageQueue.shift();
        const url = page.url;
        
        // Skip already processed pages
        if (processedPages.has(url)) continue;
        processedPages.add(url);
        
        // Update depth tracking for site scraping
        if (isSiteScrape && page.depth !== undefined) {
          currentDepth = page.depth;
        }

        try {
          // Update current page in task
          task.currentPage = url;
          task.progress = (processedPages.size / (discoveredPages.size || 1)) * 100;
          await task.save();

          // Scrape the page
          const result = await scraper.scrapeSinglePage({
            url,
            storeInMongoDB: config.storeInMongoDB,
            storeLocally: config.storeLocally,
            localFormat: config.localFormat,
            customSelectors: ''
          });

          // For site scraping, extract links for the next depth level
          if (isSiteScrape && currentDepth < maxDepth && result.data) {
            await extractAndAddLinks(result.data.content, url);
          }

          // Update page status
          if (page._id) {
            const pageIndex = task.pages.findIndex(p => p._id.toString() === page._id.toString());
            if (pageIndex !== -1) {
              task.pages[pageIndex].status = 'completed';
            }
          }
          
          completedPages++;

          // Count code blocks
          if (result && result.data && result.data.codeBlocks) {
            totalCodeBlocks += result.data.codeBlocks.length;
          }
        } catch (error) {
          console.error(`Error scraping page ${url}:`, error);

          // Update page status
          if (page._id) {
            const pageIndex = task.pages.findIndex(p => p._id.toString() === page._id.toString());
            if (pageIndex !== -1) {
              task.pages[pageIndex].status = 'failed';
              task.pages[pageIndex].error = error.message;
            }
          }
          
          failedPages++;
        }

        // Update task stats
        task.stats.completedPages = completedPages;
        task.stats.failedPages = failedPages;
        task.stats.codeBlocksExtracted = totalCodeBlocks;
        await task.save();

        // Apply delay between requests if not the last page
        if (pageQueue.length > 0) {
          await this.delay(config.delayBetweenRequests);
        }
      }

      // Mark task as completed
      task.status = 'completed';
      task.progress = 100;
      task.currentPage = '';
      await task.save();

    } catch (error) {
      console.error(`Error executing task ${taskId}:`, error);
      
      // Update task status to failed
      try {
        const task = await this.getTaskById(taskId);
        if (task) {
          task.status = 'failed';
          await task.save();
        }
      } catch (updateError) {
        console.error(`Error updating task status to failed:`, updateError);
      }
      
      throw error;
    }
  }

  /**
   * Create a delay promise
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise<void>}
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new ScrapingTaskService();