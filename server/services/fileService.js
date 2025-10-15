const fs = require('fs-extra');
const path = require('path');

/**
 * Service for handling file operations
 */
class FileService {
    constructor() {
        this.baseDir = path.join(process.cwd(), 'scraped_data');
    }

    /**
     * Initialize storage directories
     */
    async init() {
        await fs.ensureDir(this.baseDir);
    }

    /**
     * Save scraped content to a local file
     * @param {string} url - The URL that was scraped
     * @param {Object} data - The data to save
     * @param {string} format - The format to save in (json, html, markdown)
     * @returns {string} The path where the file was saved
     */
    async saveToFile(url, data, format = 'json') {
        await this.init();

        // Create sanitized filename from URL
        const urlObj = new URL(url);
        const domain = urlObj.hostname;
        const pathname = urlObj.pathname.replace(/\//g, '_');
        const timestamp = new Date().toISOString().replace(/:/g, '-');

        // Create directory structure
        const dirPath = path.join(this.baseDir, domain);
        await fs.ensureDir(dirPath);

        // Determine file extension and content
        let fileExtension, fileContent;

        switch (format) {
            case 'html':
                fileExtension = '.html';
                fileContent = this.convertToHtml(data);
                break;
            case 'markdown':
                fileExtension = '.md';
                fileContent = this.convertToMarkdown(data);
                break;
            case 'json':
            default:
                fileExtension = '.json';
                fileContent = JSON.stringify(data, null, 2);
                break;
        }

        const fileName = `${pathname || 'index'}_${timestamp}${fileExtension}`;
        const filePath = path.join(dirPath, fileName);

        await fs.writeFile(filePath, fileContent);

        return filePath;
    }

    /**
     * Escape HTML special characters
     * @param {string} html - The HTML to escape
     * @returns {string} Escaped HTML
     */
    escapeHtml(html) {
        return html
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    /**
     * Convert data to HTML format
     * @param {Object} data - The data to convert
     * @returns {string} HTML content
     */
    convertToHtml(data) {
        let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${data.title || 'Scraped Content'}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
    pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
    code { font-family: monospace; }
    .code-block { margin: 20px 0; }
    .language { font-size: 0.8em; color: #666; text-align: right; }
  </style>
</head>
<body>
  <h1>${data.title || 'Scraped Content'}</h1>
  <div class="metadata">
    <p>URL: <a href="${data.url}">${data.url}</a></p>
    <p>Scraped on: ${new Date(data.scrapeDate).toLocaleString()}</p>
  </div>
  <div class="content">
    ${data.content || ''}
  </div>`;

        if (data.codeBlocks && data.codeBlocks.length > 0) {
            html += `
  <h2>Code Blocks</h2>`;

            data.codeBlocks.forEach((block, index) => {
                html += `
  <div class="code-block">
    <div class="language">Language: ${block.language || 'plaintext'}</div>
    <pre><code>${this.escapeHtml(block.code)}</code></pre>
  </div>`;
            });
        }

        html += `
</body>
</html>`;

        return html;
    }

    /**
     * Convert data to Markdown format
     * @param {Object} data - The data to convert
     * @returns {string} Markdown content
     */
    convertToMarkdown(data) {
        let markdown = `# ${data.title || 'Scraped Content'}\n\n`;

        markdown += `URL: ${data.url}\n`;
        markdown += `Scraped on: ${new Date(data.scrapeDate).toLocaleString()}\n\n`;

        if (data.content) {
            markdown += `${data.content}\n\n`;
        }

        if (data.codeBlocks && data.codeBlocks.length > 0) {
            markdown += `## Code Blocks\n\n`;

            data.codeBlocks.forEach((block, index) => {
                markdown += `### Code Block ${index + 1} (${block.language || 'plaintext'})\n\n`;
                markdown += `\`\`\`${block.language || ''}\n${block.code}\n\`\`\`\n\n`;
            });
        }

        return markdown;
    }
}

module.exports = new FileService();