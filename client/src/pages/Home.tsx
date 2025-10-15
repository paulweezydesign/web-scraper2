import React from 'react';
import { Link } from 'react-router-dom';
import { Database, FileType2, Globe, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RecentScrapes } from '@/components/RecentScrapes';
import { KnowledgeBaseStats } from '@/components/KnowledgeBaseStats';

export function Home() {
  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          WebDocScraper
        </h1>
        <p className="text-xl text-muted-foreground">
          Extract, preserve, and organize documentation from technical websites
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl flex items-center gap-2">
              <FileType2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              Single Page Scraping
            </CardTitle>
            <CardDescription>
              Extract content from a specific documentation page
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/scrape/single">
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                Scrape Single Page
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Database className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              Multiple Pages Scraping
            </CardTitle>
            <CardDescription>
              Extract content from selected pages of a documentation site
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/scrape/multiple">
              <Button className="w-full bg-purple-600 hover:bg-purple-700">
                Scrape Multiple Pages
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Globe className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              Full Site Scraping
            </CardTitle>
            <CardDescription>
              Extract content from an entire documentation website
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/scrape/site">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                Scrape Full Site
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="recent">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="recent">Recent Scrapes</TabsTrigger>
          <TabsTrigger value="stats">Knowledge Base Stats</TabsTrigger>
        </TabsList>
        <TabsContent value="recent" className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-md p-4 mt-2">
          <RecentScrapes />
        </TabsContent>
        <TabsContent value="stats" className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-md p-4 mt-2">
          <KnowledgeBaseStats />
        </TabsContent>
      </Tabs>

      <div className="mt-8 rounded-lg bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-6 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Search Knowledge Base</h2>
          <Search className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search documentation..."
            className="w-full rounded-md border border-input bg-background px-3 py-2"
          />
          <Link to="/knowledge">
            <Button className="bg-primary hover:bg-primary/90">Search</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}