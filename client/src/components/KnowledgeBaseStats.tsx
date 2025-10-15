import React from 'react';
import { BarChart, BookOpen, Code, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getKnowledgeBaseStats } from '@/api/scraping';

export function KnowledgeBaseStats() {
  const [stats, setStats] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const result = await getKnowledgeBaseStats();
        setStats(result);
      } catch (error) {
        console.error('Failed to fetch knowledge base stats:', error);
        setError('Failed to load statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-2 text-muted-foreground">Loading statistics...</p>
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

  if (!stats) {
    return (
      <div className="text-center py-8">
        <BarChart className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
        <h3 className="text-lg font-medium">No Statistics Available</h3>
        <p className="text-muted-foreground">Start scraping to build your knowledge base</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<BookOpen className="h-5 w-5 text-blue-500" />}
          label="Total Documents"
          value={stats.totalDocuments}
        />
        <StatCard
          icon={<Globe className="h-5 w-5 text-green-500" />}
          label="Websites"
          value={stats.websitesCount}
        />
        <StatCard
          icon={<Code className="h-5 w-5 text-purple-500" />}
          label="Code Blocks"
          value={stats.codeBlocksCount}
        />
        <StatCard
          icon={<BarChart className="h-5 w-5 text-amber-500" />}
          label="Storage Size"
          value={`${stats.storageSizeMB} MB`}
        />
      </div>

      <div>
        <h3 className="text-lg font-medium mb-3">Technologies Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {stats.technologies.map((tech: any) => (
            <div key={tech.name} className="flex items-center justify-between border rounded p-2">
              <span>{tech.name}</span>
              <Badge variant="secondary">{tech.count}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          <div className="bg-muted p-2 rounded-full">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}