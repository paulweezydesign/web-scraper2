import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import { ArrowLeft, Database, Download, Search, Plus, Trash, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { analyzeWebsite, scrapeMultiplePages, getTaskStatus } from '@/api/scraping';

const scrapeFormSchema = z.object({
  baseUrl: z.string().url({ message: "Please enter a valid URL" }),
  storeInMongoDB: z.boolean().default(true),
  storeLocally: z.boolean().default(true),
  localFormat: z.string().default("json"),
  delayBetweenRequests: z.number().min(100).default(1000),
});

type ScrapeFormValues = z.infer<typeof scrapeFormSchema>;

export function MultipleScrape() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [foundPages, setFoundPages] = useState<Array<{url: string, title: string}>>([]);
  const [selectedPages, setSelectedPages] = useState<Array<{url: string, title: string}>>([]);
  const [isScrapingInProgress, setIsScrapingInProgress] = useState(false);
  const [scrapingProgress, setScrapingProgress] = useState(0);
  const [currentScrapingPage, setCurrentScrapingPage] = useState('');
  const [taskId, setTaskId] = useState<string | null>(null);

  const form = useForm<ScrapeFormValues>({
    resolver: zodResolver(scrapeFormSchema),
    defaultValues: {
      baseUrl: "",
      storeInMongoDB: true,
      storeLocally: true,
      localFormat: "json",
      delayBetweenRequests: 1000,
    },
  });

  const analyzeWebsiteHandler = async () => {
    console.log('=== Frontend analyzeWebsiteHandler called ===');
    const baseUrl = form.getValues("baseUrl");
    console.log('baseUrl from form:', baseUrl);

    if (!baseUrl) {
      console.log('No baseUrl provided, showing error toast');
      toast.error("Please enter a URL first");
      return;
    }

    setIsAnalyzing(true);
    console.log('Starting website analysis...');

    try {
      console.log('Calling analyzeWebsite API function...');
      const result = await analyzeWebsite({ url: baseUrl });
      console.log('analyzeWebsite result:', result);
      setFoundPages(result.pages);
      toast.success(`Found ${result.pages.length} pages on ${baseUrl}`);
    } catch (error: any) {
      console.error('Error in analyzeWebsiteHandler:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to analyze website. Please check the URL and try again."
      });
    } finally {
      setIsAnalyzing(false);
      console.log('Analysis completed, isAnalyzing set to false');
    }
  };

  const togglePageSelection = (page: {url: string, title: string}) => {
    setSelectedPages(prev => {
      const isAlreadySelected = prev.some(p => p.url === page.url);

      if (isAlreadySelected) {
        return prev.filter(p => p.url !== page.url);
      } else {
        return [...prev, page];
      }
    });
  };

  const selectAllPages = () => {
    setSelectedPages(foundPages);
  };

  const clearSelection = () => {
    setSelectedPages([]);
  };

  React.useEffect(() => {
    let intervalId: number | null = null;

    const checkTaskStatus = async () => {
      if (!taskId) return;

      try {
        const result = await getTaskStatus(taskId);
        if (result.success && result.task) {
          setScrapingProgress(result.task.progress);
          setCurrentScrapingPage(result.task.currentPage);

          // If task is complete, stop polling
          if (result.task.status === 'completed' || result.task.status === 'failed') {
            if (intervalId !== null) {
              window.clearInterval(intervalId);
            }

            if (result.task.status === 'completed') {
              toast.success(`Task completed successfully! Scraped ${result.task.stats.completedPages} pages.`);
            } else {
              toast.error(`Task failed: ${result.task.stats.failedPages} pages failed.`);
            }

            setIsScrapingInProgress(false);
          }
        }
      } catch (error: any) {
        console.error('Error checking task status:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message || "Failed to check task status"
        });
        if (intervalId !== null) {
          window.clearInterval(intervalId);
        }
        setIsScrapingInProgress(false);
      }
    };

    if (taskId && isScrapingInProgress) {
      // Poll every 2 seconds
      intervalId = window.setInterval(checkTaskStatus, 2000);
    }

    return () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [taskId, isScrapingInProgress]);

  const startScraping = async (data: ScrapeFormValues) => {
    if (selectedPages.length === 0) {
      toast.error("Please select at least one page to scrape");
      return;
    }

    setIsScrapingInProgress(true);
    setScrapingProgress(0);
    setCurrentScrapingPage('');

    try {
      const result = await scrapeMultiplePages(
        {
          baseUrl: data.baseUrl,
          pages: selectedPages,
          storeInMongoDB: data.storeInMongoDB,
          storeLocally: data.storeLocally,
          localFormat: data.localFormat,
          delayBetweenRequests: data.delayBetweenRequests,
        }
      );

      if (result.success && result.task_id) {
        setTaskId(result.task_id);
        toast.success(result.message || `Task created for ${selectedPages.length} pages`);
      } else {
        toast.error("Failed to create scraping task");
        setIsScrapingInProgress(false);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Error during scraping process"
      });
      setIsScrapingInProgress(false);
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
        <h1 className="text-3xl font-bold">Multiple Pages Scraping</h1>
      </div>

      <Card className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md">
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(startScraping)} className="space-y-6">
              <FormField
                control={form.control}
                name="baseUrl"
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
                        onClick={analyzeWebsiteHandler}
                        disabled={isAnalyzing}
                      >
                        {isAnalyzing ? "Analyzing..." : "Analyze"}
                      </Button>
                    </div>
                    <FormDescription>
                      Enter the main URL of the documentation website to analyze
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {foundPages.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Available Pages</h3>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={selectAllPages}
                      >
                        Select All
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={clearSelection}
                      >
                        Clear
                      </Button>
                    </div>
                  </div>

                  <ScrollArea className="h-60 border rounded-md p-2">
                    <div className="space-y-2">
                      {foundPages.map((page) => (
                        <div
                          key={page.url}
                          className={`flex items-center justify-between p-2 rounded-md ${
                            selectedPages.some(p => p.url === page.url)
                              ? 'bg-primary/10 border border-primary/30'
                              : 'hover:bg-muted/50'
                          }`}
                          onClick={() => togglePageSelection(page)}
                        >
                          <div className="flex-1 mr-2">
                            <div className="font-medium">{page.title}</div>
                            <div className="text-xs text-muted-foreground truncate">{page.url}</div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="w-8 h-8 p-0"
                          >
                            {selectedPages.some(p => p.url === page.url) ? (
                              <CheckCircle className="h-4 w-4 text-primary" />
                            ) : (
                              <Plus className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Selected:</span>
                    <span className="font-medium">{selectedPages.length} pages</span>
                  </div>
                </div>
              )}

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
                      <FormLabel>Delay Between Requests: {field.value}ms</FormLabel>
                      <FormControl>
                        <Slider
                          min={100}
                          max={5000}
                          step={100}
                          defaultValue={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                        />
                      </FormControl>
                      <FormDescription>
                        Time to wait between scraping each page (100-5000ms)
                      </FormDescription>
                    </FormItem>
                  )}
                />
              </div>

              {isScrapingInProgress && (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Progress: {Math.round(scrapingProgress)}%</span>
                    <span>
                      {Math.floor((scrapingProgress / 100) * selectedPages.length)} / {selectedPages.length} pages
                    </span>
                  </div>
                  <Progress value={scrapingProgress} className="h-2" />
                  {currentScrapingPage && (
                    <p className="text-sm truncate">
                      Current: {currentScrapingPage}
                    </p>
                  )}
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isScrapingInProgress || selectedPages.length === 0}
              >
                {isScrapingInProgress ? "Scraping in Progress..." : "Start Scraping Selected Pages"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}