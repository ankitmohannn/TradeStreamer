import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { Play, BarChart3, TrendingUp, RefreshCw, Monitor } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useMarketData } from "@/hooks/useMarketData";
import TradingViewChart from "./tradingview-chart";
import SignalChart, { TradingSignal } from "./signal-chart";
import CustomTerminal from "./terminal/custom-terminal";
import type { PineScript } from "@shared/schema";

interface ChartAreaProps {
  selectedIndex: string;
}

// Remove duplicate interface as it's now imported from useMarketData

export default function ChartArea({ selectedIndex }: ChartAreaProps) {
  const { toast } = useToast();
  const [timeframe, setTimeframe] = useState("15");
  const [activeIndicators, setActiveIndicators] = useState<string[]>([]);
  const [useSignalChart, setUseSignalChart] = useState(false);
  const [useCustomTerminal, setUseCustomTerminal] = useState(false);
  const [signals, setSignals] = useState<TradingSignal[]>([]);
  const [activeStrategies, setActiveStrategies] = useState<string[]>([]);

  // Fetch strategies for current index (for active indicator)
  const { data: indexStrategies = [] } = useQuery<PineScript[]>({
    queryKey: ["/api/pine-scripts", selectedIndex],
    queryFn: async () => {
      const response = await fetch(`/api/pine-scripts?index=${selectedIndex}`);
      if (!response.ok) throw new Error(`${response.status}: ${response.statusText}`);
      return response.json();
    },
  });

  // Use centralized market data hook for real-time price updates
  const { 
    data: livePrice, 
    isLoading: priceLoading, 
    isError: priceError,
    price,
    change,
    changePercent,
    lastUpdated,
    refresh
  } = useMarketData({ 
    symbol: selectedIndex, 
    interval: 3000 // Update every 3 seconds for real-time experience
  });

  // Force refresh when selectedIndex changes to ensure sync
  useEffect(() => {
    if (selectedIndex && refresh) {
      // Small delay to ensure chart has also switched symbols
      const timeoutId = setTimeout(() => {
        refresh();
      }, 500);
      
      return () => clearTimeout(timeoutId);
    }
  }, [selectedIndex, refresh]);

  const toggleIndicator = (indicator: string) => {
    setActiveIndicators(prev => 
      prev.includes(indicator) 
        ? prev.filter(i => i !== indicator)
        : [...prev, indicator]
    );
  };

  const handleSignalClick = (signal: TradingSignal) => {
    toast({
      title: `${signal.type} Signal`,
      description: `Price: ₹${signal.price.toFixed(2)} - ${signal.text || 'Trading signal'}`,
    });
  };

  const handleNewSignal = (signal: TradingSignal) => {
    setSignals(prev => [...prev, signal]);
    toast({
      title: "Signal Added",
      description: `${signal.type} signal added at ₹${signal.price.toFixed(2)}`,
    });
  };
  
  const handleStrategyToggle = (strategyId: string, isActive: boolean) => {
    if (isActive) {
      setActiveStrategies(prev => [...prev.filter(id => id !== strategyId), strategyId]);
      toast({
        title: "Strategy Applied",
        description: "Pine Script strategy is now active on this chart",
      });
    } else {
      setActiveStrategies(prev => prev.filter(id => id !== strategyId));
      toast({
        title: "Strategy Removed",
        description: "Pine Script strategy removed from chart",
      });
    }
  };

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
                {livePrice && !priceLoading ? (
                  <>
                    <span className={`text-2xl font-bold ${
                      livePrice.change >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {livePrice.price.toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </span>
                    <span className={`text-sm px-2 py-1 rounded-full ${
                      livePrice.change >= 0 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {livePrice.change >= 0 ? '+' : ''}{livePrice.change.toFixed(2)} ({livePrice.changePercent >= 0 ? '+' : ''}{livePrice.changePercent.toFixed(2)}%)
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => refresh && refresh()}
                      className="h-8 w-8 p-0 hover:bg-slate-100"
                      title="Refresh price data"
                      data-testid="button-refresh-price"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </>
                ) : priceError ? (
                  <>
                    <span className="text-2xl font-bold text-slate-400">---.--</span>
                    <span className="text-sm bg-red-100 text-red-600 px-2 py-1 rounded-full">
                      Error
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl font-bold text-slate-400">---.--</span>
                    <span className="text-sm bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                      Loading...
                    </span>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant={useCustomTerminal ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setUseCustomTerminal(!useCustomTerminal);
                  if (!useCustomTerminal) {
                    setUseSignalChart(false); // Disable signal chart when enabling terminal
                  }
                }}
                className="flex items-center space-x-1"
                data-testid="button-custom-terminal"
              >
                <Monitor className="h-4 w-4" />
                <span>Custom Terminal</span>
              </Button>
              
              {!useCustomTerminal && (
                <Button
                  variant={useSignalChart ? "default" : "outline"}
                  size="sm"
                  onClick={() => setUseSignalChart(!useSignalChart)}
                  className="flex items-center space-x-1"
                >
                  {useSignalChart ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <BarChart3 className="h-4 w-4" />
                  )}
                  <span>{useSignalChart ? "Signal Chart" : "TradingView"}</span>
                </Button>
              )}
              <Select value={timeframe} onValueChange={setTimeframe}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1m</SelectItem>
                  <SelectItem value="5">5m</SelectItem>
                  <SelectItem value="15">15m</SelectItem>
                  <SelectItem value="60">1h</SelectItem>
                  <SelectItem value="240">4h</SelectItem>
                  <SelectItem value="1440">1D</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Chart Container */}
          {useCustomTerminal ? (
            <div className="h-[600px] w-full">
              <CustomTerminal
                selectedIndex={selectedIndex}
                onOrderIntent={(order) => {
                  try {
                    console.log('Order intent from terminal:', order);
                    toast({
                      title: `${order.type} Order Received`,
                      description: `${order.orderType} order for ${order.quantity} ${order.symbol}`,
                    });
                  } catch (error) {
                    console.error('Error handling order intent:', error);
                  }
                }}
              />
            </div>
          ) : useSignalChart ? (
            <SignalChart 
              symbol={selectedIndex}
              interval={timeframe}
              height={384}
              signals={signals}
              onSignalClick={handleSignalClick}
              enableSignalEntry={true}
            />
          ) : (
            <div className="h-[600px] bg-white rounded-lg relative overflow-hidden chart-container">
              <TradingViewChart 
                symbol={selectedIndex}
                interval={timeframe === "1" ? "1m" : timeframe === "5" ? "5m" : timeframe === "15" ? "15m" : timeframe === "60" ? "1h" : timeframe === "240" ? "4h" : "1D"}
                height={600}
                theme="light"
              />
              
              {/* Active Strategies Overlay */}
              {activeStrategies.length > 0 && (
                <div className="absolute top-4 right-4 z-20">
                  <div className="bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-medium shadow-lg">
                    {activeStrategies.length} Active Strategy{activeStrategies.length > 1 ? 'ies' : ''}
                  </div>
                </div>
              )}
              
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
          )}
        </CardContent>
      </Card>

    </div>
  );
}
