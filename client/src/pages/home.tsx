import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { User, PineScript } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { useMarketOverview } from "@/hooks/useMarketData";
import { TrendingUp, BarChart3, Code, History, Settings, Zap, Shield, Target, Key, Play, Pause, Plus, Terminal, TrendingDown, Bitcoin, DollarSign, Fuel, Newspaper, Clock, ExternalLink, ArrowRight } from "lucide-react";
import Header from "@/components/header";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const typedUser = user as User | undefined;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Terminal authorization state
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Fetch saved strategies
  const { data: strategies = [] } = useQuery<PineScript[]>({
    queryKey: ["/api/pine-scripts"],
    enabled: isAuthenticated,
  });

  // Fetch real portfolio stats
  const { data: portfolioStats, isLoading: statsLoading } = useQuery<{
    totalValue: number;
    totalPnL: number;
    todaysPnL: number;
    winRate: number;
    totalTrades: number;
    activeTrades: number;
    activeStrategies: number;
  }>({
    queryKey: ["/api/portfolio/stats"],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch market news for home page
  const { data: marketNewsData } = useQuery<{
    status: string;
    totalResults: number;
    articles: Array<{
      title: string;
      description: string;
      publishedAt: string;
      source: { name: string };
      cpiData?: string;
      category: string;
    }>;
  }>({
    queryKey: ["/api/market-news"],
    enabled: isAuthenticated,
    refetchInterval: 60000, // Refresh every minute
  });

  // Use centralized market data for real-time overview
  const { data: marketOverview, isLoading: marketLoading } = useMarketOverview();

  // Toggle strategy active status
  const toggleStrategyMutation = useMutation({
    mutationFn: async ({ strategyId, isActive }: { strategyId: string; isActive: boolean }) => {
      const response = await apiRequest("PATCH", `/api/pine-scripts/${strategyId}`, { isActive });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Update Failed",
        description: "Failed to update strategy status. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleToggleStrategy = (strategyId: string, currentStatus: boolean) => {
    toggleStrategyMutation.mutate({
      strategyId,
      isActive: !currentStatus,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header currentPage="/" />

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Hero Section with Welcome Banner */}
        <div className="mb-8">
          {/* Welcome Banner */}
          <div className="relative rounded-2xl overflow-hidden shadow-modern h-64 sm:h-72 lg:h-80 gradient-primary modern-card hover-lift transition-smooth">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-transparent"></div>
            <div className="absolute inset-0 opacity-30">
              <div className="h-full w-full bg-[radial-gradient(circle_at_50%_50%,_rgba(255,255,255,0.1)_1px,_transparent_1px)] bg-[length:24px_24px]"></div>
            </div>
            
            {/* Content */}
            <div className="relative h-full flex flex-col justify-center px-4 sm:px-6 lg:px-8">
              <div className="mb-4 sm:mb-6">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3 leading-tight">
                  Welcome, {typedUser?.firstName || typedUser?.email?.split('@')[0] || 'Trader'}!
                </h1>
                <p className="text-white/90 text-sm sm:text-base lg:text-lg">
                  Your algorithmic trading dashboard is ready. Choose where you'd like to start.
                </p>
              </div>
              
              {/* Quick Action in Banner */}
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <Button asChild className="bg-white text-primary hover:bg-white/90 font-medium shadow-modern hover-lift transition-smooth">
                  <a href="/dashboard">Start Trading</a>
                </Button>
                <Button asChild variant="outline" className="border-2 border-white bg-white/10 text-white hover:bg-white hover:text-primary font-medium glass transition-smooth">
                  <a href="/strategies">View Strategies</a>
                </Button>
                <div className="flex items-center space-x-3">
                  <Button 
                    onClick={() => setIsAuthorized(!isAuthorized)}
                    className={`flex items-center space-x-2 px-4 py-2 border-2 border-white font-medium transition-smooth hover-lift shadow-modern ${
                      isAuthorized 
                        ? 'gradient-success text-white' 
                        : 'gradient-secondary text-white'
                    }`}
                  >
                    <Terminal className="h-4 w-4" />
                    <span className="text-sm font-medium">Terminal</span>
                  </Button>
                  <span className={`text-xs text-white opacity-90 ${!isAuthorized ? 'animate-blink' : ''}`}>
                    {isAuthorized ? 'authorized to trade' : 'unauthorised to trade'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="modern-card hover-lift transition-smooth cursor-pointer">
            <a href="/dashboard" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 gradient-success rounded-full flex items-center justify-center mx-auto mb-4 shadow-modern">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Trade Section</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Live trading dashboard with charts, positions, and trade execution
                </p>
                <Button className="w-full gradient-success text-white hover-lift transition-smooth">
                  Start Trading
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="modern-card hover-lift transition-smooth cursor-pointer">
            <a href="/strategies" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 gradient-info rounded-full flex items-center justify-center mx-auto mb-4 shadow-modern">
                  <Code className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Strategy Lab</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create and manage Pine Script strategies for automated trading
                </p>
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white transition-smooth">
                  Manage Strategies
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="modern-card hover-lift transition-smooth cursor-pointer">
            <a href="/analytics" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-modern">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Analytics</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Performance analytics, reports, and trading insights
                </p>
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white transition-smooth">
                  View Analytics
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="modern-card hover-lift transition-smooth cursor-pointer">
            <a href="/trade-history" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 gradient-warning rounded-full flex items-center justify-center mx-auto mb-4 shadow-modern">
                  <History className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Trade History</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Complete history of all executed trades with detailed records
                </p>
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white transition-smooth">
                  View History
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="modern-card hover-lift transition-smooth cursor-pointer">
            <a href="/broker-integration" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 gradient-secondary rounded-full flex items-center justify-center mx-auto mb-4 shadow-modern">
                  <Key className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Broker Setup</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect your Dhan, Groww, or other broker accounts for live trading
                </p>
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white transition-smooth">
                  Setup Brokers
                </Button>
              </CardContent>
            </a>
          </Card>
        </div>

        {/* Market News Section */}
        <div className="mt-12">
          <div className="flex items-center mb-6">
            <div className="w-8 h-8 gradient-warning rounded-lg flex items-center justify-center mr-3 shadow-modern">
              <Newspaper className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">Market News & Updates</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Indian Markets */}
            <Card className="modern-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-lg">
                  <div className="w-6 h-6 gradient-info rounded flex items-center justify-center mr-2 shadow-modern">
                    <BarChart3 className="h-4 w-4 text-white" />
                  </div>
                  Indian Markets
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {marketLoading ? (
                    <div className="space-y-3">
                      <div className="animate-pulse bg-gray-200 rounded-lg h-20"></div>
                      <div className="animate-pulse bg-gray-200 rounded-lg h-20"></div>
                    </div>
                  ) : (
                    <>
                      {marketOverview?.find(item => item.symbol === 'NIFTY50') && (
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg border">
                          <div>
                            <p className="font-semibold text-slate-900">NIFTY 50</p>
                            <p className="text-sm text-slate-600">NSE Index</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">₹{marketOverview.find(item => item.symbol === 'NIFTY50')?.price.toFixed(2)}</p>
                            <div className="flex items-center">
                              {(marketOverview.find(item => item.symbol === 'NIFTY50')?.changePercent || 0) >= 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                              )}
                              <span className={`text-sm font-medium ${
                                (marketOverview.find(item => item.symbol === 'NIFTY50')?.changePercent || 0) >= 0 
                                  ? 'text-green-600' 
                                  : 'text-red-600'
                              }`}>
                                {(marketOverview.find(item => item.symbol === 'NIFTY50')?.changePercent || 0) >= 0 ? '+' : ''}
                                {marketOverview.find(item => item.symbol === 'NIFTY50')?.changePercent.toFixed(2)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {marketOverview?.find(item => item.symbol === 'BANKNIFTY') && (
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg border">
                          <div>
                            <p className="font-semibold text-slate-900">BANK NIFTY</p>
                            <p className="text-sm text-slate-600">NSE Index</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">₹{marketOverview.find(item => item.symbol === 'BANKNIFTY')?.price.toFixed(2)}</p>
                            <div className="flex items-center">
                              {(marketOverview.find(item => item.symbol === 'BANKNIFTY')?.changePercent || 0) >= 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                              )}
                              <span className={`text-sm font-medium ${
                                (marketOverview.find(item => item.symbol === 'BANKNIFTY')?.changePercent || 0) >= 0 
                                  ? 'text-green-600' 
                                  : 'text-red-600'
                              }`}>
                                {(marketOverview.find(item => item.symbol === 'BANKNIFTY')?.changePercent || 0) >= 0 ? '+' : ''}
                                {marketOverview.find(item => item.symbol === 'BANKNIFTY')?.changePercent.toFixed(2)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
                
                <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                  <p className="text-sm text-amber-800 font-medium mb-1">Market Update</p>
                  <p className="text-xs text-amber-700">
                    Markets under pressure due to 25% US tariff concerns on Indian imports. FII selling ₹56B, offset by DII inflows of ₹63.7B.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Global Assets */}
            <Card className="modern-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-lg">
                  <div className="w-6 h-6 gradient-success rounded flex items-center justify-center mr-2 shadow-modern">
                    <TrendingUp className="h-4 w-4 text-white" />
                  </div>
                  Global Assets
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {marketLoading ? (
                    <div className="space-y-3">
                      <div className="animate-pulse bg-gray-200 rounded-lg h-20"></div>
                      <div className="animate-pulse bg-gray-200 rounded-lg h-20"></div>
                      <div className="animate-pulse bg-gray-200 rounded-lg h-20"></div>
                    </div>
                  ) : (
                    <>
                      {marketOverview?.find(item => item.symbol === 'BITCOIN') && (
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg border">
                          <div>
                            <p className="font-semibold text-slate-900">Bitcoin</p>
                            <p className="text-sm text-slate-600">BTC/USD</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">${marketOverview.find(item => item.symbol === 'BITCOIN')?.price.toFixed(0)}</p>
                            <div className="flex items-center">
                              {(marketOverview.find(item => item.symbol === 'BITCOIN')?.changePercent || 0) >= 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                              )}
                              <span className={`text-sm font-medium ${
                                (marketOverview.find(item => item.symbol === 'BITCOIN')?.changePercent || 0) >= 0 
                                  ? 'text-green-600' 
                                  : 'text-red-600'
                              }`}>
                                {(marketOverview.find(item => item.symbol === 'BITCOIN')?.changePercent || 0) >= 0 ? '+' : ''}
                                {marketOverview.find(item => item.symbol === 'BITCOIN')?.changePercent.toFixed(2)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {marketOverview?.find(item => item.symbol === 'GOLD') && (
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg border">
                          <div>
                            <p className="font-semibold text-slate-900">Gold</p>
                            <p className="text-sm text-slate-600">XAU/USD</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">${marketOverview.find(item => item.symbol === 'GOLD')?.price.toFixed(2)}</p>
                            <div className="flex items-center">
                              {(marketOverview.find(item => item.symbol === 'GOLD')?.changePercent || 0) >= 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                              )}
                              <span className={`text-sm font-medium ${
                                (marketOverview.find(item => item.symbol === 'GOLD')?.changePercent || 0) >= 0 
                                  ? 'text-green-600' 
                                  : 'text-red-600'
                              }`}>
                                {(marketOverview.find(item => item.symbol === 'GOLD')?.changePercent || 0) >= 0 ? '+' : ''}
                                {marketOverview.find(item => item.symbol === 'GOLD')?.changePercent.toFixed(2)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {marketOverview?.find(item => item.symbol === 'CRUDEOIL') && (
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg border">
                          <div>
                            <p className="font-semibold text-slate-900">Crude Oil</p>
                            <p className="text-sm text-slate-600">WTI/Bbl</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">${marketOverview.find(item => item.symbol === 'CRUDEOIL')?.price.toFixed(2)}</p>
                            <div className="flex items-center">
                              {(marketOverview.find(item => item.symbol === 'CRUDEOIL')?.changePercent || 0) >= 0 ? (
                                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                              )}
                              <span className={`text-sm font-medium ${
                                (marketOverview.find(item => item.symbol === 'CRUDEOIL')?.changePercent || 0) >= 0 
                                  ? 'text-green-600' 
                                  : 'text-red-600'
                              }`}>
                                {(marketOverview.find(item => item.symbol === 'CRUDEOIL')?.changePercent || 0) >= 0 ? '+' : ''}
                                {marketOverview.find(item => item.symbol === 'CRUDEOIL')?.changePercent.toFixed(2)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
                
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800 font-medium mb-1">Global Outlook</p>
                  <p className="text-xs text-blue-700">
                    Bitcoin inches closer to $100K milestone. Gold breaks 50DMA resistance. Oil faces headwinds from demand concerns.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Market Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="modern-card bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20 hover-lift transition-smooth">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <TrendingDown className="h-5 w-5 text-red-600 mr-2" />
                  <h3 className="font-semibold text-red-900 dark:text-red-300">Market Pressure</h3>
                </div>
                <p className="text-sm text-red-800 dark:text-red-400">
                  US tariff concerns affecting Indian exporters. Pharma, textiles, electronics under pressure.
                </p>
              </CardContent>
            </Card>
            
            <Card className="modern-card bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20 hover-lift transition-smooth">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <Bitcoin className="h-5 w-5 text-green-600 mr-2" />
                  <h3 className="font-semibold text-green-900 dark:text-green-300">Crypto Rally</h3>
                </div>
                <p className="text-sm text-green-800 dark:text-green-400">
                  Bitcoin maintaining strong uptrend with bullish RSI and MACD signals. $100K target in sight.
                </p>
              </CardContent>
            </Card>
            
            <Card className="modern-card bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 hover-lift transition-smooth">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <DollarSign className="h-5 w-5 text-blue-600 mr-2" />
                  <h3 className="font-semibold text-blue-900 dark:text-blue-300">FII vs DII</h3>
                </div>
                <p className="text-sm text-blue-800 dark:text-blue-400">
                  Foreign investors sold ₹56B while domestic investors provided support with ₹63.7B inflows.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Market News and Updates */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Market</h2>
            <Button asChild variant="outline" size="sm" className="hover-lift transition-smooth">
              <a href="/news" className="flex items-center space-x-2">
                <span>View All News</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {marketNewsData?.articles?.slice(0, 4).map((article, index) => (
              <Card key={index} className="modern-card hover-lift transition-smooth">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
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
                      {(() => {
                        try {
                          const date = new Date(article.publishedAt);
                          const now = new Date();
                          const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
                          
                          if (diffInMinutes < 1) return "Just now";
                          if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
                          if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
                          return `${Math.floor(diffInMinutes / 1440)}d ago`;
                        } catch {
                          return "Recently";
                        }
                      })()}
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm leading-tight mb-2 line-clamp-2 text-foreground">
                    {article.title}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                    {article.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      Market Update
                    </Badge>
                    <Button size="sm" variant="ghost" className="text-primary hover:bg-primary/10 p-1 h-auto">
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Features Overview */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-foreground mb-6">Platform Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="modern-card hover-lift transition-smooth">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 gradient-info rounded-lg flex items-center justify-center mr-3 shadow-modern">
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Automated Execution</h3>
                </div>
                <p className="text-muted-foreground">
                  Connect Pine Script strategies with real brokers for automated trade execution with webhooks.
                </p>
              </CardContent>
            </Card>

            <Card className="modern-card hover-lift transition-smooth">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 gradient-success rounded-lg flex items-center justify-center mr-3 shadow-modern">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Secure Trading</h3>
                </div>
                <p className="text-muted-foreground">
                  Bank-grade security with encrypted API connections to trusted brokers like Dhan.
                </p>
              </CardContent>
            </Card>

            <Card className="modern-card hover-lift transition-smooth">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center mr-3 shadow-modern">
                    <BarChart3 className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Real-time Analytics</h3>
                </div>
                <p className="text-muted-foreground">
                  Advanced charts, technical indicators, and comprehensive performance tracking.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}