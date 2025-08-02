import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MonacoPineEditor from "@/components/monaco-pine-editor";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Code, Play, BarChart3, TrendingUp, Save, Trash2, Edit, Settings } from "lucide-react";
import TradingViewChart from "@/components/tradingview-chart";
import WebhookDemo from "@/components/webhook-demo";
import Header from "@/components/header";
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
  
  const [selectedIndex, setSelectedIndex] = useState("NIFTY50");
  const [selectedStrategy, setSelectedStrategy] = useState<string>("");
  const [strategyName, setStrategyName] = useState("");
  const [strategyCode, setStrategyCode] = useState(defaultScript);
  const [timeframe, setTimeframe] = useState("15m");
  const [broker, setBroker] = useState("dhan");
  const [autoExecute, setAutoExecute] = useState(false);

  // Fetch strategies for selected index
  const { data: strategies = [] } = useQuery<PineScript[]>({
    queryKey: ["/api/pine-scripts", selectedIndex],
    queryFn: async () => {
      const response = await fetch(`/api/pine-scripts?index=${selectedIndex}`);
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
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts", selectedIndex] });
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
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts", selectedIndex] });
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
      code: strategyCode.trim(),
      assignedIndex: selectedIndex,
      timeframe,
      broker,
      autoExecute,
      isActive: false,
    });
  };

  const handleLoadStrategy = (strategyId: string) => {
    const strategy = strategies.find((s) => s.id === strategyId);
    if (strategy) {
      setSelectedStrategy(strategyId);
      setStrategyName(strategy.name);
      setStrategyCode(strategy.code);
      setTimeframe(strategy.timeframe || "15m");
      setBroker(strategy.broker || "dhan");
      setAutoExecute(strategy.autoExecute || false);
    }
  };

  const resetForm = () => {
    setSelectedStrategy("");
    setStrategyName("");
    setStrategyCode(defaultScript);
    setTimeframe("15m");
    setBroker("dhan");
    setAutoExecute(false);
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

      <div className="w-full px-2 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Left Panel - Saved Strategies */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Saved Strategies</CardTitle>
                <p className="text-sm text-slate-600">
                  Strategies for {selectedIndex}
                </p>
              </CardHeader>
              <CardContent>
                {strategies.length > 0 ? (
                  <div className="space-y-2">
                    {strategies.map((strategy) => (
                      <div
                        key={strategy.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedStrategy === strategy.id
                            ? 'bg-blue-50 border-blue-200'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                        onClick={() => handleLoadStrategy(strategy.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{strategy.name}</h4>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {strategy.timeframe}
                              </Badge>
                              <Badge 
                                variant={strategy.isActive ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {strategy.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                          </div>
                          <Edit className="h-4 w-4 text-slate-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-slate-500 py-4">
                    <p className="text-sm">No strategies found for {selectedIndex}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Middle Panel - Chart & Editor */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Chart and Testing */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Chart & Backtesting</span>
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <Label>Index:</Label>
                    <Select value={selectedIndex} onValueChange={setSelectedIndex}>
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
                    symbol={selectedIndex} 
                    interval={timeframe}
                    height={500}
                  />
                </div>
                <div className="flex space-x-2">
                  <Button className="flex items-center space-x-2">
                    <Play className="h-4 w-4" />
                    <span>Run Backtest</span>
                  </Button>
                  <Button variant="outline" className="flex items-center space-x-2">
                    <Settings className="h-4 w-4" />
                    <span>Test Parameters</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Strategy Editor */}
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
                      <Label htmlFor="strategySelection">Load Strategy</Label>
                      <Select value={selectedStrategy} onValueChange={(value) => {
                        if (value === "new") {
                          resetForm();
                        } else {
                          handleLoadStrategy(value);
                        }
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select or create new" />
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
                    </div>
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
                      <Label htmlFor="timeframe">Timeframe</Label>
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
                    <MonacoPineEditor
                      value={strategyCode}
                      onChange={setStrategyCode}
                      height={400}
                      strategyName={strategyName}
                      timeframe={timeframe}
                      broker={broker}
                      onSave={handleSaveStrategy}
                      onRun={() => {
                        // Placeholder for backtest functionality
                        toast({
                          title: "Backtest Started",
                          description: "Running backtest for " + strategyName,
                        });
                      }}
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
                        <span>Save Strategy</span>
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

          {/* Right Panel - Webhook Testing */}
          <div className="lg:col-span-1">
            <Tabs defaultValue="webhook">
              <TabsList className="grid w-full grid-cols-1">
                <TabsTrigger value="webhook">Webhook Testing</TabsTrigger>
              </TabsList>
              <TabsContent value="webhook">
                <WebhookDemo />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}