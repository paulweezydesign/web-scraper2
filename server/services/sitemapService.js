const cheerio = require('cheerio');
const puppeteer = require('puppeteer');
const { URL } = require('url');
const websiteAnalysisService = require('./websiteAnalysisService');

/**
 * Service for generating sitemaps
 */
class SitemapService {
  /**
   * Generate a sitemap for a website
   * @param {Object} options - Generation options
   * @param {string} options.url - Base URL to analyze
   * @param {string} options.format - Format of the sitemap (xml, html)
   * @param {number} options.maxDepth - Maximum depth of pages to include
   * @returns {Promise<Object>} Generated sitemap
   */
  async generateSitemap(options) {
    const { url, format = 'xml', maxDepth = 3 } = options;

    try {
      // Use the website analysis service to get all pages
      const pages = await websiteAnalysisService.analyzeWebsite({
        url,
        maxPages: 500, // Higher limit for sitemap generation
        timeout: 60000 // Longer timeout for larger sites
      });

      // Organize pages into a hierarchical structure
      const sitemapData = this.organizePagesHierarchically(url, pages);

      // Convert to requested format
      let sitemapContent;
      if (format === 'xml') {
        sitemapContent = this.generateXmlSitemap(sitemapData.pages);
      } else {
        sitemapContent = this.generateHtmlSitemap(sitemapData.pages);
      }

      return {
        rootUrl: url,
        format,
        totalUrls: pages.length,
        maxDepth,
        pages: sitemapData.pages,
        sitemapContent
      };
    } catch (error) {
      console.error('Error generating sitemap:', error);
      throw error;
    }
  }

  /**
   * Organize pages into a hierarchical structure
   * @param {string} baseUrl - Base URL of the website
   * @param {Array} pages - Array of pages found
   * @returns {Object} Hierarchical structure of pages
   */
  organizePagesHierarchically(baseUrl, pages) {
    const baseUrlObj = new URL(baseUrl);
    const rootUrl = `${baseUrlObj.protocol}//${baseUrlObj.hostname}`;
    
    // Create a map to store the hierarchy
    const pageMap = new Map();
    
    // Create the root node
    const rootNode = {
      url: rootUrl,
      title: baseUrlObj.hostname,
      children: [],
      level: 0
    };
    pageMap.set(rootUrl, rootNode);
    
    // Sort pages by path length to ensure parent paths are processed first
    const sortedPages = [...pages].sort((a, b) => {
      const pathA = new URL(a.url).pathname.split('/').filter(Boolean).length;
      const pathB = new URL(b.url).pathname.split('/').filter(Boolean).length;
      return pathA - pathB;
    });
    
    // Add each page to the hierarchy
    for (const page of sortedPages) {
      const pageUrl = new URL(page.url);
      const pagePath = pageUrl.pathname;
      const pathSegments = pagePath.split('/').filter(Boolean);
      
      // Skip if this is the root
      if (pathSegments.length === 0) continue;
      
      // Find the parent page
      let parentPath = '';
      let parentNode = rootNode;
      
      for (let i = 0; i < pathSegments.length - 1; i++) {
        const currentPath = parentPath + '/' + pathSegments[i];
        const potentialParentUrl = `${rootUrl}${currentPath}`;
        
        if (pageMap.has(potentialParentUrl)) {
          parentNode = pageMap.get(potentialParentUrl);
          parentPath = currentPath;
        }
      }
      
      // Create the current page node
      const pageNode = {
        url: page.url,
        title: page.title,
        children: [],
        level: pathSegments.length
      };
      
      // Add to parent's children
      parentNode.children.push(pageNode);
      
      // Add to map
      pageMap.set(page.url, pageNode);
    }
    
    return {
      rootUrl,
      pages: [rootNode]
    };
  }

  /**
   * Generate XML sitemap
   * @param {Array} pages - Hierarchical pages
   * @returns {string} XML sitemap content
   */
  generateXmlSitemap(pages) {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    
    // Recursive function to add all pages
    const addPagesToXml = (pageNodes) => {
      for (const page of pageNodes) {
        xml += '  <url>\n';
        xml += `    <loc>${page.url}</loc>\n`;
        xml += '    <changefreq>weekly</changefreq>\n';
        xml += '    <priority>0.8</priority>\n';
        xml += '  </url>\n';
        
        if (page.children && page.children.length > 0) {
          addPagesToXml(page.children);
        }
      }
    };
    
    addPagesToXml(pages);
    xml += '</urlset>';
    
    return xml;
  }

  /**
   * Generate HTML sitemap
   * @param {Array} pages - Hierarchical pages
   * @returns {string} HTML sitemap content
   */
  generateHtmlSitemap(pages) {
    let html = '<!DOCTYPE html>\n<html>\n<head>\n';
    html += '  <meta charset="UTF-8">\n';
    html += '  <title>Sitemap</title>\n';
    html += '  <style>\n';
    html += '    body { font-family: Arial, sans-serif; margin: 20px; }\n';
    html += '    ul { list-style-type: none; }\n';
    html += '    li { margin: 5px 0; }\n';
    html += '    a { text-decoration: none; color: #0366d6; }\n';
    html += '    a:hover { text-decoration: underline; }\n';
    html += '  </style>\n';
    html += '</head>\n<body>\n';
    html += '  <h1>Sitemap</h1>\n';
    
    // Recursive function to add all pages
    const addPagesToHtml = (pageNodes, level = 0) => {
      html += `  <ul style="margin-left: ${level * 20}px;">\n`;
      
      for (const page of pageNodes) {
        html += `    <li><a href="${page.url}">${page.title || page.url}</a></li>\n`;
        
        if (page.children && page.children.length > 0) {
          addPagesToHtml(page.children, level + 1);
        }
      }
      
      html += '  </ul>\n';
    };
    
    addPagesToHtml(pages);
    html += '</body>\n</html>';
    
    return html;
  }
}

module.exports = new SitemapService();