import api from './api';

// Description: Scrape a single web page
// Endpoint: POST /api/scrape/single
// Request: { url: string, storeInMongoDB: boolean, storeLocally: boolean, localFormat: string, customSelectors?: string }
// Response: { success: boolean, page?: object, error?: string }
export const scrapeSinglePage = (data: {
  url: string;
  storeInMongoDB: boolean;
  storeLocally: boolean;
  localFormat: string;
  customSelectors?: string;
}) => {
  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        page: {
          _id: '123456789012345678901234',
          url: data.url,
          title: 'React Components and Props',
          content: 'Components let you split the UI into independent, reusable pieces...',
          scrapeDate: new Date().toISOString(),
          codeBlocks: [
            { language: 'jsx', code: 'function Welcome(props) {\n  return <h1>Hello, {props.name}</h1>;\n}', lineCount: 3 },
            { language: 'jsx', code: 'const element = <Welcome name="Sara" />;\nReactDOM.render(element, document.getElementById(\'root\'));', lineCount: 2 },
          ],
          type: 'single',
        },
      });
    }, 500);
  });
  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/scrape/single', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Description: Get website structure from URL for analysis
// Endpoint: POST /api/website-analysis/analyze
// Request: { url: string, maxPages?: number }
// Response: { success: boolean, pages: Array<{ url: string, title: string, lastModified: string }>, error?: string }
export const analyzeWebsite = async (data: { url: string, maxPages?: number }) => {
  console.log('=== Frontend analyzeWebsite called ===');
  console.log('Data:', JSON.stringify(data, null, 2));
  
  try {
    console.log('Making API request to /api/website-analysis/analyze');
    const response = await api.post('/api/website-analysis/analyze', data);
    console.log('API response received:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error: any) {
    console.error('=== Frontend analyzeWebsite error ===');
    console.error('Error:', error);
    console.error('Error response:', error.response);
    console.error('Error message:', error.message);
    throw new Error(error?.response?.data?.error || error.message);
  }

  // Mock data removed and replaced with actual API call above
};

// Description: Generate a sitemap for a website
// Endpoint: POST /api/sitemap/generate
// Request: { url: string, format?: string, maxDepth?: number }
// Response: { success: boolean, sitemap: { rootUrl: string, format: string, totalUrls: number, maxDepth: number, pages: Array<{url: string, title: string, children: Array<{url: string, title: string}>}>, sitemapContent: string }, error?: string }
export const generateSitemap = async (data: { url: string, format?: string, maxDepth?: number }) => {
  try {
    const response = await api.post('/api/sitemap/generate', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }

  // Commented out mocked data
  /*
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        sitemap: [
          {
            url: 'https://react.dev/learn',
            title: 'Learn React',
            children: [
              { url: 'https://react.dev/learn/describing-the-ui', title: 'Describing the UI' },
              { url: 'https://react.dev/learn/adding-interactivity', title: 'Adding Interactivity' },
            ],
          },
          {
            url: 'https://react.dev/reference',
            title: 'API Reference',
            children: [
              { url: 'https://react.dev/reference/react', title: 'React API' },
              { url: 'https://react.dev/reference/react-dom', title: 'ReactDOM API' },
            ],
          },
        ],
      });
    }, 1500);
  });
  */
};

// Description: Get recent scraping operations
// Endpoint: GET /api/scrape/recent
// Request: {}
// Response: { scrapes: Array<{ _id: string, title: string, url: string, type: string, date: string, pagesCount: number, codeBlocksCount: number }> }
export const getRecentScrapes = () => {
  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        scrapes: [
          {
            _id: '123456789012345678901234',
            title: 'React Components',
            url: 'https://react.dev/reference/react/components',
            type: 'single',
            date: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
            pagesCount: 1,
            codeBlocksCount: 5,
          },
          {
            _id: '123456789012345678901235',
            title: 'MDN JavaScript',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
            type: 'multiple',
            date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
            pagesCount: 3,
            codeBlocksCount: 12,
          },
          {
            _id: '123456789012345678901236',
            title: 'Next.js Documentation',
            url: 'https://nextjs.org/docs',
            type: 'site',
            date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
            pagesCount: 8,
            codeBlocksCount: 24,
          },
        ],
      });
    }, 500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get('/api/scrape/recent');
  // } catch (error) {
  //   throw new Error(error?.response?.data?.error || error.message);
  // }
};

