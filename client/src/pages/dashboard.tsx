import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/sidebar";
import ChartArea from "@/components/chart-area";
import TradingPanel from "@/components/trading-panel";
import SignalNotification from "@/components/signal-notification";
import Header from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { TrendingUp, Settings, BarChart3, Percent, Menu, Code, Play, Square, Zap, CheckCircle, Target, ChevronDown, Activity, TrendingDown } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { PineScript } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const typedUser = user as User | undefined;
  const queryClient = useQueryClient();
  
  const [selectedIndex, setSelectedIndex] = useState("NIFTY50");
  const [selectedBroker, setSelectedBroker] = useState("dhan");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [signals, setSignals] = useState<any[]>([]);
  const [autoTradeStates, setAutoTradeStates] = useState<Record<string, boolean>>({});
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);
  const [strategyDropdownOpen, setStrategyDropdownOpen] = useState(false);

  // Fetch strategies for current index
  const { data: indexStrategies = [] } = useQuery<PineScript[]>({
    queryKey: ["/api/pine-scripts", selectedIndex],
    queryFn: async () => {
      const response = await fetch(`/api/pine-scripts?index=${selectedIndex}`);
      if (!response.ok) throw new Error(`${response.status}: ${response.statusText}`);
      return response.json();
    },
    enabled: isAuthenticated,
  });

  // Toggle strategy active status
  const toggleStrategyMutation = useMutation({
    mutationFn: async ({ strategyId, isActive }: { strategyId: string; isActive: boolean }) => {
      const response = await apiRequest("PATCH", `/api/pine-scripts/${strategyId}`, { isActive });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts", selectedIndex] });
      toast({
        title: "Strategy Updated",
        description: "Strategy status has been updated successfully",
      });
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }


  return (
    <div className="min-h-screen bg-slate-50">
      <Header 
        currentPage="/dashboard" 
        sidebarOpen={sidebarOpen} 
        onSidebarToggle={() => setSidebarOpen(!sidebarOpen)} 
      />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar 
          selectedIndex={selectedIndex}
          onIndexSelect={setSelectedIndex}
          selectedBroker={selectedBroker}
          onBrokerSelect={setSelectedBroker}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <main className={`flex-1 p-6 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : ''}`}>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Total P&L</p>
                    <p className="text-2xl font-bold text-green-600">+₹25,480</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Active Strategies</p>
                    <p className="text-2xl font-bold text-slate-900">8</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Settings className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Today's Trades</p>
                    <p className="text-2xl font-bold text-slate-900">24</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Win Rate</p>
                    <p className="text-2xl font-bold text-slate-900">73.5%</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <Percent className="h-6 w-6 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chart and Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
            <div className="lg:col-span-3">
              <ChartArea selectedIndex={selectedIndex} />
            </div>
            <div className="space-y-6">
              {/* Chart Strategies Dropdown */}
              <Card className="border-slate-200 shadow-sm">
                <Collapsible open={strategyDropdownOpen} onOpenChange={setStrategyDropdownOpen}>
                  <CollapsibleTrigger asChild>
                    <CardContent className="p-4 cursor-pointer hover:bg-slate-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Target className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">Chart Strategies</h3>
                            <p className="text-sm text-slate-600">{selectedIndex} • {indexStrategies.filter(s => s.isActive).length} active</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="secondary" className="text-xs">
                            {indexStrategies.length} total
                          </Badge>
                          <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${
                            strategyDropdownOpen ? 'rotate-180' : ''
                          }`} />
                        </div>
                      </div>
                    </CardContent>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0 pb-4 px-4">
                      {indexStrategies.length > 0 ? (
                        <div className="space-y-3">
                          {indexStrategies.map((strategy) => {
                            // Calculate mock win rate (in real app, fetch from trades data)
                            const mockWinRate = Math.floor(Math.random() * 40) + 55; // 55-95%
                            const mockTotalTrades = Math.floor(Math.random() * 50) + 10;
                            const mockWinningTrades = Math.floor((mockWinRate / 100) * mockTotalTrades);
                            
                            return (
                              <div 
                                key={strategy.id}
                                className={`p-3 rounded-lg border transition-all ${
                                  strategy.isActive
                                    ? 'border-green-200 bg-green-50'
                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-2">
                                      <span className="font-medium text-sm">{strategy.name}</span>
                                      {strategy.isActive && (
                                        <div className="flex items-center space-x-1">
                                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                          <span className="text-xs text-green-700 font-medium">LIVE</span>
                                        </div>
                                      )}
                                    </div>
                                    
                                    {/* Strategy Stats */}
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                      <div className="flex items-center space-x-1">
                                        <TrendingUp className="h-3 w-3 text-green-600" />
                                        <span className="text-slate-600">Win Rate:</span>
                                        <span className={`font-medium ${
                                          mockWinRate >= 70 ? 'text-green-600' : 
                                          mockWinRate >= 60 ? 'text-yellow-600' : 'text-red-600'
                                        }`}>{mockWinRate}%</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <Activity className="h-3 w-3 text-blue-600" />
                                        <span className="text-slate-600">Trades:</span>
                                        <span className="font-medium text-slate-900">{mockTotalTrades}</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <Zap className="h-3 w-3 text-purple-600" />
                                        <span className="text-slate-600">Timeframe:</span>
                                        <span className="font-medium text-slate-900">{strategy.timeframe}</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <Settings className="h-3 w-3 text-slate-600" />
                                        <span className="text-slate-600">Broker:</span>
                                        <span className="font-medium text-slate-900">{strategy.broker}</span>
                                      </div>
                                    </div>
                                    
                                    {/* Win/Loss Breakdown */}
                                    <div className="mt-2 flex items-center space-x-3 text-xs">
                                      <div className="flex items-center space-x-1">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span className="text-green-700">{mockWinningTrades} wins</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                        <span className="text-red-700">{mockTotalTrades - mockWinningTrades} losses</span>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="ml-3">
                                    <Button
                                      size="sm"
                                      variant={strategy.isActive ? "destructive" : "default"}
                                      onClick={() => {
                                        toggleStrategyMutation.mutate({
                                          strategyId: strategy.id,
                                          isActive: !strategy.isActive
                                        });
                                      }}
                                      disabled={toggleStrategyMutation.isPending}
                                      className="text-xs px-3 py-1"
                                    >
                                      {strategy.isActive ? (
                                        <>
                                          <Square className="h-3 w-3 mr-1" />
                                          Stop
                                        </>
                                      ) : (
                                        <>
                                          <Play className="h-3 w-3 mr-1" />
                                          Start
                                        </>
                                      )}
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-6 text-slate-500">
                          <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <div className="text-sm mb-1">No strategies for {selectedIndex}</div>
                          <div className="text-xs text-slate-400 mb-3">Create strategies in Strategy Lab</div>
                          <a 
                            href="/strategies"
                            className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Code className="mr-1 h-3 w-3" />
                            Strategy Lab
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>

              {/* Auto Trade Section */}
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">Auto Trading</h3>
                        <p className="text-sm text-slate-600 mt-1">Control automatic strategy execution for {selectedIndex}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        {autoTradeStates[selectedIndex] ? (
                          <Square className="h-5 w-5 text-red-600" />
                        ) : (
                          <Play className="h-5 w-5 text-green-600" />
                        )}
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="auto-trade" className="text-sm font-medium">
                            {autoTradeStates[selectedIndex] ? "Stop Auto Trade" : "Start Auto Trade"}
                          </Label>
                          <Switch
                            id="auto-trade"
                            checked={autoTradeStates[selectedIndex] || false}
                            onCheckedChange={(active) => 
                              setAutoTradeStates(prev => ({ ...prev, [selectedIndex]: active }))
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-700">
                        {autoTradeStates[selectedIndex]
                          ? "Auto trading is ON. Strategies will automatically execute trades based on signals."
                          : "Auto trading is OFF. Strategies will show signals but won't execute trades automatically."
                        }
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Strategy Selection */}
          <Card className="border-slate-200 shadow-sm mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>Chart Strategies</span>
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">Select and activate strategies for {selectedIndex} chart</p>
                </div>
                <div className="text-xs text-slate-500">
                  {indexStrategies.filter(s => s.isActive).length} of {indexStrategies.length} active
                </div>
              </div>
              
              {indexStrategies.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {indexStrategies.map((strategy) => (
                    <div 
                      key={strategy.id} 
                      className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        strategy.isActive
                          ? 'border-green-200 bg-green-50'
                          : selectedStrategy === strategy.id
                          ? 'border-blue-200 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                      onClick={() => setSelectedStrategy(strategy.id === selectedStrategy ? null : strategy.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-sm">{strategy.name}</span>
                            {strategy.isActive && (
                              <div className="flex items-center space-x-1">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-xs text-green-700 font-medium">ACTIVE</span>
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-slate-600 mt-1">
                            {strategy.timeframe} • {strategy.broker} • {strategy.assignedIndex}
                          </div>
                          {strategy.autoExecute && (
                            <div className="text-xs text-blue-600 mt-1 flex items-center space-x-1">
                              <Zap className="h-3 w-3" />
                              <span>Auto-Execute Enabled</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          {selectedStrategy === strategy.id && (
                            <Button
                              size="sm"
                              variant={strategy.isActive ? "destructive" : "default"}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleStrategyMutation.mutate({
                                  strategyId: strategy.id,
                                  isActive: !strategy.isActive
                                });
                              }}
                              disabled={toggleStrategyMutation.isPending}
                              className="text-xs px-3 py-1"
                            >
                              {strategy.isActive ? (
                                <>
                                  <Square className="h-3 w-3 mr-1" />
                                  Stop
                                </>
                              ) : (
                                <>
                                  <Play className="h-3 w-3 mr-1" />
                                  Start
                                </>
                              )}
                            </Button>
                          )}
                          {strategy.isActive && (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <Code className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <div className="text-sm mb-1">No strategies found for {selectedIndex}</div>
                  <div className="text-xs text-slate-400">Create Pine Script strategies in the Strategies page</div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Manual Trading and Active Trades */}
          <TradingPanel 
            selectedIndex={selectedIndex}
            selectedBroker={selectedBroker}
            autoTradeActive={autoTradeStates[selectedIndex] || false}
            onAutoTradeToggle={(active) => 
              setAutoTradeStates(prev => ({ ...prev, [selectedIndex]: active }))
            }
          />

        </main>
      </div>


      {/* Signal Notifications */}
      <SignalNotification 
        signals={signals}
        onSignalDismiss={(id) => setSignals(prev => prev.filter(s => s.id !== id))}
        selectedBroker={selectedBroker}
        autoTradeActive={autoTradeStates[selectedIndex] || false}
      />
    </div>
  );
}
