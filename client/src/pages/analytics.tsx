import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, BarChart3, DollarSign, Target, Calendar, Activity, ArrowUp, ArrowDown } from "lucide-react";
import type { Trade } from "@shared/schema";

export default function Analytics() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const typedUser = user as any;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch user's trades for analytics
  const { data: trades = [] } = useQuery<Trade[]>({
    queryKey: ["/api/trades"],
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Calculate analytics
  const totalTrades = trades.length;
  const winningTrades = trades.filter(trade => typeof trade.pnl === 'number' && trade.pnl > 0).length;
  const losingTrades = trades.filter(trade => typeof trade.pnl === 'number' && trade.pnl < 0).length;
  const winRate = totalTrades > 0 ? ((winningTrades / totalTrades) * 100).toFixed(1) : "0.0";
  
  const totalPnL = trades.reduce((sum, trade) => {
    const pnl = typeof trade.pnl === 'number' ? trade.pnl : 0;
    return sum + pnl;
  }, 0);
  const avgPnL = totalTrades > 0 ? (totalPnL / totalTrades).toFixed(2) : "0.00";
  
  const manualTrades = trades.filter(trade => trade.source === "MANUAL").length;
  const webhookTrades = trades.filter(trade => trade.source === "WEBHOOK").length;
  const strategyTrades = trades.filter(trade => trade.source === "STRATEGY").length;

  // Group trades by date for daily P&L
  const dailyPnL = trades.reduce((acc, trade) => {
    if (!trade.createdAt) return acc;
    const date = new Date(trade.createdAt).toISOString().split('T')[0];
    const pnl = typeof trade.pnl === 'number' ? trade.pnl : 0;
    acc[date] = (acc[date] || 0) + pnl;
    return acc;
  }, {} as Record<string, number>);

  const sortedDailyPnL = Object.entries(dailyPnL)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 7);

  // Group trades by symbol
  const symbolStats = trades.reduce((acc, trade) => {
    const symbol = trade.symbol;
    if (!acc[symbol]) {
      acc[symbol] = { trades: 0, pnl: 0, wins: 0 };
    }
    acc[symbol].trades++;
    const pnl = typeof trade.pnl === 'number' ? trade.pnl : 0;
    acc[symbol].pnl += pnl;
    if (typeof trade.pnl === 'number' && trade.pnl > 0) acc[symbol].wins++;
    return acc;
  }, {} as Record<string, { trades: number; pnl: number; wins: number }>);

  const topSymbols = Object.entries(symbolStats)
    .sort(([, a], [, b]) => b.pnl - a.pnl)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <a href="/" className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-4 w-4 text-white" />
              </div>
              <h1 className="ml-2 text-xl font-bold text-slate-900">Trade2Options</h1>
            </a>
            <div className="hidden md:flex items-center space-x-6">
              <nav className="flex space-x-6">
                <a href="/" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Home</a>
                <a href="/dashboard" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Trade Section</a>
                <a href="/strategies" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Strategies</a>
                <a href="/analytics" className="text-slate-900 font-medium border-b-2 border-green-500 pb-2">Analytics</a>
                <a href="/trade-history" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Trade History</a>
              </nav>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-slate-100 rounded-lg px-3 py-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700">Live</span>
            </div>
            <div className="flex items-center space-x-3">
              {typedUser?.profileImageUrl ? (
                <img 
                  src={typedUser.profileImageUrl} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
                  <span className="text-slate-600 text-sm font-medium">
                    {typedUser?.firstName?.[0] || typedUser?.email?.[0] || 'U'}
                  </span>
                </div>
              )}
              <span className="text-sm font-medium text-slate-700">
                {typedUser?.firstName || typedUser?.email?.split('@')[0] || 'User'}
              </span>
              <button 
                onClick={() => window.location.href = "/api/logout"}
                className="text-slate-600 hover:text-slate-900 transition duration-200 p-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Trading Analytics</h2>
          <p className="text-slate-600">Comprehensive analysis of your trading performance</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Trades</p>
                  <p className="text-2xl font-bold text-slate-900">{totalTrades}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Win Rate</p>
                  <p className="text-2xl font-bold text-slate-900">{winRate}%</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Target className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total P&L</p>
                  <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{totalPnL.toFixed(2)}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${totalPnL >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                  <DollarSign className={`h-6 w-6 ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Avg P&L per Trade</p>
                  <p className={`text-2xl font-bold ${parseFloat(avgPnL) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{avgPnL}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${parseFloat(avgPnL) >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                  <BarChart3 className={`h-6 w-6 ${parseFloat(avgPnL) >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Trade Source Breakdown */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Trade Source Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="font-medium">Manual Trades</span>
                  <span className="text-slate-600">{manualTrades}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="font-medium">Webhook Trades</span>
                  <span className="text-slate-600">{webhookTrades}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="font-medium">Strategy Trades</span>
                  <span className="text-slate-600">{strategyTrades}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Win/Loss Breakdown */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Win/Loss Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <ArrowUp className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-green-900">Winning Trades</span>
                  </div>
                  <span className="text-green-600 font-bold">{winningTrades}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <ArrowDown className="h-4 w-4 text-red-600" />
                    <span className="font-medium text-red-900">Losing Trades</span>
                  </div>
                  <span className="text-red-600 font-bold">{losingTrades}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="font-medium">Break-even Trades</span>
                  <span className="text-slate-600">{totalTrades - winningTrades - losingTrades}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Daily P&L and Top Symbols */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Daily P&L */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Recent Daily P&L</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sortedDailyPnL.length > 0 ? (
                <div className="space-y-3">
                  {sortedDailyPnL.map(([date, pnl]) => (
                    <div key={date} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="font-medium">
                        {new Date(date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </span>
                      <span className={`font-bold ${pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{pnl.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">No trading data available</p>
              )}
            </CardContent>
          </Card>

          {/* Top Performing Symbols */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Top Performing Symbols</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topSymbols.length > 0 ? (
                <div className="space-y-3">
                  {topSymbols.map(([symbol, stats]) => (
                    <div key={symbol} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div>
                        <div className="font-medium">{symbol}</div>
                        <div className="text-sm text-slate-600">
                          {stats.trades} trades • {((stats.wins / stats.trades) * 100).toFixed(0)}% win rate
                        </div>
                      </div>
                      <span className={`font-bold ${stats.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{stats.pnl.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">No trading data available</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}