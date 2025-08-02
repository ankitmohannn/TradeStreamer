import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowUp, ArrowDown, X, Activity, Zap, TrendingUp, TrendingDown } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { signalProcessor, type TradingSignal } from "@/lib/signal-processor";
import type { Position, Trade, PineScript } from "@shared/schema";

interface TradingPanelProps {
  selectedIndex: string;
  selectedBroker: string;
  autoTradeActive?: boolean;
  onAutoTradeToggle?: (active: boolean) => void;
}

export default function TradingPanel({ selectedIndex, selectedBroker }: TradingPanelProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [liveSignals, setLiveSignals] = useState<TradingSignal[]>([]);
  const [liveTrades, setLiveTrades] = useState<any[]>([]);
  const [signalProcessorActive, setSignalProcessorActive] = useState(false);

  // Fetch active positions and trades
  const { data: positions = [] } = useQuery<Position[]>({
    queryKey: ["/api/positions"],
  });
  
  const { data: tradesResponse = { trades: [], totalCount: 0 } } = useQuery<{ trades: Trade[], totalCount: number }>({
    queryKey: ["/api/trades"],
  });
  
  // Fetch active strategies for this index
  const { data: activeStrategies = [] } = useQuery<PineScript[]>({
    queryKey: ["/api/pine-scripts", selectedIndex],
    queryFn: async () => {
      const response = await fetch(`/api/pine-scripts?index=${selectedIndex}&active=true`);
      if (!response.ok) throw new Error(`${response.status}: ${response.statusText}`);
      return response.json();
    },
  });
  
  const trades = tradesResponse.trades;


  // Create trade mutation
  const createTradeMutation = useMutation({
    mutationFn: async (tradeData: any) => {
      const response = await apiRequest("POST", "/api/trades", tradeData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Option Trade Executed",
        description: "Your manual option trade has been executed successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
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
        title: "Trade Failed",
        description: "Failed to place trade. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleOptionTrade = (optionType: "CALL" | "PUT") => {
    const currentPrice = 19845.50; // This would come from real-time data
    const defaultQuantity = 1; // Default quantity for option trades
    
    createTradeMutation.mutate({
      symbol: `${selectedIndex}_${optionType}`,
      side: "BUY",
      quantity: defaultQuantity,
      entryPrice: currentPrice.toString(),
      broker: selectedBroker,
      status: "EXECUTED",
      source: "MANUAL"
    });
  };

  // Exit trade mutation
  const exitTradeMutation = useMutation({
    mutationFn: async (tradeId: string) => {
      const response = await apiRequest("PATCH", `/api/trades/${tradeId}`, {
        status: "CLOSED",
        exitPrice: "19845.50" // This would come from real-time data
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Trade Exited",
        description: "Trade has been closed successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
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
        title: "Exit Failed",
        description: "Failed to close trade. Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentPosition = positions.find((p) => p.symbol === selectedIndex && p.isActive);
  
  // Filter active manual trades by source and status
  const activeManualTrades = trades.filter(trade => 
    trade.symbol.includes(selectedIndex) && 
    (trade.status === 'EXECUTED' || trade.status === 'OPEN') &&
    trade.source === 'MANUAL'
  );

  // Combine database trades with live trades from signal processor
  const databaseAlgoTrades = trades.filter(trade => 
    (trade.status === 'EXECUTED' || trade.status === 'OPEN') &&
    (trade.source === 'WEBHOOK' || trade.source === 'STRATEGY')
  );
  
  const activeAlgoTrades = [...databaseAlgoTrades, ...liveTrades];

  // Setup signal processor integration
  useEffect(() => {
    // Configure signal processor for current index and broker
    signalProcessor.configure({
      autoExecute: signalProcessorActive,
      defaultQuantity: 1,
      riskPercentage: 2,
      broker: selectedBroker
    });

    // Activate strategies for current index
    activeStrategies.forEach(strategy => {
      if (strategy.isActive) {
        signalProcessor.activateStrategy(strategy.id);
      }
    });

    return () => {
      // Cleanup: deactivate all strategies
      activeStrategies.forEach(strategy => {
        signalProcessor.deactivateStrategy(strategy.id);
      });
    };
  }, [selectedIndex, selectedBroker, signalProcessorActive, activeStrategies]);

  // Simulate live signal generation for demo (remove in production)
  useEffect(() => {
    if (!signalProcessorActive || activeStrategies.length === 0) return;

    const interval = setInterval(() => {
      // Generate test signal from active strategy
      const randomStrategy = activeStrategies[Math.floor(Math.random() * activeStrategies.length)];
      if (randomStrategy && Math.random() > 0.7) { // 30% chance every 10 seconds
        const testSignal = signalProcessor.generateTestSignal(randomStrategy.id, selectedIndex);
        
        // Add to live signals
        setLiveSignals(prev => [testSignal, ...prev.slice(0, 4)]); // Keep last 5 signals
        
        // Process the signal
        signalProcessor.processSignal(testSignal).then(() => {
          // Add to live trades
          const liveTrade = {
            id: `live_${Date.now()}`,
            symbol: testSignal.symbol,
            side: testSignal.action,
            quantity: testSignal.quantity,
            entryPrice: testSignal.price.toFixed(2),
            source: 'STRATEGY',
            status: 'EXECUTED',
            createdAt: testSignal.timestamp.toISOString(),
            strategyId: testSignal.strategyId,
            isLive: true
          };
          
          setLiveTrades(prev => [liveTrade, ...prev.slice(0, 9)]); // Keep last 10 live trades
          
          toast({
            title: "Live Signal Executed",
            description: `${testSignal.action} ${testSignal.symbol} at ₹${testSignal.price.toFixed(2)}`,
          });
        });
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [signalProcessorActive, activeStrategies, selectedIndex, toast]);

  const toggleSignalProcessor = () => {
    setSignalProcessorActive(!signalProcessorActive);
    toast({
      title: signalProcessorActive ? "Signal Processor Deactivated" : "Signal Processor Activated",
      description: signalProcessorActive 
        ? "Live strategy signals are now disabled" 
        : "Live strategy signals are now active",
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Manual Trading Panel */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Manual Trading</h3>
            <p className="text-sm text-slate-600 mt-1">Execute option trades manually</p>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Button
              className="bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold"
              onClick={() => handleOptionTrade("CALL")}
              disabled={createTradeMutation.isPending}
            >
              <ArrowUp className="mr-2 h-5 w-5" />
              Buy CALL
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold"
              onClick={() => handleOptionTrade("PUT")}
              disabled={createTradeMutation.isPending}
            >
              <ArrowDown className="mr-2 h-5 w-5" />
              Buy PUT
            </Button>
          </div>

          {/* Active Manual Trades - Integrated */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-700">Active Manual Trades</span>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                {activeManualTrades.length} active
              </span>
            </div>
            
            {activeManualTrades.length > 0 ? (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {activeManualTrades.map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between p-2 bg-blue-50 rounded border">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-xs">{trade.symbol}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          trade.side === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {trade.side}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        Qty: {trade.quantity} | ₹{parseFloat(trade.entryPrice).toLocaleString()}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => exitTradeMutation.mutate(trade.id)}
                      disabled={exitTradeMutation.isPending}
                      className="h-6 w-6 p-0 hover:bg-red-50 hover:border-red-200"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-500 py-2 text-xs">
                No manual trades active
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Algo Trades */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-semibold text-slate-900">Active Algo Trades</h3>
              {signalProcessorActive && (
                <Badge className="bg-green-500 text-white">
                  <Activity className="h-3 w-3 mr-1" />
                  Live
                </Badge>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                {activeAlgoTrades.length} active
              </span>
              <div className="flex items-center space-x-2">
                <Label htmlFor="signal-processor" className="text-xs text-slate-600">
                  Live Signals
                </Label>
                <Switch
                  id="signal-processor"
                  checked={signalProcessorActive}
                  onCheckedChange={toggleSignalProcessor}
                  disabled={activeStrategies.length === 0}
                />
              </div>
            </div>
          </div>
          
          {/* Live Signals Display */}
          {liveSignals.length > 0 && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-900">Recent Signals</span>
                <Zap className="h-4 w-4 text-blue-600" />
              </div>
              <div className="space-y-1">
                {liveSignals.slice(0, 3).map((signal) => (
                  <div key={signal.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      {signal.action === 'BUY' ? (
                        <TrendingUp className="h-3 w-3 text-green-600" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-600" />
                      )}
                      <span className="font-medium">{signal.action}</span>
                      <span>{signal.symbol}</span>
                    </div>
                    <span className="text-blue-700">₹{signal.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeAlgoTrades.length > 0 ? (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {activeAlgoTrades.map((trade) => (
                <div 
                  key={trade.id} 
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    trade.isLive ? 'bg-green-50 border-green-200 animate-pulse' : 'bg-purple-50 border-purple-200'
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-sm">{trade.symbol}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        trade.side === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {trade.side}
                      </span>
                      <span className="text-xs bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                        {trade.source}
                      </span>
                      {trade.isLive && (
                        <Badge className="bg-green-500 text-white text-xs">
                          LIVE
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      Qty: {trade.quantity} | Entry: ₹{parseFloat(trade.entryPrice).toLocaleString()}
                      {trade.createdAt && (
                        <span className="ml-2">• {new Date(trade.createdAt).toLocaleTimeString()}</span>
                      )}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => trade.isLive ? setLiveTrades(prev => prev.filter(t => t.id !== trade.id)) : exitTradeMutation.mutate(trade.id)}
                    disabled={exitTradeMutation.isPending}
                    className="h-8 w-8 p-0 hover:bg-red-50 hover:border-red-200"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-500 py-8 text-sm">
              <div className="mb-2">No active algo trades</div>
              <div className="text-xs text-slate-400 mb-4">
                {activeStrategies.length === 0 
                  ? "No active strategies found for this index"
                  : "Toggle live signals to start receiving strategy trades"
                }
              </div>
              {activeStrategies.length > 0 && !signalProcessorActive && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleSignalProcessor}
                  className="flex items-center space-x-2"
                >
                  <Activity className="h-4 w-4" />
                  <span>Enable Live Signals</span>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
