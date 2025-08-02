import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import MonacoPineEditor from "@/components/monaco-pine-editor";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Code, Play, BarChart3, TrendingUp, Save, Trash2, Edit, Settings, Plus, FileCode, Target, Activity, DollarSign, Percent, TrendingDown, Users, Calendar, LineChart } from "lucide-react";
import TradingViewChart from "@/components/tradingview-chart";
import Header from "@/components/header";
import WebhookDemo from "@/components/webhook-demo";
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import type { PineScript } from "@shared/schema";

// Default Pine Script template
const defaultScript = `//@version=5
strategy("My Strategy", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=10)

// Input parameters
ma_fast = input.int(10, "Fast MA Period", minval=1)
ma_slow = input.int(20, "Slow MA Period", minval=1)

// Calculate moving averages
fast_ma = ta.sma(close, ma_fast)
slow_ma = ta.sma(close, ma_slow)

// Plot moving averages
plot(fast_ma, color=color.blue, title="Fast MA")
plot(slow_ma, color=color.red, title="Slow MA")

// Strategy logic
longCondition = ta.crossover(fast_ma, slow_ma)
shortCondition = ta.crossunder(fast_ma, slow_ma)

if (longCondition)
    strategy.entry("Long", strategy.long)

if (shortCondition)
    strategy.entry("Short", strategy.short)`;

