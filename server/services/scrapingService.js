const puppeteer = require('puppeteer');
const cheerio = require('cheerio');
const fileService = require('./fileService');
const ScrapedPage = require('../models/ScrapedPage');
const { URL } = require('url');

/**
 * Service for web scraping functionality
 */
class ScrapingService {
  /**
   * Scrape a single web page and extract its content and code blocks
   * @param {Object} options - Scraping options
   * @param {string} options.url - URL to scrape
   * @param {boolean} options.storeInMongoDB - Whether to store in MongoDB
   * @param {boolean} options.storeLocally - Whether to store locally
   * @param {string} options.localFormat - Format to store locally (json, html, markdown)
   * @param {string} options.customSelectors - Custom CSS selectors to target specific content
   * @returns {Promise<Object>} The scraped data
   */
  async scrapeSinglePage(options) {
    try {
      const { url, storeInMongoDB = true, storeLocally = true, localFormat = 'json', customSelectors = '' } = options;

      // Validate URL
      try {
        new URL(url);
      } catch (error) {
        throw new Error('Invalid URL provided');
      }

      // Launch browser
      const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });

      try {
        const page = await browser.newPage();

        // Set viewport
        await page.setViewport({ width: 1280, height: 800 });

        // Navigate to URL
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

        // Get page title
        const title = await page.title();

        // Get page content
        const content = await page.content();

        // Extract code blocks and main content using cheerio
        const $ = cheerio.load(content);

        // Extract main content (we should store at least some of it, not leaving it empty)
        // We'll target common content containers
        const contentSelectors = [
          'article', 'main', '.content', '.documentation', '.markdown-body', 
          '.post-content', '.entry-content', '.docs-content'
        ];

        let mainContent = '';
        for (const selector of contentSelectors) {
          const selectedContent = $(selector).text();
          if (selectedContent && selectedContent.length > mainContent.length) {
            mainContent = selectedContent;
          }
        }

        // If no content was found with common selectors, use the body
        if (!mainContent) {
          mainContent = $('body').text();
        }

        // Limit content size if it's too large (for DB storage efficiency)
        if (mainContent.length > 50000) {
          mainContent = mainContent.substring(0, 50000) + '... (content truncated)';
        }

        // Parse custom selectors if provided
        const codeSelectors = customSelectors ?
          customSelectors.split(',').map(s => s.trim()) :
          ['pre code', 'code.hljs', '.code-block', '.highlight code'];

        // Extract code blocks
        const codeBlocks = [];

        for (const selector of codeSelectors) {
          $(selector).each((i, el) => {
            const $el = $(el);
            const code = $el.text().trim();

            if (code) {
              // Try to determine language
              let language = 'plaintext';

              // Check for class-based language indicators
              const classAttr = $el.attr('class') || '';
              const parentClassAttr = $el.parent().attr('class') || '';

              // Common patterns: language-javascript, lang-js, brush: js, etc.
              const langMatch = classAttr.match(/(?:language|lang|brush)[-:\s](\w+)/i) ||
                               parentClassAttr.match(/(?:language|lang|brush)[-:\s](\w+)/i);

              if (langMatch && langMatch[1]) {
                language = langMatch[1].toLowerCase();
              }

              codeBlocks.push({
                language,
                code,
                lineCount: code.split('\n').length
              });
            }
          });
        }

        // Create the scraped data object
        const scrapedData = {
          url,
          title,
          content: mainContent,
          contentLength: content.length,
          scrapeDate: new Date(),
          codeBlocks,
          type: 'single',
          metadata: {
            source: new URL(url).hostname,
            customSelectors: customSelectors || undefined
          }
        };

        // Store locally if requested
        let localPath;
        if (storeLocally) {
          localPath = await fileService.saveToFile(url, scrapedData, localFormat);
          scrapedData.localPath = localPath;
          scrapedData.format = localFormat;
        }

        // Store in MongoDB if requested
        if (storeInMongoDB) {
          const scrapedPage = new ScrapedPage(scrapedData);
          await scrapedPage.save();
        }

        return {
          success: true,
          data: scrapedData
        };
      } finally {
        await browser.close();
      }
    } catch (error) {
      console.error('Error scraping page:', error);
      throw error;
    }
  }
}

module.exports = new ScrapingService();