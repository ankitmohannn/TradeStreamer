import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { User, Trade } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, Menu, Search, Filter, Download, Calendar, ArrowUpDown } from "lucide-react";
import { useState } from "react";

export default function TradeHistory() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const typedUser = user as User | undefined;
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");

  // Fetch all trades
  const { data: allTrades = [], isLoading: tradesLoading } = useQuery<Trade[]>({
    queryKey: ["/api/trades"],
  });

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

  if (isLoading || tradesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading trade history...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  // Filter and sort trades
  const filteredTrades = allTrades
    .filter(trade => {
      const matchesSearch = trade.symbol.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || trade.status === statusFilter;
      const matchesSource = sourceFilter === "all" || trade.source === sourceFilter;
      return matchesSearch && matchesStatus && matchesSource;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || '').getTime();
      const dateB = new Date(b.createdAt || '').getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

  const calculatePnL = (trade: Trade) => {
    if (trade.status !== 'CLOSED' || !trade.exitPrice) return null;
    const entry = parseFloat(trade.entryPrice);
    const exit = parseFloat(trade.exitPrice);
    const quantity = trade.quantity;
    
    if (trade.side === 'BUY') {
      return (exit - entry) * quantity;
    } else {
      return (entry - exit) * quantity;
    }
  };

  const totalPnL = filteredTrades.reduce((sum, trade) => {
    const pnl = calculatePnL(trade);
    return sum + (pnl || 0);
  }, 0);

  const winningTrades = filteredTrades.filter(trade => {
    const pnl = calculatePnL(trade);
    return pnl && pnl > 0;
  }).length;

  const totalClosedTrades = filteredTrades.filter(trade => trade.status === 'CLOSED').length;
  const winRate = totalClosedTrades > 0 ? (winningTrades / totalClosedTrades) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <a href="/" className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <h1 className="ml-2 text-xl font-bold text-slate-900">Trade2Options</h1>
            </a>
            <div className="hidden md:flex items-center space-x-6">
              <nav className="flex space-x-6">
                <a href="/" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Home</a>
                <a href="/dashboard" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Trade Section</a>
                <a href="/strategies" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Strategies</a>
                <a href="/analytics" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Analytics</a>
                <a href="/trade-history" className="text-slate-900 font-medium border-b-2 border-green-500 pb-2">Trade History</a>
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
                onClick={handleLogout}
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

      {/* Main Content */}
      <main className="container mx-auto px-6 py-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Trade History</h1>
          <p className="text-slate-600">Complete record of all your executed trades</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Trades</p>
                  <p className="text-2xl font-bold text-slate-900">{filteredTrades.length}</p>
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
                    {totalPnL >= 0 ? '+' : ''}₹{totalPnL.toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Win Rate</p>
                  <p className="text-2xl font-bold text-slate-900">{winRate.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Winning Trades</p>
                  <p className="text-2xl font-bold text-green-600">{winningTrades}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="border-slate-200 shadow-sm mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <Input
                    placeholder="Search by symbol..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="EXECUTED">Executed</SelectItem>
                    <SelectItem value="CLOSED">Closed</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources</SelectItem>
                    <SelectItem value="MANUAL">Manual</SelectItem>
                    <SelectItem value="WEBHOOK">Webhook</SelectItem>
                    <SelectItem value="STRATEGY">Strategy</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                >
                  <ArrowUpDown className="h-4 w-4 mr-2" />
                  {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trades Table */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-4 font-medium text-slate-600">Date & Time</th>
                    <th className="text-left p-4 font-medium text-slate-600">Symbol</th>
                    <th className="text-left p-4 font-medium text-slate-600">Side</th>
                    <th className="text-left p-4 font-medium text-slate-600">Quantity</th>
                    <th className="text-left p-4 font-medium text-slate-600">Entry Price</th>
                    <th className="text-left p-4 font-medium text-slate-600">Exit Price</th>
                    <th className="text-left p-4 font-medium text-slate-600">P&L</th>
                    <th className="text-left p-4 font-medium text-slate-600">Status</th>
                    <th className="text-left p-4 font-medium text-slate-600">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTrades.length > 0 ? (
                    filteredTrades.map((trade) => {
                      const pnl = calculatePnL(trade);
                      return (
                        <tr key={trade.id} className="border-t border-slate-100 hover:bg-slate-50">
                          <td className="p-4 text-sm">
                            {trade.createdAt ? new Date(trade.createdAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : '-'}
                          </td>
                          <td className="p-4 font-medium text-sm">{trade.symbol}</td>
                          <td className="p-4">
                            <Badge variant={trade.side === 'BUY' ? 'default' : 'destructive'} className={trade.side === 'BUY' ? 'bg-green-600' : 'bg-red-600'}>
                              {trade.side}
                            </Badge>
                          </td>
                          <td className="p-4 text-sm">{trade.quantity}</td>
                          <td className="p-4 text-sm">₹{parseFloat(trade.entryPrice).toFixed(2)}</td>
                          <td className="p-4 text-sm">
                            {trade.exitPrice ? `₹${parseFloat(trade.exitPrice).toFixed(2)}` : '-'}
                          </td>
                          <td className="p-4 text-sm">
                            {pnl !== null ? (
                              <span className={pnl >= 0 ? 'text-green-600' : 'text-red-600'}>
                                {pnl >= 0 ? '+' : ''}₹{pnl.toFixed(2)}
                              </span>
                            ) : '-'}
                          </td>
                          <td className="p-4">
                            <Badge 
                              variant={trade.status === 'CLOSED' ? 'default' : trade.status === 'EXECUTED' ? 'secondary' : 'destructive'}
                              className={
                                trade.status === 'CLOSED' ? 'bg-blue-600' : 
                                trade.status === 'EXECUTED' ? 'bg-green-600' : 'bg-red-600'
                              }
                            >
                              {trade.status}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge 
                              variant="outline"
                              className={
                                trade.source === 'MANUAL' ? 'border-blue-500 text-blue-700' :
                                trade.source === 'WEBHOOK' ? 'border-green-500 text-green-700' :
                                'border-purple-500 text-purple-700'
                              }
                            >
                              {trade.source}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-slate-500">
                        No trades found matching your criteria
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}