import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Database, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { scrapeSinglePage } from '@/api/scraping';

const scrapeFormSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL" }),
  storeInMongoDB: z.boolean().default(true),
  storeLocally: z.boolean().default(true),
  localFormat: z.string().default("json"),
  customSelectors: z.string().optional(),
});

type ScrapeFormValues = z.infer<typeof scrapeFormSchema>;

export function SingleScrape() {
  const [isLoading, setIsLoading] = useState(false);
  const [scrapeCompleted, setScrapeCompleted] = useState(false);
  const [scrapeResult, setScrapeResult] = useState<any>(null);

  const form = useForm<ScrapeFormValues>({
    resolver: zodResolver(scrapeFormSchema),
    defaultValues: {
      url: "",
      storeInMongoDB: true,
      storeLocally: true,
      localFormat: "json",
      customSelectors: "",
    },
  });

  async function onSubmit(data: ScrapeFormValues) {
    setIsLoading(true);
    
    try {
      const result = await scrapeSinglePage(data);
      setScrapeResult(result.data);
      setScrapeCompleted(true);
      toast.success("Page scraped successfully!");
    } catch (error) {
      toast.error("Failed to scrape page. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center">
        <Link to="/" className="mr-4">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Single Page Scraping</h1>
      </div>
      
      <Card className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md">
        <CardContent className="pt-6">
          {!scrapeCompleted ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL to Scrape</FormLabel>
                      <FormControl>
                        <Input placeholder="https://react.dev/reference/react" {...field} />
                      </FormControl>
                      <FormDescription>
                        Enter the full URL of the documentation page you want to scrape
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid md:grid-cols-2 gap-6">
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
                            Save scraped content to your knowledge base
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
                            Save scraped content to your device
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
                        <FormDescription>
                          Choose the format for locally stored content
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
                <Tabs defaultValue="basic">
                  <TabsList>
                    <TabsTrigger value="basic">Basic</TabsTrigger>
                    <TabsTrigger value="advanced">Advanced</TabsTrigger>
                  </TabsList>
                  <TabsContent value="advanced" className="border rounded-md p-4 mt-2">
                    <FormField
                      control={form.control}
                      name="customSelectors"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Custom CSS Selectors (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="article .content, .documentation-main" {...field} />
                          </FormControl>
                          <FormDescription>
                            Comma-separated CSS selectors to target specific content
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                </Tabs>
                
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Scraping..." : "Start Scraping"}
                </Button>
              </form>
            </Form>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
                <Check className="h-6 w-6" />
                <span className="text-xl font-medium">Scraping Completed Successfully</span>
              </div>
              
              <div className="rounded-md bg-slate-50 dark:bg-slate-800 p-4">
                <h3 className="font-medium mb-2">Scraped Page Info</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="font-medium">URL:</div>
                  <div className="truncate">{scrapeResult?.url}</div>
                  <div className="font-medium">Title:</div>
                  <div>{scrapeResult?.title}</div>
                  <div className="font-medium">Content Length:</div>
                  <div>{scrapeResult?.contentLength} characters</div>
                  <div className="font-medium">Code Blocks:</div>
                  <div>{scrapeResult?.codeBlocks?.length || 0} blocks extracted</div>
                </div>
              </div>
              
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setScrapeCompleted(false)}>
                  Scrape Another Page
                </Button>
                <Link to="/knowledge">
                  <Button>View in Knowledge Base</Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}