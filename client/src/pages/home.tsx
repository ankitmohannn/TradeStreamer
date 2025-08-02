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
import { TrendingUp, BarChart3, Code, History, Settings, Zap, Shield, Target, Key, Play, Pause, Plus, Terminal, TrendingDown, Bitcoin, DollarSign, Fuel, Newspaper } from "lucide-react";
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
    <div className="min-h-screen bg-slate-50">
      <Header currentPage="/" />

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Hero Section with Welcome Banner */}
        <div className="mb-8">
          {/* Welcome Banner */}
          <div className="relative rounded-2xl overflow-hidden shadow-xl h-64 sm:h-72 lg:h-80 bg-gradient-to-br from-green-500 via-green-600 to-emerald-700">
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
                <p className="text-green-100 text-sm sm:text-base lg:text-lg">
                  Your algorithmic trading dashboard is ready. Choose where you'd like to start.
                </p>
              </div>
              
              {/* Quick Action in Banner */}
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <Button asChild className="bg-white text-green-600 hover:bg-green-50 font-medium">
                  <a href="/dashboard">Start Trading</a>
                </Button>
                <Button asChild variant="outline" className="border-2 border-white bg-white/10 text-white hover:bg-white hover:text-green-600 font-medium">
                  <a href="/strategies">View Strategies</a>
                </Button>
                <div className="flex items-center space-x-3">
                  <Button 
                    onClick={() => setIsAuthorized(!isAuthorized)}
                    className={`flex items-center space-x-2 px-4 py-2 border-2 border-white font-medium transition-all duration-200 ${
                      isAuthorized 
                        ? 'bg-green-600 hover:bg-green-700 text-white' 
                        : 'bg-red-600 hover:bg-red-700 text-white'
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
          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/dashboard" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Trade Section</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Live trading dashboard with charts, positions, and trade execution
                </p>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                  Start Trading
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/strategies" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Strategy Lab</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Create and manage Pine Script strategies for automated trading
                </p>
                <Button variant="outline" className="w-full">
                  Manage Strategies
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/analytics" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Analytics</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Performance analytics, reports, and trading insights
                </p>
                <Button variant="outline" className="w-full">
                  View Analytics
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/trade-history" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <History className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Trade History</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Complete history of all executed trades with detailed records
                </p>
                <Button variant="outline" className="w-full">
                  View History
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/broker-integration" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Key className="h-8 w-8 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Broker Setup</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Connect your Dhan, Groww, or other broker accounts for live trading
                </p>
                <Button variant="outline" className="w-full">
                  Setup Brokers
                </Button>
              </CardContent>
            </a>
          </Card>
        </div>

        {/* Market News Section */}
        <div className="mt-12">
          <div className="flex items-center mb-6">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
              <Newspaper className="h-5 w-5 text-orange-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Market News & Updates</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Indian Markets */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-lg">
                  <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center mr-2">
                    <BarChart3 className="h-4 w-4 text-blue-600" />
                  </div>
                  Indian Markets
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border">
                    <div>
                      <p className="font-semibold text-slate-900">NIFTY 50</p>
                      <p className="text-sm text-slate-600">NSE Index</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">24,565.35</p>
                      <div className="flex items-center">
                        <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                        <span className="text-sm text-red-600 font-medium">-0.82% (-203pts)</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border">
                    <div>
                      <p className="font-semibold text-slate-900">SENSEX</p>
                      <p className="text-sm text-slate-600">BSE Index</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">80,600</p>
                      <div className="flex items-center">
                        <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                        <span className="text-sm text-red-600 font-medium">-0.72%</span>
                      </div>
                    </div>
                  </div>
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
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-lg">
                  <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center mr-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </div>
                  Global Assets
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border">
                    <div>
                      <p className="font-semibold text-slate-900">Bitcoin</p>
                      <p className="text-sm text-slate-600">BTC/USD</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">$98,000+</p>
                      <div className="flex items-center">
                        <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                        <span className="text-sm text-green-600 font-medium">Near $100K</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border">
                    <div>
                      <p className="font-semibold text-slate-900">Gold</p>
                      <p className="text-sm text-slate-600">XAU/USD</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">Above 50MA</p>
                      <div className="flex items-center">
                        <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                        <span className="text-sm text-green-600 font-medium">Bullish Setup</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border">
                    <div>
                      <p className="font-semibold text-slate-900">Crude Oil</p>
                      <p className="text-sm text-slate-600">WTI/Bbl</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">$67.28</p>
                      <div className="flex items-center">
                        <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
                        <span className="text-sm text-red-600 font-medium">-3.00%</span>
                      </div>
                    </div>
                  </div>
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
            <Card className="border-slate-200 shadow-sm bg-gradient-to-br from-red-50 to-red-100">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <TrendingDown className="h-5 w-5 text-red-600 mr-2" />
                  <h3 className="font-semibold text-red-900">Market Pressure</h3>
                </div>
                <p className="text-sm text-red-800">
                  US tariff concerns affecting Indian exporters. Pharma, textiles, electronics under pressure.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200 shadow-sm bg-gradient-to-br from-green-50 to-green-100">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <Bitcoin className="h-5 w-5 text-green-600 mr-2" />
                  <h3 className="font-semibold text-green-900">Crypto Rally</h3>
                </div>
                <p className="text-sm text-green-800">
                  Bitcoin maintaining strong uptrend with bullish RSI and MACD signals. $100K target in sight.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <DollarSign className="h-5 w-5 text-blue-600 mr-2" />
                  <h3 className="font-semibold text-blue-900">FII vs DII</h3>
                </div>
                <p className="text-sm text-blue-800">
                  Foreign investors sold ₹56B while domestic investors provided support with ₹63.7B inflows.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Features Overview */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Platform Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <Zap className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Automated Execution</h3>
                </div>
                <p className="text-slate-600">
                  Connect Pine Script strategies with real brokers for automated trade execution with webhooks.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <Shield className="h-5 w-5 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Secure Trading</h3>
                </div>
                <p className="text-slate-600">
                  Bank-grade security with encrypted API connections to trusted brokers like Dhan.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Real-time Analytics</h3>
                </div>
                <p className="text-slate-600">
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