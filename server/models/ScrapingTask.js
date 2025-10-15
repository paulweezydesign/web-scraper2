const mongoose = require('mongoose');

const scrapingTaskSchema = new mongoose.Schema({
  baseUrl: {
    type: String,
    required: true
  },
  pages: [{
    url: String,
    title: String,
    selected: { type: Boolean, default: true }
  }],
  config: {
    storeInMongoDB: { type: Boolean, default: true },
    storeLocally: { type: Boolean, default: false },
    localFormat: { type: String, enum: ['json', 'html', 'markdown'], default: 'json' },
    delayBetweenRequests: { type: Number, default: 1000 },
    maxDepth: { type: Number, default: 3 },
    generateSitemapFirst: { type: Boolean, default: true }
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'paused', 'completed', 'failed'],
    default: 'pending'
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  currentPage: {
    type: String,
    default: ''
  },
  stats: {
    totalPages: { type: Number, default: 0 },
    completedPages: { type: Number, default: 0 },
    failedPages: { type: Number, default: 0 },
    codeBlocksExtracted: { type: Number, default: 0 }
  },
  // Add sitemap field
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
  },
  results: [{
    url: String,
    title: String,
    status: { type: String, enum: ['success', 'failed'] },
    error: String,
    scrapedPageId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScrapedPage' },
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
scrapingTaskSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('ScrapingTask', scrapingTaskSchema);