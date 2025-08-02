import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, BarChart3, DollarSign, Target, Calendar, Activity, ArrowUp, ArrowDown } from "lucide-react";
import Header from "@/components/header";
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
  const { data: tradesResponse = { trades: [], totalCount: 0 } } = useQuery<{ trades: Trade[], totalCount: number }>({
    queryKey: ["/api/trades"],
    enabled: isAuthenticated,
  });

  const trades = tradesResponse.trades;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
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
    <div className="min-h-screen bg-background">
      <Header currentPage="/analytics" />

      <div className="container mx-auto px-6 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-foreground">Trading Analytics</h2>
          <p className="text-muted-foreground">Comprehensive analysis of your trading performance</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="modern-card shadow-modern hover-lift transition-smooth">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Trades</p>
                  <p className="text-2xl font-bold text-foreground">{totalTrades}</p>
                </div>
                <div className="w-12 h-12 gradient-info rounded-full flex items-center justify-center shadow-modern">
                  <Activity className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card shadow-modern hover-lift transition-smooth">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Win Rate</p>
                  <p className="text-2xl font-bold text-foreground">{winRate}%</p>
                </div>
                <div className="w-12 h-12 gradient-success rounded-full flex items-center justify-center shadow-modern">
                  <Target className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card shadow-modern hover-lift transition-smooth">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total P&L</p>
                  <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{totalPnL.toFixed(2)}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-modern ${totalPnL >= 0 ? 'gradient-success' : 'gradient-danger'}`}>
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="modern-card shadow-modern hover-lift transition-smooth">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg P&L per Trade</p>
                  <p className={`text-2xl font-bold ${parseFloat(avgPnL) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{avgPnL}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-modern ${parseFloat(avgPnL) >= 0 ? 'gradient-success' : 'gradient-danger'}`}>
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Trade Source Breakdown */}
          <Card className="modern-card shadow-modern hover-lift transition-smooth">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Trade Source Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span className="font-medium">Manual Trades</span>
                  <span className="text-muted-foreground">{manualTrades}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span className="font-medium">Webhook Trades</span>
                  <span className="text-muted-foreground">{webhookTrades}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span className="font-medium">Strategy Trades</span>
                  <span className="text-muted-foreground">{strategyTrades}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Win/Loss Breakdown */}
          <Card className="modern-card shadow-modern hover-lift transition-smooth">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Win/Loss Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <ArrowUp className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-green-900 dark:text-green-100">Winning Trades</span>
                  </div>
                  <span className="text-green-600 font-bold">{winningTrades}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <ArrowDown className="h-4 w-4 text-red-600" />
                    <span className="font-medium text-red-900 dark:text-red-100">Losing Trades</span>
                  </div>
                  <span className="text-red-600 font-bold">{losingTrades}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span className="font-medium">Break-even Trades</span>
                  <span className="text-muted-foreground">{totalTrades - winningTrades - losingTrades}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Daily P&L and Top Symbols */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Daily P&L */}
          <Card className="modern-card shadow-modern hover-lift transition-smooth">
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
          <Card className="modern-card shadow-modern hover-lift transition-smooth">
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