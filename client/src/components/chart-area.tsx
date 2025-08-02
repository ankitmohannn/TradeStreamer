import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { TrendingUp, Plus, Code, Play, Pause, Trash2, Settings } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import TradingViewChart from "./tradingview-chart";
import PineScriptEditor from "./pine-script-editor";
import type { PineScript } from "@shared/schema";

interface ChartAreaProps {
  selectedIndex: string;
}

export default function ChartArea({ selectedIndex }: ChartAreaProps) {
  const [timeframe, setTimeframe] = useState("1h");
  const [activeIndicators, setActiveIndicators] = useState<string[]>([]);
  const [showPineScriptEditor, setShowPineScriptEditor] = useState(false);
  const [showStrategies, setShowStrategies] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch strategies for current index
  const { data: indexStrategies = [] } = useQuery<PineScript[]>({
    queryKey: ["/api/pine-scripts", selectedIndex],
    queryFn: async () => {
      const response = await fetch(`/api/pine-scripts?index=${selectedIndex}`);
      if (!response.ok) throw new Error(`${response.status}: ${response.statusText}`);
      return response.json();
    },
  });

  const toggleIndicator = (indicator: string) => {
    setActiveIndicators(prev => 
      prev.includes(indicator) 
        ? prev.filter(i => i !== indicator)
        : [...prev, indicator]
    );
  };

  // Toggle strategy active state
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
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Update Failed",
        description: "Failed to update strategy status",
        variant: "destructive",
      });
    },
  });

  // Delete strategy
  const deleteStrategyMutation = useMutation({
    mutationFn: async (strategyId: string) => {
      const response = await apiRequest("DELETE", `/api/pine-scripts/${strategyId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts", selectedIndex] });
      toast({
        title: "Strategy Deleted",
        description: "Strategy has been deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Delete Failed",
        description: "Failed to delete strategy",
        variant: "destructive",
      });
    },
  });

  const indicators = [
    { id: 'sma', name: 'SMA' },
    { id: 'ema', name: 'EMA' },
    { id: 'rsi', name: 'RSI' },
    { id: 'macd', name: 'MACD' },
    { id: 'bb', name: 'Bollinger Bands' },
  ];

  const getIndexDisplayName = (index: string) => {
    const names: Record<string, string> = {
      'NIFTY50': 'NIFTY 50',
      'BANKNIFTY': 'BANKNIFTY',
      'SENSEX': 'SENSEX',
      'GOLD': 'GOLD',
      'BITCOIN': 'BITCOIN',
      'CRUDEOIL': 'CRUDE OIL'
    };
    return names[index] || index;
  };

  return (
    <div className="space-y-6">
      {/* Chart Card */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <h2 className="text-xl font-bold text-slate-900">
                {getIndexDisplayName(selectedIndex)}
              </h2>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold text-green-600">19,845.50</span>
                <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  +245.80 (+1.25%)
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowStrategies(!showStrategies)}
                className="text-xs"
              >
                <Settings className="h-3 w-3 mr-1" />
                Strategies
              </Button>
              <Select value={timeframe} onValueChange={setTimeframe}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1m">1m</SelectItem>
                  <SelectItem value="5m">5m</SelectItem>
                  <SelectItem value="15m">15m</SelectItem>
                  <SelectItem value="1h">1h</SelectItem>
                  <SelectItem value="1d">1D</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Chart Container */}
          <div className="h-96 bg-white rounded-lg relative overflow-hidden">
            <TradingViewChart 
              symbol={selectedIndex}
              interval={timeframe}
              height={384}
              theme="light"
            />
            
            {/* Chart Overlay Controls */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
              {indicators.map((indicator) => (
                <Button
                  key={indicator.id}
                  variant="ghost"
                  size="sm"
                  className={`px-3 py-1 text-xs rounded-full transition ${
                    activeIndicators.includes(indicator.id)
                      ? 'bg-green-500 text-white'
                      : 'bg-white bg-opacity-80 text-slate-700 hover:bg-green-100'
                  }`}
                  onClick={() => toggleIndicator(indicator.id)}
                >
                  {indicator.name}
                </Button>
              ))}
            </div>
            
            {/* Active Strategies Indicator */}
            {indexStrategies.filter(s => s.isActive).length > 0 && (
              <div className="absolute top-4 right-4 z-10">
                <Badge className="bg-green-500 text-white">
                  <Play className="h-3 w-3 mr-1" />
                  {indexStrategies.filter(s => s.isActive).length} Active
                </Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Strategy Management Card */}
      {showStrategies && (
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">
                Strategies for {getIndexDisplayName(selectedIndex)}
              </CardTitle>
              <Button
                size="sm"
                onClick={() => setShowPineScriptEditor(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Strategy
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {indexStrategies.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Code className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                <p className="text-lg font-medium mb-2">No strategies yet</p>
                <p className="text-sm mb-4">Create your first strategy for {getIndexDisplayName(selectedIndex)}</p>
                <Button
                  onClick={() => setShowPineScriptEditor(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Strategy
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {indexStrategies.map((strategy) => (
                  <div
                    key={strategy.id}
                    className="flex items-center justify-between p-4 border border-slate-200 rounded-lg bg-slate-50"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={strategy.isActive ?? false}
                          onCheckedChange={(checked) => 
                            toggleStrategyMutation.mutate({ 
                              strategyId: strategy.id, 
                              isActive: checked 
                            })
                          }
                          disabled={toggleStrategyMutation.isPending}
                        />
                        {strategy.isActive ? (
                          <Play className="h-4 w-4 text-green-600" />
                        ) : (
                          <Pause className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-medium text-slate-900">{strategy.name}</h4>
                        <div className="flex items-center space-x-4 text-sm text-slate-600">
                          <span>Timeframe: {strategy.timeframe || '15m'}</span>
                          <span>Broker: {strategy.broker || 'dhan'}</span>
                          {strategy.autoExecute && (
                            <Badge className="bg-orange-100 text-orange-800">Auto Execute</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={strategy.isActive ? 'default' : 'secondary'}>
                        {strategy.isActive ? 'Running' : 'Stopped'}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this strategy?')) {
                            deleteStrategyMutation.mutate(strategy.id);
                          }
                        }}
                        disabled={deleteStrategyMutation.isPending}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Pine Script Editor Modal */}
      <PineScriptEditor 
        isOpen={showPineScriptEditor}
        onClose={() => setShowPineScriptEditor(false)}
        selectedIndex={selectedIndex}
      />
    </div>
  );
}
