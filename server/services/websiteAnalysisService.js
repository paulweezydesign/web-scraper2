const cheerio = require('cheerio');
const puppeteer = require('puppeteer');
const { URL } = require('url');

/**
 * Service for analyzing website structure
 */
class WebsiteAnalysisService {
  /**
   * Analyze a website to extract pages and structure
   * @param {Object} options - Analysis options
   * @param {string} options.url - URL to analyze
   * @param {number} options.maxPages - Maximum number of pages to analyze
   * @param {number} options.timeout - Request timeout in milliseconds
   * @returns {Promise<Array>} Array of page objects
   */
  async analyzeWebsite(options) {
    console.log('=== WebsiteAnalysisService.analyzeWebsite called ===');
    console.log('Options:', JSON.stringify(options, null, 2));
    
    const { url, maxPages = 100, timeout = 30000 } = options;

    let browser;
    try {
      console.log('Launching Puppeteer browser...');
      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu'
        ]
      });
      console.log('Browser launched successfully');

      console.log('Creating new page...');
      const page = await browser.newPage();
      
      console.log('Setting user agent...');
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      
      console.log(`Navigating to: ${url}`);
      await page.goto(url, { 
        waitUntil: 'domcontentloaded',
        timeout 
      });
      console.log('Page loaded successfully');

      console.log('Getting page content...');
      const content = await page.content();
      console.log(`Page content length: ${content.length} characters`);
      
      console.log('Loading content into Cheerio...');
      const $ = cheerio.load(content);
      
      console.log('Extracting links...');
      const links = new Set();
      const baseUrl = new URL(url);
      
      // Find all links on the page
      $('a[href]').each((i, element) => {
        const href = $(element).attr('href');
        console.log(`Found link: ${href}`);
        
        try {
          const linkUrl = new URL(href, url);
          
          // Only include links from the same domain
          if (linkUrl.hostname === baseUrl.hostname) {
            links.add(linkUrl.href);
            console.log(`Added to links set: ${linkUrl.href}`);
          } else {
            console.log(`Skipped external link: ${linkUrl.href}`);
          }
        } catch (error) {
          console.log(`Invalid URL skipped: ${href} - Error: ${error.message}`);
        }
      });

      console.log(`Total unique links found: ${links.size}`);
      
      // Convert to array and limit
      const linkArray = Array.from(links).slice(0, maxPages);
      console.log(`Links after limiting to ${maxPages}:`, linkArray);
      
      // Get page titles and metadata
      console.log('Getting page titles and metadata...');
      const pages = [];
      
      for (const linkUrl of linkArray) {
        try {
          console.log(`Processing page: ${linkUrl}`);
          
          await page.goto(linkUrl, { 
            waitUntil: 'domcontentloaded',
            timeout: 10000 
          });
          
          const title = await page.title();
          console.log(`Page title: ${title}`);
          
          pages.push({
            url: linkUrl,
            title: title || linkUrl,
            lastModified: new Date().toISOString()
          });
          
          console.log(`Added page to results: ${linkUrl}`);
          
          // Small delay to be respectful
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
          console.log(`Error processing page ${linkUrl}:`, error.message);
          // Add page without title if there's an error
          pages.push({
            url: linkUrl,
            title: linkUrl,
            lastModified: new Date().toISOString()
          });
        }
      }

      console.log(`Final pages array length: ${pages.length}`);
      console.log('Final pages:', JSON.stringify(pages, null, 2));
      
      return pages;
    } catch (error) {
      console.error('=== ERROR in WebsiteAnalysisService ===');
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      throw error;
    } finally {
      if (browser) {
        console.log('Closing browser...');
        await browser.close();
        console.log('Browser closed');
      }
    }
  }
}

module.exports = new WebsiteAnalysisService();