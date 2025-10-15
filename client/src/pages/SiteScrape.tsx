import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import { ArrowLeft, Database, Download, Globe, Pause, Play, Share2, FileDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { generateSitemap, scrapeFullSite } from '@/api/scraping';

const scrapeFormSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL" }),
  maxDepth: z.number().min(1).max(10).default(3),
  storeInMongoDB: z.boolean().default(true),
  storeLocally: z.boolean().default(true),
  localFormat: z.string().default("json"),
  delayBetweenRequests: z.number().min(100).default(1000),
  generateSitemapFirst: z.boolean().default(true),
});

type ScrapeFormValues = z.infer<typeof scrapeFormSchema>;

export function SiteScrape() {
  const [sitemap, setSitemap] = useState<any>(null);
  const [isGeneratingSitemap, setIsGeneratingSitemap] = useState(false);
  const [isScrapingInProgress, setIsScrapingInProgress] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [scrapingProgress, setScrapingProgress] = useState(0);
  const [scrapingStats, setScrapingStats] = useState<{
    pagesScraped: number;
    totalPages: number;
    currentPage: string;
  }>({
    pagesScraped: 0,
    totalPages: 0,
    currentPage: "",
  });
  const [logMessages, setLogMessages] = useState<string[]>([]);

  const form = useForm<ScrapeFormValues>({
    resolver: zodResolver(scrapeFormSchema),
    defaultValues: {
      url: "",
      maxDepth: 3,
      storeInMongoDB: true,
      storeLocally: true,
      localFormat: "json",
      delayBetweenRequests: 1000,
      generateSitemapFirst: true,
    },
  });

  const generateSitemapHandler = async () => {
    const url = form.getValues("url");
    
    if (!url) {
      toast.error("Please enter a URL first");
      return;
    }

    setIsGeneratingSitemap(true);
    setLogMessages(prev => [...prev, `Generating sitemap for: ${url}`]);

    try {
      const result = await generateSitemap({ 
        url, 
        maxDepth: form.getValues("maxDepth") 
      });
      
      setSitemap(result.sitemap);
      setLogMessages(prev => [...prev, `Sitemap generated with ${result.sitemap.totalUrls} URLs`]);
      toast.success(`Sitemap generated with ${result.sitemap.totalUrls} URLs`);
    } catch (error) {
      toast.error("Failed to generate sitemap. Please check the URL and try again.");
      setLogMessages(prev => [...prev, `Error generating sitemap: ${error}`]);
    } finally {
      setIsGeneratingSitemap(false);
    }
  };

  const startScraping = async (data: ScrapeFormValues) => {
    setIsScrapingInProgress(true);
    setIsPaused(false);
    setScrapingProgress(0);
    setScrapingStats({
      pagesScraped: 0,
      totalPages: sitemap?.totalUrls || 0,
      currentPage: "",
    });
    setLogMessages(prev => [...prev, "Starting full site scraping..."]);

    try {
      if (data.generateSitemapFirst && !sitemap) {
        setLogMessages(prev => [...prev, "Generating sitemap first..."]);
        await generateSitemapHandler();
      }

      const result = await scrapeFullSite(data, {
        onProgress: (progress, stats) => {
          setScrapingProgress(progress);
          setScrapingStats(stats);
          if (stats.currentPage && stats.currentPage !== scrapingStats.currentPage) {
            setLogMessages(prev => [
              ...prev,
              `Scraping: ${stats.currentPage} (${Math.round(progress)}%)`
            ]);
          }
        },
        onPaused: (isPaused) => {
          setIsPaused(isPaused);
          setLogMessages(prev => [
            ...prev,
            isPaused ? "Scraping paused" : "Scraping resumed"
          ]);
        }
      });

      if (result.task_id) {
        setLogMessages(prev => [...prev, `Task created with ID: ${result.task_id}`]);
        
        if (result.sitemap) {
          setLogMessages(prev => [...prev, `Sitemap generated with ${result.sitemap.totalUrls} URLs`]);
        }
      }
      
      toast.success("Site scraping started successfully");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setLogMessages(prev => [...prev, `Error during scraping: ${errorMessage}`]);
      toast.error(`Error during scraping process: ${errorMessage}`);
      setIsScrapingInProgress(false);
    }
  };

  const togglePause = async () => {
    try {
      // In a real implementation, we would call an API to pause/resume
      // This functionality is not fully implemented in the backend yet
      // but we can prepare the frontend for it
      
      // Commented out for now as the backend endpoint doesn't exist yet:
      // const taskId = currentTaskId; // You'd need to store this when starting the task
      // const action = isPaused ? 'resume' : 'pause';
      // await api.post(`/api/scraping-tasks/${taskId}/${action}`);
      
      // For now, just update the UI state
      setIsPaused(!isPaused);
      setLogMessages(prev => [
        ...prev,
        !isPaused ? "Pausing scraping process..." : "Resuming scraping process..."
      ]);
      toast(
        !isPaused ? "Scraping paused" : "Scraping resumed",
        { description: !isPaused ? "You can resume at any time" : "Continuing from where we left off" }
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast.error(`Error toggling pause state: ${errorMessage}`);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center">
        <Link to="/" className="mr-4">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Full Site Scraping</h1>
      </div>

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3">
          <Card className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md">
            <CardContent className="pt-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(startScraping)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="url"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Website URL</FormLabel>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input placeholder="https://react.dev" {...field} />
                          </FormControl>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={generateSitemapHandler}
                            disabled={isGeneratingSitemap}
                          >
                            {isGeneratingSitemap ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Share2 className="h-4 w-4 mr-2" />
                            )}
                            Sitemap
                          </Button>
                        </div>
                        <FormDescription>
                          Enter the main URL of the documentation website to scrape
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="maxDepth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Maximum Depth: {field.value}</FormLabel>
                        <FormControl>
                          <Slider
                            min={1}
                            max={10}
                            step={1}
                            defaultValue={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                          />
                        </FormControl>
                        <FormDescription>
                          How deep to crawl from the main page (1-10)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="storeInMongoDB"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base flex items-center">
                              <Database className="h-4 w-4 mr-2" />
                              Store in MongoDB
                            </FormLabel>
                            <FormDescription>
                              Save to knowledge base
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="storeLocally"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base flex items-center">
                              <Download className="h-4 w-4 mr-2" />
                              Store Locally
                            </FormLabel>
                            <FormDescription>
                              Save to your device
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {form.watch("storeLocally") && (
                      <FormField
                        control={form.control}
                        name="localFormat"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Local Storage Format</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select format" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="json">JSON</SelectItem>
                                <SelectItem value="html">HTML</SelectItem>
                                <SelectItem value="markdown">Markdown</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name="delayBetweenRequests"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Delay Between Requests (ms)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={100}
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1000)}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="generateSitemapFirst"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>
                            Generate sitemap before scraping
                          </FormLabel>
                          <FormDescription>
                            Analyze the site structure before starting to scrape
                          </FormDescription>
                        </div>
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={isScrapingInProgress}
                    >
                      {isScrapingInProgress ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Globe className="h-4 w-4 mr-2" />
                      )}
                      {isScrapingInProgress ? "Scraping in Progress..." : "Start Full Site Scraping"}
                    </Button>
                    
                    {isScrapingInProgress && (
                      <Button type="button" variant="outline" onClick={togglePause}>
                        {isPaused ? (
                          <Play className="h-4 w-4 mr-2" />
                        ) : (
                          <Pause className="h-4 w-4 mr-2" />
                        )}
                        {isPaused ? "Resume" : "Pause"}
                      </Button>
                    )}
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md">
            <CardContent className="pt-6 space-y-4">
              <h3 className="text-lg font-medium">Scraping Progress</h3>

              {isScrapingInProgress && (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Progress: {Math.round(scrapingProgress)}%</span>
                    <span>
                      {scrapingStats.pagesScraped} / {scrapingStats.totalPages} pages
                    </span>
                  </div>
                  <Progress value={scrapingProgress} className="h-2" />
                  <p className="text-sm truncate">
                    Current: {scrapingStats.currentPage}
                  </p>
                </div>
              )}

              {sitemap && (
                <div className="border rounded-md p-3 bg-slate-50 dark:bg-slate-800">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm font-medium">Sitemap Overview</h4>
                    <Button variant="ghost" size="sm">
                      <FileDown className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total URLs:</span>
                      <span>{sitemap.totalUrls}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Depth:</span>
                      <span>{sitemap.maxDepth}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Root URL:</span>
                      <span className="truncate max-w-[180px]">{sitemap.rootUrl}</span>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium mb-2">Activity Log</h4>
                <ScrollArea className="h-[200px] border rounded-md p-2 bg-slate-50 dark:bg-slate-800">
                  <div className="space-y-1">
                    {logMessages.map((message, i) => (
                      <div key={i} className="text-sm">
                        <span className="text-muted-foreground">[{new Date().toLocaleTimeString()}]</span> {message}
                      </div>
                    ))}
                    {logMessages.length === 0 && (
                      <div className="text-sm text-muted-foreground italic">No activity yet</div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}