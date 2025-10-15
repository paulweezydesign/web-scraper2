import React from 'react';
import { Clock, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getRecentScrapes } from '@/api/scraping';

export function RecentScrapes() {
  const [recentScrapes, setRecentScrapes] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchRecentScrapes = async () => {
      try {
        const result = await getRecentScrapes();
        setRecentScrapes(result.scrapes);
      } catch (error) {
        console.error('Failed to fetch recent scrapes:', error);
        setError('Failed to load recent scrapes');
      } finally {
        setLoading(false);
      }
    };

    fetchRecentScrapes();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-2 text-muted-foreground">Loading recent scrapes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  if (recentScrapes.length === 0) {
    return (
      <div className="text-center py-8">
        <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
        <h3 className="text-lg font-medium">No Recent Scrapes</h3>
        <p className="text-muted-foreground">Your recently scraped documentation will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recentScrapes.map((scrape) => (
        <div key={scrape._id} className="flex items-start justify-between border-b pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-medium">{scrape.title}</h3>
              <Badge variant={scrape.type === 'single' ? 'default' : scrape.type === 'multiple' ? 'secondary' : 'outline'}>
                {scrape.type}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1 truncate max-w-md">{scrape.url}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span>{new Date(scrape.date).toLocaleString()}</span>
              <span>{scrape.pagesCount} pages</span>
              <span>{scrape.codeBlocksCount} code blocks</span>
            </div>
          </div>
          <Button size="sm" variant="ghost" className="shrink-0">
            <ExternalLink className="h-4 w-4 mr-2" />
            View
          </Button>
        </div>
      ))}
    </div>
  );
}