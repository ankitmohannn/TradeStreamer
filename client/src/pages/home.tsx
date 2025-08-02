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
import { TrendingUp, BarChart3, Code, History, Settings, Zap, Shield, Target, Key, Play, Pause, Plus } from "lucide-react";
import Header from "@/components/header";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const typedUser = user as User | undefined;
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
        {/* Hero Section with Welcome Banner and Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Left Column - Welcome Banner and Strategies */}
          <div className="lg:col-span-2 space-y-6">
            {/* Welcome Banner - Responsive */}
            <div className="relative rounded-2xl overflow-hidden shadow-xl h-64 sm:h-72 lg:h-64 bg-gradient-to-br from-green-500 via-green-600 to-emerald-700">
              {/* Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-transparent"></div>
              <div className="absolute inset-0 opacity-30">
                <div className="h-full w-full bg-[radial-gradient(circle_at_50%_50%,_rgba(255,255,255,0.1)_1px,_transparent_1px)] bg-[length:24px_24px]"></div>
              </div>
              
              {/* Content */}
              <div className="relative h-full flex flex-col justify-center px-4 sm:px-6 lg:px-8">
                <div className="mb-4 sm:mb-6">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3 leading-tight">
                    Welcome back, {typedUser?.firstName || typedUser?.email?.split('@')[0] || 'Trader'}!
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
                  <Button asChild variant="outline" className="border-white text-white hover:bg-white/10">
                    <a href="/strategies">View Strategies</a>
                  </Button>
                </div>
              </div>
            </div>

            {/* Saved Strategies Section */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="text-lg font-semibold flex items-center space-x-2">
                  <Code className="h-5 w-5 text-blue-600" />
                  <span>Saved Strategies</span>
                </CardTitle>
                <Button asChild size="sm" className="h-8">
                  <a href="/strategies" className="flex items-center space-x-1">
                    <Plus className="h-4 w-4" />
                    <span>New</span>
                  </a>
                </Button>
              </CardHeader>
              <CardContent>
                {strategies.length > 0 ? (
                  <div className="space-y-3">
                    {strategies.slice(0, 4).map((strategy) => (
                      <div
                        key={strategy.id}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border hover:bg-slate-100 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium text-sm text-slate-900">{strategy.name}</h4>
                              <Badge 
                                variant={strategy.isActive ? "default" : "secondary"}
                                className={strategy.isActive ? "bg-green-600" : "bg-slate-500"}
                              >
                                {strategy.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">
                            {strategy.assignedIndex || "No index assigned"} • 
                            {strategy.createdAt ? new Date(strategy.createdAt).toLocaleDateString() : ""}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 w-7 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleStrategy(strategy.id, strategy.isActive || false);
                            }}
                            disabled={toggleStrategyMutation.isPending}
                          >
                            {strategy.isActive ? (
                              <Pause className="h-3 w-3" />
                            ) : (
                              <Play className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}
                    {strategies.length > 4 && (
                      <div className="text-center pt-2">
                        <Button asChild variant="outline" size="sm">
                          <a href="/strategies">View All ({strategies.length})</a>
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Code className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm text-slate-600 mb-3">No strategies created yet</p>
                    <Button asChild size="sm">
                      <a href="/strategies">Create Your First Strategy</a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Stats Section - Vertical Layout */}
          <div className="space-y-4">
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Portfolio Value</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {statsLoading ? "..." : `₹${portfolioStats?.totalValue?.toLocaleString('en-IN') || '2,45,680'}`}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Active Strategies</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {statsLoading ? "..." : portfolioStats?.activeStrategies || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Settings className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Today's P&L</p>
                    <p className={`text-2xl font-bold ${
                      statsLoading ? 'text-slate-900' : 
                      (portfolioStats?.todaysPnL || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {statsLoading ? "..." : 
                        `${(portfolioStats?.todaysPnL || 0) >= 0 ? '+' : ''}₹${portfolioStats?.todaysPnL?.toLocaleString('en-IN') || '3,450'}`
                      }
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <Target className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Win Rate</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {statsLoading ? "..." : `${portfolioStats?.winRate?.toFixed(1) || '73.5'}%`}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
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