// Description: Get a scraped page by ID
// Endpoint: GET /api/scrape/:id
// Request: {}
// Response: { success: boolean, page: { _id: string, url: string, title: string, content: string, scrapeDate: string, codeBlocks: Array<{ language: string, code: string, lineCount: number }>, type: string, metadata: object }, error?: string }
export const getScrapedPageById = async (id: string) => {
  try {
    const response = await api.get(`/api/scrape/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Scrape multiple pages from a documentation website
// Endpoint: POST /api/scraping-tasks
// Request: { baseUrl: string, pages: Array<{url: string, title: string}>, storeInMongoDB: boolean, storeLocally: boolean, localFormat: string, delayBetweenRequests: number }
// Response: { success: boolean, task_id: string, message: string }
export const scrapeMultiplePages = async (
  data: {
    baseUrl: string;
    pages: Array<{url: string, title?: string}>;
    storeInMongoDB: boolean;
    storeLocally: boolean;
    localFormat: string;
    delayBetweenRequests: number;
  }
) => {
  try {
    const response = await api.post('/api/scraping-tasks', data);

    // If the task was created successfully, execute it
    if (response.data.success && response.data.task_id) {
      await api.post(`/api/scraping-tasks/${response.data.task_id}/execute`);
    }

    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Scrape a full documentation website
// Endpoint: POST /api/scrape/site
// Request: { url: string, maxDepth: number, storeInMongoDB: boolean, storeLocally: boolean, localFormat: string, delayBetweenRequests: number, generateSitemapFirst: boolean }
// Response: { success: boolean, message: string, task_id: string, sitemap?: { totalUrls: number } }
export const scrapeFullSite = async (
  data: {
    url: string;
    maxDepth: number;
    storeInMongoDB: boolean;
    storeLocally: boolean;
    localFormat: string;
    delayBetweenRequests: number;
    generateSitemapFirst: boolean;
  },
  callbacks?: {
    onProgress?: (progress: number, stats: { pagesScraped: number, totalPages: number, currentPage: string }) => void;
    onPaused?: (isPaused: boolean) => void;
  }
) => {
  try {
    // Start the scraping process
    const response = await api.post('/api/scrape/site', data);

    // If we have callbacks for progress updates, set up polling
    if (callbacks?.onProgress && response.data.success && response.data.task_id) {
      // Set up polling interval to check task status
      const taskId = response.data.task_id;
      let completed = false;
      let isPaused = false;

      const pollInterval = setInterval(async () => {
        try {
          const statusResponse = await api.get(`/api/scraping-tasks/${taskId}`);
          const task = statusResponse.data.task;

          if (task) {
            // Calculate progress
            const progress = task.progress;

            // Call the progress callback
            callbacks.onProgress(progress, {
              pagesScraped: task.stats.completedPages,
              totalPages: task.stats.totalPages || response.data.sitemap?.totalUrls || 0,
              currentPage: task.currentPage
            });

            // Check if paused status changed
            if (callbacks.onPaused && task.status === 'paused' && !isPaused) {
              isPaused = true;
              callbacks.onPaused(true);
            } else if (callbacks.onPaused && task.status !== 'paused' && isPaused) {
              isPaused = false;
              callbacks.onPaused(false);
            }

            // If task is completed or failed, stop polling
            if (task.status === 'completed' || task.status === 'failed') {
              clearInterval(pollInterval);
              completed = true;

              // Return final stats
              return {
                success: task.status === 'completed',
                message: task.status === 'completed' ?
                  "Full site scraping completed successfully" :
                  "Full site scraping failed",
                stats: {
                  totalPages: task.stats.totalPages,
                  completedPages: task.stats.completedPages,
                  failedPages: task.stats.failedPages,
                  codeBlocksExtracted: task.stats.codeBlocksExtracted
                }
              };
            }
          }
        } catch (error) {
          console.error('Error polling task status:', error);
        }
      }, 2000); // Poll every 2 seconds

      // Return the initial response
      return response.data;
    }

    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get knowledge base statistics
// Endpoint: GET /api/knowledge/stats
// Request: {}
// Response: { totalDocuments: number, websitesCount: number, codeBlocksCount: number, storageSizeMB: number, technologies: Array<{name: string, count: number}> }
export const getKnowledgeBaseStats = () => {
  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        totalDocuments: 142,
        websitesCount: 4,
        codeBlocksCount: 567,
        storageSizeMB: 28.5,
        technologies: [
          { name: "React", count: 56 },
          { name: "JavaScript", count: 87 },
          { name: "TypeScript", count: 42 },
          { name: "Next.js", count: 34 },
          { name: "CSS", count: 12 },
          { name: "HTML", count: 15 }
        ]
      });
    }, 1000);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.get('/api/knowledge/stats');
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Search the knowledge base
// Endpoint: POST /api/knowledge/search
// Request: { query: string, technologies?: string[], sources?: string[], dateRange?: string }
// Response: { documents: Array<{ _id: string, title: string, description: string, content: string, technology: string, source: string, scrapeDate: string, url: string, codeBlocks: Array<{language: string, code: string}> }> }
export const searchKnowledgeBase = (data: {
  query: string;
  technologies?: string[];
  sources?: string[];
  dateRange?: string;
}) => {
  // Mocking the response
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        documents: [
          {
            _id: "1",
            title: "React Components",
            description: "Components let you split the UI into independent, reusable pieces, and think about each piece in isolation.",
            content: "Components are one of the core concepts of React. They are the foundation upon which you build user interfaces (UIs)...",
            technology: "React",
            source: "react.dev",
            scrapeDate: "2023-05-15T14:30:00Z",
            url: "https://react.dev/reference/react/components",
            codeBlocks: [
              { language: "jsx", code: "function Welcome(props) {\n  return <h1>Hello, {props.name}</h1>;\n}" }
            ]
          },
          {
            _id: "2",
            title: "JavaScript Arrow Functions",
            description: "Arrow functions are a more concise syntax for writing function expressions in JavaScript.",
            content: "Arrow functions were introduced in ES6. They allow us to write shorter function syntax...",
            technology: "JavaScript",
            source: "developer.mozilla.org",
            scrapeDate: "2023-04-20T10:15:00Z",
            url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions",
            codeBlocks: [
              { language: "javascript", code: "const sum = (a, b) => a + b;" }
            ]
          },
          {
            _id: "3",
            title: "TypeScript Interfaces",
            description: "Interfaces in TypeScript provide a way to define the shape of an object.",
            content: "One of TypeScript's core principles is that type checking focuses on the shape that values have...",
            technology: "TypeScript",
            source: "typescriptlang.org",
            scrapeDate: "2023-03-10T09:45:00Z",
            url: "https://www.typescriptlang.org/docs/handbook/interfaces.html",
            codeBlocks: [
              { language: "typescript", code: "interface User {\n  name: string;\n  id: number;\n}" }
            ]
          },
          {
            _id: "4",
            title: "Next.js Pages",
            description: "In Next.js, a page is a React Component exported from a file in the pages directory.",
            content: "Pages are associated with a route based on their file name. For example, pages/about.js is mapped to /about...",
            technology: "Next.js",
            source: "nextjs.org",
            scrapeDate: "2023-02-05T11:30:00Z",
            url: "https://nextjs.org/docs/basic-features/pages",
            codeBlocks: [
              { language: "jsx", code: "function About() {\n  return <div>About</div>\n}\n\nexport default About" }
            ]
          }
        ]
      });
    }, 1500);
  });

  // Uncomment the below lines to make an actual API call
  // try {
  //   return await api.post('/api/knowledge/search', data);
  // } catch (error) {
  //   throw new Error(error?.response?.data?.message || error.message);
  // }
};

// Description: Get task status by ID
// Endpoint: GET /api/scrape/:id/status
// Request: {}
// Response: { success: boolean, task: { _id: string, baseUrl: string, status: string, progress: number, currentPage: string, stats: { totalPages: number, completedPages: number, failedPages: number, codeBlocksExtracted: number }, createdAt: string, updatedAt: string, config: object } }
export const getTaskStatus = async (taskId: string) => {
  try {
    const response = await api.get(`/api/scrape/${taskId}/status`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get sitemap for a specific scraping job
// Endpoint: GET /api/scrape/{job_id}/sitemap
// Request: {}
// Response: { success: boolean, sitemap: { rootUrl: string, format: string, totalUrls: number, maxDepth: number, pages: Array<{url: string, title: string, children: Array<{url: string, title: string}>, level: number}>, sitemapContent: string }, error?: string }
export const getJobSitemap = async (jobId: string) => {
  try {
    const response = await api.get(`/api/scrape/${jobId}/sitemap`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};