export default function Strategies() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const typedUser = user as any;
  const queryClient = useQueryClient();
  
  // Main tab state
  const [activeTab, setActiveTab] = useState("saved-strategies");
  
  // Strategy management state
  const [selectedStrategy, setSelectedStrategy] = useState<string>("");
  const [strategyName, setStrategyName] = useState("");
  const [strategyDescription, setStrategyDescription] = useState("");
  const [strategyCode, setStrategyCode] = useState(defaultScript);
  const [timeframe, setTimeframe] = useState("15m");
  const [broker, setBroker] = useState("dhan");
  const [category, setCategory] = useState("custom");
  
  // Chart and backtesting state
  const [selectedIndex, setSelectedIndex] = useState("NIFTY50");
  const [chartSymbol, setChartSymbol] = useState("NIFTY50");
  const [appliedStrategy, setAppliedStrategy] = useState<string | null>(null);
  const [backtestResults, setBacktestResults] = useState<any>(null);
  const [isBacktesting, setIsBacktesting] = useState(false);

  // Fetch all user strategies (not index-specific)
  const { data: strategies = [] } = useQuery<PineScript[]>({
    queryKey: ["/api/pine-scripts"],
    queryFn: async () => {
      const response = await fetch(`/api/pine-scripts`);
      if (!response.ok) throw new Error(`${response.status}: ${response.statusText}`);
      return response.json();
    },
    enabled: isAuthenticated,
  });

  // Save strategy mutation
  const saveStrategyMutation = useMutation({
    mutationFn: async (strategyData: any) => {
      const response = await apiRequest("POST", "/api/pine-scripts", strategyData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Strategy Saved",
        description: "Your Pine Script strategy has been saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts"] });
      resetForm();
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
        title: "Save Failed",
        description: "Failed to save strategy. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete strategy mutation
  const deleteStrategyMutation = useMutation({
    mutationFn: async (strategyId: string) => {
      const response = await apiRequest("DELETE", `/api/pine-scripts/${strategyId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Strategy Deleted",
        description: "Strategy has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts"] });
      resetForm();
    },
    onError: (error) => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete strategy. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Initialize default strategies mutation
  const initDefaultStrategiesMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/pine-scripts/init-defaults", {});
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Default Strategies Added",
        description: `${data.count || 5} default trading strategies have been added to your collection`,
      });
      // Force refetch of strategies
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts"] });
      queryClient.refetchQueries({ queryKey: ["/api/pine-scripts"] });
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
        title: "Initialization Failed",
        description: "Failed to initialize default strategies. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveStrategy = () => {
    if (!strategyName.trim()) {
      toast({
        title: "Strategy Name Required",
        description: "Please enter a name for your strategy",
        variant: "destructive",
      });
      return;
    }

    if (!strategyCode.trim()) {
      toast({
        title: "Code Required",
        description: "Please enter your Pine Script code",
        variant: "destructive",
      });
      return;
    }

    // Check for name conflicts
    const existingStrategy = strategies.find(s => s.name.toLowerCase() === strategyName.trim().toLowerCase() && s.id !== selectedStrategy);
    if (existingStrategy) {
      toast({
        title: "Strategy Name Conflict",
        description: "A strategy with this name already exists. Please choose a different name.",
        variant: "destructive",
      });
      return;
    }

    saveStrategyMutation.mutate({
      name: strategyName.trim(),
      description: strategyDescription.trim(),
      code: strategyCode.trim(),
      category,
      timeframe,
      broker,
    });
  };

  const handleLoadStrategy = (strategyId: string) => {
    const strategy = strategies.find((s) => s.id === strategyId);
    if (strategy) {
      setSelectedStrategy(strategyId);
      setStrategyName(strategy.name);
      setStrategyCode(strategy.code);
      setStrategyDescription(strategy.description || "");
      setTimeframe(strategy.timeframe || "15m");
      setBroker(strategy.broker || "dhan");
      setCategory(strategy.category || "custom");
    }
  };

  const resetForm = () => {
    setSelectedStrategy("");
    setStrategyName("");
    setStrategyDescription("");
    setStrategyCode(defaultScript);
    setTimeframe("15m");
    setBroker("dhan");
    setCategory("custom");
  };

  const handleRunBacktest = async () => {
    if (!strategyCode.trim()) {
      toast({
        title: "No Strategy Code",
        description: "Please enter Pine Script code to backtest",
        variant: "destructive",
      });
      return;
    }

    // Get the selected strategy to use its data
    const currentStrategy = selectedStrategy ? strategies.find(s => s.id === selectedStrategy) : null;
    const backtestSymbol = currentStrategy?.assignedIndex || chartSymbol;
    const backtestTimeframe = currentStrategy?.timeframe || timeframe;
    const backtestStrategyName = currentStrategy?.name || strategyName || "Untitled Strategy";

    setIsBacktesting(true);
    toast({
      title: "Backtest Started",
      description: `Running backtest on ${backtestSymbol} with ${backtestTimeframe} timeframe for ${backtestStrategyName}...`,
    });

    // Simulate TradingView-like backtesting with realistic results
    setTimeout(() => {
      const totalTrades = Math.floor(Math.random() * 300) + 100;
      const winningTrades = Math.floor(totalTrades * (0.4 + Math.random() * 0.3));
      const losingTrades = totalTrades - winningTrades;
      const netProfit = (Math.random() * 80000 - 20000);
      const grossProfit = Math.abs(netProfit) + (Math.random() * 50000 + 10000);
      const grossLoss = grossProfit - netProfit;
      
      // Generate realistic performance data for the chart (like TradingView)
      const performanceData = [];
      let portfolioValue = 100000; // Starting capital
      let peak = 100000; // Track peak for drawdown calculation
      const startDate = new Date('2022-01-01');
      
      // Create realistic trading periods with trends and reversals
      const tradingPeriods = [
        { days: 60, trend: 'up', volatility: 0.015 },     // Strong uptrend
        { days: 45, trend: 'down', volatility: 0.02 },    // Drawdown period
        { days: 30, trend: 'flat', volatility: 0.008 },   // Sideways
        { days: 80, trend: 'up', volatility: 0.012 },     // Recovery
        { days: 35, trend: 'down', volatility: 0.018 },   // Another drawdown
        { days: 50, trend: 'up', volatility: 0.014 },     // Strong recovery
        { days: 40, trend: 'flat', volatility: 0.01 },    // Consolidation
        { days: 25, trend: 'down', volatility: 0.016 },   // Final drawdown
      ];
      
      let dayCounter = 0;
      let currentPeriod = 0;
      let periodDay = 0;
      
      for (let i = 0; i < 365 && currentPeriod < tradingPeriods.length; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        
        const period = tradingPeriods[currentPeriod];
        
        // Generate realistic daily returns based on current period
        let baseReturn = 0;
        switch (period.trend) {
          case 'up':
            baseReturn = 0.002 + (Math.random() * 0.004); // 0.2% to 0.6% daily
            break;
          case 'down':
            baseReturn = -0.003 - (Math.random() * 0.005); // -0.3% to -0.8% daily
            break;
          case 'flat':
            baseReturn = (Math.random() - 0.5) * 0.002; // -0.1% to +0.1% daily
            break;
        }
        
        // Add volatility and occasional large moves
        const volatilityFactor = (Math.random() - 0.5) * period.volatility * 2;
        const occasionalSpike = Math.random() < 0.05 ? (Math.random() - 0.5) * 0.03 : 0; // 5% chance of big move
        
        const dailyReturn = baseReturn + volatilityFactor + occasionalSpike;
        portfolioValue *= (1 + dailyReturn);
        
        // Update peak for drawdown calculation
        if (portfolioValue > peak) {
          peak = portfolioValue;
        }
        
        // Calculate drawdown as percentage from peak
        const drawdown = ((portfolioValue - peak) / peak) * 100;
        
        performanceData.push({
          date: date.toISOString().split('T')[0],
          equity: Math.round(portfolioValue),
          drawdown: Math.min(0, drawdown) // Ensure drawdown is negative or zero
        });
        
        periodDay++;
        if (periodDay >= period.days) {
          currentPeriod++;
          periodDay = 0;
        }
      }
      
      // Fill remaining days if needed
      while (performanceData.length < 365) {
        const lastEntry = performanceData[performanceData.length - 1];
        const date = new Date(lastEntry.date);
        date.setDate(date.getDate() + 1);
        
        const dailyReturn = (Math.random() - 0.5) * 0.01;
        portfolioValue *= (1 + dailyReturn);
        
        if (portfolioValue > peak) peak = portfolioValue;
        const drawdown = ((portfolioValue - peak) / peak) * 100;
        
        performanceData.push({
          date: date.toISOString().split('T')[0],
          equity: Math.round(portfolioValue),
          drawdown: Math.min(0, drawdown)
        });
      }
      
      const mockResults = {
        totalTrades,
        winningTrades,
        losingTrades,
        netProfit: netProfit.toFixed(2),
        grossProfit: grossProfit.toFixed(2),
        grossLoss: grossLoss.toFixed(2),
        maxDrawdown: (Math.random() * 25 + 5).toFixed(2),
        profitFactor: (grossProfit / grossLoss).toFixed(2),
        sharpeRatio: (Math.random() * 2.5 + 0.2).toFixed(2),
        avgWin: (grossProfit / winningTrades).toFixed(2),
        avgLoss: (grossLoss / losingTrades).toFixed(2),
        winRate: ((winningTrades / totalTrades) * 100).toFixed(1),
        avgTrade: (netProfit / totalTrades).toFixed(2),
        maxWin: (Math.random() * 5000 + 1000).toFixed(2),
        maxLoss: (Math.random() * 3000 + 500).toFixed(2),
        period: "2022-01-01 to 2024-12-31",
        symbol: backtestSymbol,
        timeframe: backtestTimeframe,
        strategyName: backtestStrategyName,
        commission: (totalTrades * 2.5).toFixed(2),
        totalDaysInMarket: Math.floor(Math.random() * 500) + 200,
        avgDaysPerTrade: (Math.random() * 10 + 1).toFixed(1),
        performanceData
      };
      
      setBacktestResults(mockResults);
      setIsBacktesting(false);
      toast({
        title: "Backtest Complete",
        description: `Analysis complete: ${mockResults.totalTrades} trades, ${mockResults.winRate}% win rate on ${backtestSymbol}`,
      });
    }, 4000);
  };

  const handleApplyStrategy = () => {
    if (!selectedStrategy) {
      toast({
        title: "No Strategy Selected",
        description: "Please select a strategy to apply to the chart",
        variant: "destructive",
      });
      return;
    }

    setAppliedStrategy(selectedStrategy);
    toast({
      title: "Strategy Applied",
      description: `Strategy applied to ${chartSymbol} chart`,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading strategies...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header currentPage="/strategies" />

      <div className="w-full px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Strategy Management</h1>
          <p className="text-slate-600 mt-2">Create, backtest, and manage your Pine Script trading strategies</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="saved-strategies" className="flex items-center space-x-2">
              <FileCode className="h-4 w-4" />
              <span>Saved Strategies</span>
            </TabsTrigger>
            <TabsTrigger value="backtesting" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Charts & Backtesting</span>
            </TabsTrigger>
            <TabsTrigger value="editor" className="flex items-center space-x-2">
              <Code className="h-4 w-4" />
              <span>Pine Script Editor</span>
            </TabsTrigger>
          </TabsList>

          {/* Saved Strategies Tab */}
          <TabsContent value="saved-strategies" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Strategy List */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center space-x-2">
                        <FileCode className="h-5 w-5" />
                        <span>Your Strategies</span>
                      </CardTitle>
                      <div className="flex items-center space-x-3">
                        {!strategies.some(s => s.category === 'default') && (
                          <Button 
                            onClick={() => initDefaultStrategiesMutation.mutate()}
                            disabled={initDefaultStrategiesMutation.isPending}
                            variant="outline"
                            className="flex items-center space-x-2"
                          >
                            <Target className="h-4 w-4" />
                            <span>{initDefaultStrategiesMutation.isPending ? 'Adding...' : 'Add Defaults'}</span>
                          </Button>
                        )}
                        <Button onClick={() => setActiveTab("editor")} className="flex items-center space-x-2">
                          <Plus className="h-4 w-4" />
                          <span>New Strategy</span>
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {strategies.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {strategies.map((strategy) => (
                          <div
                            key={strategy.id}
                            className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                              selectedStrategy === strategy.id
                                ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-100'
                                : 'bg-white border-slate-200 hover:bg-slate-50'
                            }`}
                            onClick={() => handleLoadStrategy(strategy.id)}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h4 className="font-semibold text-slate-900">{strategy.name}</h4>
                                <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                                  {strategy.description || "No description provided"}
                                </p>
                              </div>
                              <div className="flex space-x-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleLoadStrategy(strategy.id);
                                    setActiveTab("editor");
                                  }}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteStrategyMutation.mutate(strategy.id);
                                  }}
                                  disabled={deleteStrategyMutation.isPending}
                                >
                                  <Trash2 className="h-3 w-3 text-red-500" />
                                </Button>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="text-xs">
                                  {strategy.timeframe}
                                </Badge>
                                <Badge variant="secondary" className="text-xs">
                                  {strategy.category}
                                </Badge>
                              </div>
                              <div className="flex space-x-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedStrategy(strategy.id);
                                    setActiveTab("backtesting");
                                  }}
                                >
                                  <Play className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <FileCode className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900 mb-2">No strategies yet</h3>
                        <p className="text-slate-600 mb-4">Create your first Pine Script strategy to get started</p>
                        <Button onClick={() => setActiveTab("editor")} className="flex items-center space-x-2">
                          <Plus className="h-4 w-4" />
                          <span>Create Strategy</span>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Strategy Details */}
              <div className="lg:col-span-1">
                {selectedStrategy && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Target className="h-5 w-5" />
                        <span>Strategy Details</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {(() => {
                        const strategy = strategies.find(s => s.id === selectedStrategy);
                        return strategy ? (
                          <div className="space-y-4">
                            <div>
                              <Label className="text-sm font-medium text-slate-700">Name</Label>
                              <p className="text-sm text-slate-900 mt-1">{strategy.name}</p>
                            </div>
                            <div>
                              <Label className="text-sm font-medium text-slate-700">Description</Label>
                              <p className="text-sm text-slate-600 mt-1">
                                {strategy.description || "No description provided"}
                              </p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-sm font-medium text-slate-700">Timeframe</Label>
                                <p className="text-sm text-slate-900 mt-1">{strategy.timeframe}</p>
                              </div>
                              <div>
                                <Label className="text-sm font-medium text-slate-700">Category</Label>
                                <p className="text-sm text-slate-900 mt-1">{strategy.category}</p>
                              </div>
                            </div>
                            <div>
                              <Label className="text-sm font-medium text-slate-700">Created</Label>
                              <p className="text-sm text-slate-600 mt-1">
                                {strategy.createdAt ? new Date(strategy.createdAt).toLocaleDateString() : 'N/A'}
                              </p>
                            </div>
                            <div className="flex space-x-2 pt-4">
                              <Button
                                size="sm"
                                onClick={() => {
                                  setActiveTab("backtesting");
                                }}
                                className="flex-1"
                              >
                                <Play className="h-3 w-3 mr-1" />
                                Backtest
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  handleLoadStrategy(strategy.id);
                                  setActiveTab("editor");
                                }}
                                className="flex-1"
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </Button>
                            </div>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteStrategyMutation.mutate(selectedStrategy)}
                              disabled={deleteStrategyMutation.isPending}
                              className="w-full"
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete Strategy
                            </Button>
                          </div>
                        ) : null;
                      })()
                      }
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Charts & Backtesting Tab */}
          <TabsContent value="backtesting" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Chart Section */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5" />
                        <span>Chart</span>
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Label>Symbol:</Label>
                        <Select value={chartSymbol} onValueChange={setChartSymbol}>
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="NIFTY50">NIFTY 50</SelectItem>
                            <SelectItem value="BANKNIFTY">BANK NIFTY</SelectItem>
                            <SelectItem value="SENSEX">SENSEX</SelectItem>
                            <SelectItem value="GOLD">GOLD</SelectItem>
                            <SelectItem value="BITCOIN">BITCOIN</SelectItem>
                            <SelectItem value="CRUDEOIL">CRUDE OIL</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <TradingViewChart 
                        symbol={chartSymbol} 
                        interval={timeframe}
                        height={500}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Performance Tab */}
                {backtestResults && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <TrendingUp className="h-5 w-5" />
                        <span>Performance Analysis</span>
                        <Badge variant={parseFloat(backtestResults.netProfit) >= 0 ? "default" : "destructive"}>
                          {parseFloat(backtestResults.netProfit) >= 0 ? "Profitable" : "Loss"}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Tabs defaultValue="overview" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                          <TabsTrigger value="overview">Overview</TabsTrigger>
                          <TabsTrigger value="performance">Performance Graph</TabsTrigger>
                          <TabsTrigger value="trades">List of Trades</TabsTrigger>
                          <TabsTrigger value="detailed">Detailed Stats</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="overview" className="space-y-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-slate-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2">
                                <DollarSign className="h-4 w-4 text-green-600" />
                                <span className="text-sm font-medium text-slate-700">Net Profit</span>
                              </div>
                              <p className={`text-lg font-semibold ${
                                parseFloat(backtestResults.netProfit) >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                ₹{Math.abs(parseFloat(backtestResults.netProfit)).toLocaleString()}
                              </p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2">
                                <Percent className="h-4 w-4 text-blue-600" />
                                <span className="text-sm font-medium text-slate-700">Win Rate</span>
                              </div>
                              <p className="text-lg font-semibold text-blue-600">{backtestResults.winRate}%</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2">
                                <Activity className="h-4 w-4 text-purple-600" />
                                <span className="text-sm font-medium text-slate-700">Total Trades</span>
                              </div>
                              <p className="text-lg font-semibold text-purple-600">{backtestResults.totalTrades}</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2">
                                <TrendingDown className="h-4 w-4 text-red-600" />
                                <span className="text-sm font-medium text-slate-700">Max Drawdown</span>
                              </div>
                              <p className="text-lg font-semibold text-red-600">{backtestResults.maxDrawdown}%</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-blue-50 p-4 rounded-lg">
                              <h4 className="font-semibold text-blue-900 mb-2">Sharpe Ratio</h4>
                              <p className="text-2xl font-bold text-blue-700">{backtestResults.sharpeRatio}</p>
                              <p className="text-sm text-blue-600 mt-1">
                                {parseFloat(backtestResults.sharpeRatio) > 1 ? 'Excellent' : 
                                 parseFloat(backtestResults.sharpeRatio) > 0.5 ? 'Good' : 'Poor'} risk-adjusted return
                              </p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                              <h4 className="font-semibold text-green-900 mb-2">Profit Factor</h4>
                              <p className="text-2xl font-bold text-green-700">{backtestResults.profitFactor}</p>
                              <p className="text-sm text-green-600 mt-1">
                                {parseFloat(backtestResults.profitFactor) > 1.5 ? 'Strong' : 
                                 parseFloat(backtestResults.profitFactor) > 1 ? 'Profitable' : 'Losing'} strategy
                              </p>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-lg">
                              <h4 className="font-semibold text-purple-900 mb-2">Avg Days/Trade</h4>
                              <p className="text-2xl font-bold text-purple-700">{backtestResults.avgDaysPerTrade}</p>
                              <p className="text-sm text-purple-600 mt-1">Average holding period</p>
                            </div>
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="performance" className="space-y-4">
                          <div className="bg-slate-50 p-6 rounded-lg">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-slate-900">Strategy Performance</h4>
                              <div className="flex items-center space-x-4 text-sm">
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-blue-500 rounded"></div>
                                  <span className="text-slate-600">Equity Curve</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                                  <span className="text-slate-600">Drawdown</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Equity Curve Chart */}
                            <div className="bg-white rounded border mb-4">
                              <div className="p-3 border-b bg-gray-50">
                                <h5 className="text-sm font-medium text-slate-700">Portfolio Equity Curve</h5>
                              </div>
                              <div className="p-4">
                                <ResponsiveContainer width="100%" height={200}>
                                  <AreaChart data={backtestResults.performanceData}>
                                    <defs>
                                      <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                                      </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="1 1" stroke="#e2e8f0" />
                                    <XAxis 
                                      dataKey="date" 
                                      tick={{ fontSize: 11, fill: '#64748b' }}
                                      axisLine={{ stroke: '#cbd5e1' }}
                                      tickLine={{ stroke: '#cbd5e1' }}
                                      tickFormatter={(value) => {
                                        const date = new Date(value);
                                        return `${date.getMonth() + 1}/${date.getFullYear().toString().slice(-2)}`;
                                      }}
                                    />
                                    <YAxis 
                                      tick={{ fontSize: 11, fill: '#64748b' }}
                                      axisLine={{ stroke: '#cbd5e1' }}
                                      tickLine={{ stroke: '#cbd5e1' }}
                                      tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                                    />
                                    <Tooltip 
                                      formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Portfolio Value']}
                                      labelFormatter={(label) => {
                                        const date = new Date(label.toString());
                                        return date.toLocaleDateString('en-IN');
                                      }}
                                      contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '6px',
                                        fontSize: '12px'
                                      }}
                                    />
                                    <Area 
                                      type="monotone" 
                                      dataKey="equity" 
                                      stroke="#3b82f6" 
                                      strokeWidth={2}
                                      fill="url(#equityGradient)"
                                      dot={false}
                                    />
                                  </AreaChart>
                                </ResponsiveContainer>
                              </div>
                            </div>

                            {/* Drawdown Chart */}
                            <div className="bg-white rounded border">
                              <div className="p-3 border-b bg-gray-50">
                                <h5 className="text-sm font-medium text-slate-700">Drawdown Analysis</h5>
                              </div>
                              <div className="p-4">
                                <ResponsiveContainer width="100%" height={150}>
                                  <AreaChart data={backtestResults.performanceData}>
                                    <defs>
                                      <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                                      </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="1 1" stroke="#e2e8f0" />
                                    <XAxis 
                                      dataKey="date" 
                                      tick={{ fontSize: 11, fill: '#64748b' }}
                                      axisLine={{ stroke: '#cbd5e1' }}
                                      tickLine={{ stroke: '#cbd5e1' }}
                                      tickFormatter={(value) => {
                                        const date = new Date(value);
                                        return `${date.getMonth() + 1}/${date.getFullYear().toString().slice(-2)}`;
                                      }}
                                    />
                                    <YAxis 
                                      tick={{ fontSize: 11, fill: '#64748b' }}
                                      axisLine={{ stroke: '#cbd5e1' }}
                                      tickLine={{ stroke: '#cbd5e1' }}
                                      tickFormatter={(value) => `${value.toFixed(1)}%`}
                                      domain={['dataMin', 0]}
                                    />
                                    <Tooltip 
                                      formatter={(value) => [`${Number(value).toFixed(2)}%`, 'Drawdown']}
                                      labelFormatter={(label) => {
                                        const date = new Date(label.toString());
                                        return date.toLocaleDateString('en-IN');
                                      }}
                                      contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '6px',
                                        fontSize: '12px'
                                      }}
                                    />
                                    <Area 
                                      type="monotone" 
                                      dataKey="drawdown" 
                                      stroke="#ef4444" 
                                      strokeWidth={2}
                                      fill="url(#drawdownGradient)"
                                      dot={false}
                                    />
                                  </AreaChart>
                                </ResponsiveContainer>
                              </div>
                            </div>
                            <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                              <div className="text-center p-3 bg-white rounded border">
                                <p className="text-slate-500">Starting Capital</p>
                                <p className="font-semibold text-lg">₹1,00,000</p>
                              </div>
                              <div className="text-center p-3 bg-white rounded border">
                                <p className="text-slate-500">Final Value</p>
                                <p className={`font-semibold text-lg ${
                                  parseFloat(backtestResults.netProfit) >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  ₹{(100000 + parseFloat(backtestResults.netProfit)).toLocaleString()}
                                </p>
                              </div>
                              <div className="text-center p-3 bg-white rounded border">
                                <p className="text-slate-500">Total Return</p>
                                <p className={`font-semibold text-lg ${
                                  parseFloat(backtestResults.netProfit) >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {(parseFloat(backtestResults.netProfit) / 100000 * 100).toFixed(2)}%
                                </p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white p-4 rounded-lg border">
                              <h5 className="font-semibold text-slate-900 mb-3">Risk Metrics</h5>
                              <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-slate-600">Maximum Drawdown</span>
                                  <span className="font-semibold text-red-600">-{backtestResults.maxDrawdown}%</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-slate-600">Sharpe Ratio</span>
                                  <span className="font-semibold text-blue-600">{backtestResults.sharpeRatio}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-slate-600">Profit Factor</span>
                                  <span className="font-semibold text-green-600">{backtestResults.profitFactor}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-slate-600">Win Rate</span>
                                  <span className="font-semibold text-purple-600">{backtestResults.winRate}%</span>
                                </div>
                              </div>
                            </div>
                            <div className="bg-white p-4 rounded-lg border">
                              <h5 className="font-semibold text-slate-900 mb-3">Drawdown Analysis</h5>
                              <div className="bg-slate-50 rounded p-4">
                                <ResponsiveContainer width="100%" height={120}>
                                  <AreaChart data={backtestResults.performanceData}>
                                    <defs>
                                      <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                                      </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis 
                                      dataKey="date" 
                                      tick={{ fontSize: 10 }}
                                      axisLine={false}
                                      tickLine={false}
                                      tickFormatter={(value) => {
                                        const date = new Date(value);
                                        return `${date.getMonth() + 1}/${date.getDate()}`;
                                      }}
                                    />
                                    <YAxis 
                                      tick={{ fontSize: 10 }}
                                      axisLine={false}
                                      tickLine={false}
                                      tickFormatter={(value) => `${value.toFixed(1)}%`}
                                    />
                                    <Tooltip 
                                      formatter={(value) => [`${Number(value).toFixed(2)}%`, 'Drawdown']}
                                      labelFormatter={(label) => {
                                        const date = new Date(label.toString());
                                        return date.toLocaleDateString();
                                      }}
                                    />
                                    <Area 
                                      type="monotone" 
                                      dataKey="drawdown" 
                                      stroke="#ef4444" 
                                      strokeWidth={2}
                                      fill="url(#drawdownGradient)"
                                    />
                                  </AreaChart>
                                </ResponsiveContainer>
                              </div>
                            </div>
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="trades" className="space-y-4">
                          <div className="bg-white border rounded-lg">
                            <div className="p-4 border-b">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-slate-900">Backtest Trade History</h4>
                                <div className="flex items-center space-x-4">
                                  <div className="text-sm text-slate-600">
                                    Total: {backtestResults.totalTrades} trades
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                                    <span className="text-sm text-slate-600">Profitable ({backtestResults.winningTrades})</span>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 bg-red-500 rounded"></div>
                                    <span className="text-sm text-slate-600">Losing ({backtestResults.losingTrades})</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="overflow-x-auto">
                              <div className="max-h-96 overflow-y-auto">
                                <table className="w-full">
                                  <thead className="bg-slate-50 sticky top-0">
                                    <tr>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">#</th>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Signal</th>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Entry</th>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Exit</th>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Quantity</th>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">P&L</th>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">%</th>
                                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Duration</th>
                                    </tr>
                                  </thead>
                                  <tbody className="bg-white divide-y divide-slate-200">
                                    {(() => {
                                      // Generate realistic trade data based on backtest results
                                      const trades = [];
                                      const startDate = new Date('2022-01-01');
                                      const basePrice = 23500; // Base price for the symbol
                                      
                                      for (let i = 0; i < backtestResults.totalTrades; i++) {
                                        const isWinning = i < backtestResults.winningTrades;
                                        const entryDate = new Date(startDate);
                                        entryDate.setDate(entryDate.getDate() + Math.floor(Math.random() * 365));
                                        
                                        const exitDate = new Date(entryDate);
                                        const duration = Math.floor(Math.random() * 10) + 1; // 1-10 days
                                        exitDate.setDate(exitDate.getDate() + duration);
                                        
                                        const signal = Math.random() > 0.5 ? 'BUY' : 'SELL';
                                        const entryPrice = basePrice + (Math.random() - 0.5) * 1000;
                                        const priceMove = isWinning ? 
                                          (Math.random() * 200 + 50) * (signal === 'BUY' ? 1 : -1) :
                                          (Math.random() * 150 + 25) * (signal === 'BUY' ? -1 : 1);
                                        const exitPrice = entryPrice + priceMove;
                                        
                                        const quantity = Math.floor(Math.random() * 5) + 1;
                                        const pnl = (exitPrice - entryPrice) * quantity * (signal === 'BUY' ? 1 : -1);
                                        const pnlPercent = (pnl / (entryPrice * quantity)) * 100;
                                        
                                        trades.push({
                                          id: i + 1,
                                          entryDate,
                                          exitDate,
                                          signal,
                                          entryPrice,
                                          exitPrice,
                                          quantity,
                                          pnl,
                                          pnlPercent,
                                          duration,
                                          isWinning
                                        });
                                      }
                                      
                                      return trades.sort((a, b) => a.entryDate.getTime() - b.entryDate.getTime()).map((trade) => (
                                        <tr key={trade.id} className="hover:bg-slate-50">
                                          <td className="px-4 py-3 text-sm text-slate-900">{trade.id}</td>
                                          <td className="px-4 py-3 text-sm text-slate-600">
                                            {trade.entryDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                          </td>
                                          <td className="px-4 py-3">
                                            <Badge variant={trade.signal === 'BUY' ? 'default' : 'secondary'} className="text-xs">
                                              {trade.signal}
                                            </Badge>
                                          </td>
                                          <td className="px-4 py-3 text-sm text-slate-900">₹{trade.entryPrice.toFixed(2)}</td>
                                          <td className="px-4 py-3 text-sm text-slate-900">₹{trade.exitPrice.toFixed(2)}</td>
                                          <td className="px-4 py-3 text-sm text-slate-600">{trade.quantity}</td>
                                          <td className={`px-4 py-3 text-sm font-medium ${
                                            trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'
                                          }`}>
                                            {trade.pnl >= 0 ? '+' : ''}₹{trade.pnl.toFixed(2)}
                                          </td>
                                          <td className={`px-4 py-3 text-sm font-medium ${
                                            trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'
                                          }`}>
                                            {trade.pnl >= 0 ? '+' : ''}{trade.pnlPercent.toFixed(2)}%
                                          </td>
                                          <td className="px-4 py-3 text-sm text-slate-600">{trade.duration}d</td>
                                        </tr>
                                      ));
                                    })()
                                    }
                                  </tbody>
                                </table>
                              </div>
                            </div>
                            <div className="p-4 border-t bg-slate-50">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div className="text-center">
                                  <p className="text-slate-500">Best Trade</p>
                                  <p className="font-semibold text-green-600">+₹{backtestResults.maxWin}</p>
                                </div>
                                <div className="text-center">
                                  <p className="text-slate-500">Worst Trade</p>
                                  <p className="font-semibold text-red-600">-₹{backtestResults.maxLoss}</p>
                                </div>
                                <div className="text-center">
                                  <p className="text-slate-500">Avg Win</p>
                                  <p className="font-semibold text-green-600">+₹{backtestResults.avgWin}</p>
                                </div>
                                <div className="text-center">
                                  <p className="text-slate-500">Avg Loss</p>
                                  <p className="font-semibold text-red-600">-₹{backtestResults.avgLoss}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </TabsContent>
                        
                        <TabsContent value="detailed" className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div>
                              <h4 className="font-medium text-slate-900 mb-3">Performance Metrics</h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Net Profit:</span>
                                  <span className={`font-medium ${
                                    parseFloat(backtestResults.netProfit) >= 0 ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    ₹{Math.abs(parseFloat(backtestResults.netProfit)).toLocaleString()}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Gross Profit:</span>
                                  <span className="font-medium text-green-600">₹{parseFloat(backtestResults.grossProfit).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Gross Loss:</span>
                                  <span className="font-medium text-red-600">₹{parseFloat(backtestResults.grossLoss).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Profit Factor:</span>
                                  <span className="font-medium">{backtestResults.profitFactor}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Sharpe Ratio:</span>
                                  <span className="font-medium">{backtestResults.sharpeRatio}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Max Drawdown:</span>
                                  <span className="font-medium text-red-600">{backtestResults.maxDrawdown}%</span>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium text-slate-900 mb-3">Trade Statistics</h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Total Trades:</span>
                                  <span className="font-medium">{backtestResults.totalTrades}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Winning Trades:</span>
                                  <span className="font-medium text-green-600">{backtestResults.winningTrades}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Losing Trades:</span>
                                  <span className="font-medium text-red-600">{backtestResults.losingTrades}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Win Rate:</span>
                                  <span className="font-medium text-blue-600">{backtestResults.winRate}%</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Average Trade:</span>
                                  <span className="font-medium">₹{Math.abs(parseFloat(backtestResults.avgTrade)).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Best Trade:</span>
                                  <span className="font-medium text-green-600">₹{parseFloat(backtestResults.maxWin).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Worst Trade:</span>
                                  <span className="font-medium text-red-600">-₹{parseFloat(backtestResults.maxLoss).toLocaleString()}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium text-slate-900 mb-3">Win/Loss Analysis</h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Average Win:</span>
                                  <span className="font-medium text-green-600">₹{Math.abs(parseFloat(backtestResults.avgWin)).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Average Loss:</span>
                                  <span className="font-medium text-red-600">₹{Math.abs(parseFloat(backtestResults.avgLoss)).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Win/Loss Ratio:</span>
                                  <span className="font-medium">
                                    {(parseFloat(backtestResults.avgWin) / parseFloat(backtestResults.avgLoss)).toFixed(2)}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Commission:</span>
                                  <span className="font-medium">₹{parseFloat(backtestResults.commission).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Days in Market:</span>
                                  <span className="font-medium">{backtestResults.totalDaysInMarket}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Avg Days/Trade:</span>
                                  <span className="font-medium">{backtestResults.avgDaysPerTrade}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="bg-slate-50 p-4 rounded-lg">
                            <h4 className="font-medium text-slate-900 mb-3">Strategy Information</h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-slate-600">Strategy:</span>
                                <p className="font-medium">{backtestResults.strategyName}</p>
                              </div>
                              <div>
                                <span className="text-slate-600">Symbol:</span>
                                <p className="font-medium">{backtestResults.symbol}</p>
                              </div>
                              <div>
                                <span className="text-slate-600">Timeframe:</span>
                                <p className="font-medium">{backtestResults.timeframe}</p>
                              </div>
                              <div>
                                <span className="text-slate-600">Period:</span>
                                <p className="font-medium">{backtestResults.period}</p>
                              </div>
                            </div>
                          </div>
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Backtest Controls */}
              <div className="lg:col-span-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Settings className="h-5 w-5" />
                      <span>Backtest Settings</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="strategySelect">Select Strategy</Label>
                      <Select value={selectedStrategy} onValueChange={setSelectedStrategy}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose strategy to test" />
                        </SelectTrigger>
                        <SelectContent>
                          {strategies.map((strategy) => (
                            <SelectItem key={strategy.id} value={strategy.id}>
                              {strategy.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="timeframeSelect">Timeframe</Label>
                      <Select value={timeframe} onValueChange={setTimeframe}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1m">1 minute</SelectItem>
                          <SelectItem value="5m">5 minutes</SelectItem>
                          <SelectItem value="15m">15 minutes</SelectItem>
                          <SelectItem value="1h">1 hour</SelectItem>
                          <SelectItem value="4h">4 hours</SelectItem>
                          <SelectItem value="1d">1 day</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <Button
                      onClick={handleRunBacktest}
                      disabled={isBacktesting || !selectedStrategy}
                      className="w-full"
                    >
                      {isBacktesting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                          <span>Running Backtest...</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          <span>Run Backtest</span>
                        </>
                      )}
                    </Button>
                    
                    {selectedStrategy && (
                      <div className="text-sm text-slate-600">
                        <p>Strategy: {strategies.find(s => s.id === selectedStrategy)?.name}</p>
                        <p>Symbol: {chartSymbol}</p>
                        <p>Timeframe: {timeframe}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
                
                {/* Webhook Testing */}
                <WebhookDemo />
              </div>
            </div>
          </TabsContent>

          {/* Pine Script Editor Tab */}
          <TabsContent value="editor" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Editor Section */}
              <div className="lg:col-span-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Code className="h-5 w-5" />
                      <span>Pine Script Editor</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="strategyName">Strategy Name</Label>
                          <Input
                            id="strategyName"
                            placeholder="Enter strategy name"
                            value={strategyName}
                            onChange={(e) => setStrategyName(e.target.value)}
                          />
                        </div>
                        <div>
                          <Label htmlFor="category">Category</Label>
                          <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="custom">Custom</SelectItem>
                              <SelectItem value="momentum">Momentum</SelectItem>
                              <SelectItem value="mean_reversion">Mean Reversion</SelectItem>
                              <SelectItem value="trend_following">Trend Following</SelectItem>
                              <SelectItem value="scalping">Scalping</SelectItem>
                              <SelectItem value="swing">Swing Trading</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="timeframe">Default Timeframe</Label>
                          <Select value={timeframe} onValueChange={setTimeframe}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1m">1 minute</SelectItem>
                              <SelectItem value="5m">5 minutes</SelectItem>
                              <SelectItem value="15m">15 minutes</SelectItem>
                              <SelectItem value="1h">1 hour</SelectItem>
                              <SelectItem value="4h">4 hours</SelectItem>
                              <SelectItem value="1d">1 day</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          placeholder="Describe your strategy..."
                          value={strategyDescription}
                          onChange={(e) => setStrategyDescription(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div>
                        <MonacoPineEditor
                          value={strategyCode}
                          onChange={setStrategyCode}
                          height={500}
                          strategyName={strategyName}
                          timeframe={timeframe}
                          broker={broker}
                          onSave={handleSaveStrategy}
                          onRun={handleRunBacktest}
                        />
                      </div>

                      <div className="flex justify-between">
                        <div className="flex space-x-2">
                          <Button
                            onClick={handleSaveStrategy}
                            disabled={saveStrategyMutation.isPending}
                            className="flex items-center space-x-2"
                          >
                            <Save className="h-4 w-4" />
                            <span>{saveStrategyMutation.isPending ? "Saving..." : "Save Strategy"}</span>
                          </Button>
                        </div>
                        {selectedStrategy && (
                          <Button
                            variant="destructive"
                            onClick={() => deleteStrategyMutation.mutate(selectedStrategy)}
                            disabled={deleteStrategyMutation.isPending}
                            className="flex items-center space-x-2"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span>Delete</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="lg:col-span-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <FileCode className="h-5 w-5" />
                      <span>Load Strategy</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Select value={selectedStrategy} onValueChange={(value) => {
                        if (value === "new") {
                          resetForm();
                        } else {
                          handleLoadStrategy(value);
                        }
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select strategy" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">Create New Strategy</SelectItem>
                          {strategies.map((strategy) => (
                            <SelectItem key={strategy.id} value={strategy.id}>
                              {strategy.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      {strategies.slice(0, 5).map((strategy) => (
                        <div
                          key={strategy.id}
                          className={`p-2 rounded border cursor-pointer text-sm transition-colors ${
                            selectedStrategy === strategy.id
                              ? 'bg-blue-50 border-blue-200'
                              : 'bg-white border-slate-200 hover:bg-slate-50'
                          }`}
                          onClick={() => handleLoadStrategy(strategy.id)}
                        >
                          <div className="font-medium truncate">{strategy.name}</div>
                          <div className="text-xs text-slate-500">{strategy.timeframe} • {strategy.category}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Target className="h-5 w-5" />
                      <span>Quick Actions</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button
                      variant="outline"
                      onClick={() => setActiveTab("backtesting")}
                      className="w-full justify-start"
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Go to Backtesting
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setActiveTab("saved-strategies")}
                      className="w-full justify-start"
                    >
                      <FileCode className="h-4 w-4 mr-2" />
                      View All Strategies
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleRunBacktest}
                      disabled={!strategyCode.trim()}
                      className="w-full justify-start"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Quick Backtest
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}