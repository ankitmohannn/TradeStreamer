import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useRealTimeData } from "@/hooks/useRealTimeData";
import Header from "@/components/header";
import { 
  Newspaper, 
  Clock, 
  ExternalLink, 
  Search, 
  Filter,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  Eye
} from "lucide-react";
import { format, parseISO, isValid } from "date-fns";

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  urlToImage?: string;
  publishedAt: string;
  source: {
    name: string;
  };
  author?: string;
  cpiData?: string;
}

interface NewsResponse {
  status: string;
  totalResults: number;
  articles: NewsArticle[];
}

export default function News() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("business");

  // Build query key and URL with parameters
  const queryParams = new URLSearchParams();
  queryParams.set('category', selectedCategory);
  if (searchQuery.trim()) {
    queryParams.set('q', searchQuery.trim());
  }
  
  const newsQueryKey = [`/api/news?${queryParams.toString()}`];
  
  // Real-time news data using our custom hook
  const {
    data: newsData,
    isLoading,
    error,
    refetch
  } = useRealTimeData<NewsResponse>({
    queryKey: newsQueryKey,
    interval: 60000, // Refresh every minute for latest news
    enabled: true
  });

  const categories = [
    { id: "business", label: "Business", icon: TrendingUp },
    { id: "technology", label: "Technology", icon: Newspaper },
    { id: "general", label: "General", icon: AlertCircle }
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    refetch();
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSearchQuery(""); // Clear search when changing category
  };

  const formatPublishedDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (!isValid(date)) {
        return "Recently";
      }
      return format(date, "MMM dd, yyyy 'at' HH:mm");
    } catch {
      return "Recently";
    }
  };

  const getTimeAgo = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (!isValid(date)) {
        return "Recently";
      }
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      
      if (diffInMinutes < 1) return "Just now";
      if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    } catch {
      return "Recently";
    }
  };

  // Show error message if news fails to load
  useEffect(() => {
    if (error) {
      toast({
        title: "News Loading Error",
        description: "Unable to fetch latest market news. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const articles = newsData?.articles || [];
  const sortedArticles = articles.sort((a, b) => {
    const dateA = new Date(a.publishedAt);
    const dateB = new Date(b.publishedAt);
    return dateB.getTime() - dateA.getTime(); // Latest first
  });

  return (
    <div className="min-h-screen bg-background">
      <Header currentPage="/news" />

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gradient mb-2">Market News</h1>
              <p className="text-muted-foreground">
                Stay updated with the latest trending market news and financial updates
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => refetch()}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2 hover-lift transition-smooth"
                data-testid="button-refresh-news"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </Button>
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Eye className="h-3 w-3" />
                <span>{sortedArticles.length} articles</span>
              </Badge>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search market news..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-news"
                />
              </div>
            </form>
            
            <div className="flex space-x-2">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  onClick={() => handleCategoryChange(category.id)}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  className="flex items-center space-x-2 hover-lift transition-smooth"
                  data-testid={`button-category-${category.id}`}
                >
                  <category.icon className="h-4 w-4" />
                  <span>{category.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* News Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="modern-card hover-lift transition-smooth">
                <CardHeader className="pb-3">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-32 w-full mb-4 rounded-lg" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))
          ) : sortedArticles.length > 0 ? (
            sortedArticles.map((article, index) => (
              <Card
                key={`${article.url}-${index}`}
                className="modern-card hover-lift transition-smooth group"
                data-testid={`card-article-${index}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {article.source.name}
                      </Badge>
                      {article.cpiData && (
                        <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          CPI: {article.cpiData}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {getTimeAgo(article.publishedAt)}
                    </div>
                  </div>
                  <CardTitle className="text-sm font-semibold leading-tight line-clamp-3 group-hover:text-primary transition-colors">
                    {article.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {article.urlToImage && (
                    <div className="mb-4 rounded-lg overflow-hidden">
                      <img
                        src={article.urlToImage}
                        alt={article.title}
                        className="w-full h-32 object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {article.description || "No description available."}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                      {formatPublishedDate(article.publishedAt)}
                    </div>
                    <Button
                      asChild
                      size="sm"
                      variant="ghost"
                      className="text-primary hover:bg-primary/10 hover-lift transition-smooth"
                      data-testid={`button-read-article-${index}`}
                    >
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1"
                      >
                        <span>Read</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            // No articles found
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <Newspaper className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No News Found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery
                  ? `No articles found for "${searchQuery}"`
                  : "No articles available at the moment"}
              </p>
              <Button
                onClick={() => {
                  setSearchQuery("");
                  refetch();
                }}
                variant="outline"
                className="hover-lift transition-smooth"
                data-testid="button-clear-search"
              >
                {searchQuery ? "Clear Search" : "Try Again"}
              </Button>
            </div>
          )}
        </div>

        {/* News Stats */}
        {!isLoading && sortedArticles.length > 0 && (
          <div className="mt-8 p-4 bg-accent/50 rounded-lg text-center">
            <p className="text-sm text-muted-foreground">
              Displaying {sortedArticles.length} latest {selectedCategory} news articles
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}