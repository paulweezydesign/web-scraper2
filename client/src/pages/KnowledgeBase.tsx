import React, { useState } from 'react';
import { Search, Filter, Code, Calendar, Globe, LayoutGrid, LayoutList, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { searchKnowledgeBase } from '@/api/scraping';
import { Skeleton } from '@/components/ui/skeleton';

export function KnowledgeBase() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedTechnologies, setSelectedTechnologies] = useState<string[]>([]);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<string>('all');

  const technologies = [
    'React', 'JavaScript', 'TypeScript', 'Next.js', 'CSS', 'HTML'
  ];

  const sources = [
    'react.dev', 'nextjs.org', 'developer.mozilla.org', 'javascript.info'
  ];

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!searchQuery.trim() && selectedTechnologies.length === 0 && selectedSources.length === 0) {
      return;
    }

    setIsSearching(true);

    try {
      const results = await searchKnowledgeBase({
        query: searchQuery,
        technologies: selectedTechnologies,
        sources: selectedSources,
        dateRange,
      });
      setSearchResults(results.documents);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleTechnology = (tech: string) => {
    setSelectedTechnologies(prev =>
      prev.includes(tech)
        ? prev.filter(t => t !== tech)
        : [...prev, tech]
    );
  };

  const toggleSource = (source: string) => {
    setSelectedSources(prev =>
      prev.includes(source)
        ? prev.filter(s => s !== source)
        : [...prev, source]
    );
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Knowledge Base</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewMode('grid')}
            className={viewMode === 'grid' ? 'bg-muted' : ''}
          >
            <LayoutGrid className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setViewMode('list')}
            className={viewMode === 'list' ? 'bg-muted' : ''}
          >
            <LayoutList className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardContent className="p-4 space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-2">Filters</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium flex items-center mb-2">
                      <Code className="h-4 w-4 mr-2" />
                      Technologies
                    </h4>
                    <div className="space-y-2">
                      {technologies.map(tech => (
                        <div key={tech} className="flex items-center">
                          <input
                            type="checkbox"
                            id={`tech-${tech}`}
                            checked={selectedTechnologies.includes(tech)}
                            onChange={() => toggleTechnology(tech)}
                            className="mr-2"
                          />
                          <label htmlFor={`tech-${tech}`} className="text-sm">{tech}</label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium flex items-center mb-2">
                      <Globe className="h-4 w-4 mr-2" />
                      Sources
                    </h4>
                    <div className="space-y-2">
                      {sources.map(source => (
                        <div key={source} className="flex items-center">
                          <input
                            type="checkbox"
                            id={`source-${source}`}
                            checked={selectedSources.includes(source)}
                            onChange={() => toggleSource(source)}
                            className="mr-2"
                          />
                          <label htmlFor={`source-${source}`} className="text-sm">{source}</label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium flex items-center mb-2">
                      <Calendar className="h-4 w-4 mr-2" />
                      Date Range
                    </h4>
                    <select
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="w-full text-sm rounded-md border border-input p-2"
                    >
                      <option value="all">All Time</option>
                      <option value="today">Today</option>
                      <option value="week">Past Week</option>
                      <option value="month">Past Month</option>
                      <option value="year">Past Year</option>
                    </select>
                  </div>
                </div>
              </div>

              <Button className="w-full" onClick={() => handleSearch()}>
                Apply Filters
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-3 space-y-6">
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search documentation..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-1">
                  <Filter className="h-4 w-4" />
                  <span className="hidden sm:inline">Filters</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Quick Filters</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Technologies</DropdownMenuLabel>
                {technologies.slice(0, 5).map(tech => (
                  <DropdownMenuCheckboxItem
                    key={tech}
                    checked={selectedTechnologies.includes(tech)}
                    onCheckedChange={() => toggleTechnology(tech)}
                  >
                    {tech}
                  </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Sources</DropdownMenuLabel>
                {sources.slice(0, 3).map(source => (
                  <DropdownMenuCheckboxItem
                    key={source}
                    checked={selectedSources.includes(source)}
                    onCheckedChange={() => toggleSource(source)}
                  >
                    {source}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button type="submit" disabled={isSearching}>
              {isSearching ? "Searching..." : "Search"}
            </Button>
          </form>

          {isSearching ? (
            <div className="space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : searchResults.length > 0 ? (
            <div className={viewMode === 'grid' ? "grid md:grid-cols-2 gap-4" : "space-y-4"}>
              {searchResults.map((doc) => (
                <Card key={doc._id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className={`p-4 ${viewMode === 'list' ? 'flex gap-4' : ''}`}>
                    <div className={viewMode === 'list' ? 'flex-1' : ''}>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium truncate">{doc.title}</h3>
                        <Badge variant="outline">{doc.technology}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {doc.description}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          {new Date(doc.scrapeDate).toLocaleDateString()}
                        </span>
                        <span className="flex items-center">
                          <Globe className="h-3 w-3 mr-1" />
                          {doc.source}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-lg">
              <Search className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="text-xl font-medium mb-1">No results found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}