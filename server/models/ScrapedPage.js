const mongoose = require('mongoose');

// Code block schema for storing extracted code
const codeBlockSchema = new mongoose.Schema({
  language: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true
  },
  lineCount: {
    type: Number,
    default: 0
  }
});

// Main scraped page schema
const scrapedPageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  scrapeDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  codeBlocks: [codeBlockSchema],
  type: {
    type: String,
    enum: ['single', 'multiple', 'site'],
    required: true,
    index: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // Add sitemap field for site scrapes
  sitemap: {
    rootUrl: String,
    format: String,
    totalUrls: Number,
    maxDepth: Number,
    pages: [{
      url: String,
      title: String,
      children: [{
        url: String,
        title: String
      }],
      level: Number
    }],
    sitemapContent: String
  }
});

// Index for text search
scrapedPageSchema.index({ 
  title: 'text', 
  content: 'text' 
});

module.exports = mongoose.model('ScrapedPage', scrapedPageSchema);