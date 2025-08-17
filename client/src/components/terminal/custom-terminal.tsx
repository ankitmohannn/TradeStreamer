import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { useToast } from "@/hooks/use-toast";
import { useMarketData } from "@/hooks/useMarketData";
import { useTerminalStore } from './terminal-store';
import { chartDataService } from './chart-data-service';
import TerminalChart from './terminal-chart';
import TerminalToolbar from './terminal-toolbar';
import TerminalTradePanel from './terminal-trade-panel';
import type { CandlestickData } from 'lightweight-charts';

interface CustomTerminalProps {
  selectedIndex: string;
  onOrderIntent?: (order: any) => void;
}

export default function CustomTerminal({ selectedIndex, onOrderIntent }: CustomTerminalProps) {
  const { toast } = useToast();
  const [chartData, setChartData] = useState<CandlestickData[]>([]);
  const updateIntervalRef = useRef<NodeJS.Timeout>();
  
  const { 
    symbol, 
    timeframe, 
    setSymbol, 
    updatePrice, 
    setConnected 
  } = useTerminalStore();

  // Use existing market data hook for real-time prices
  const { 
    data: livePrice, 
    isLoading: priceLoading, 
    isError: priceError 
  } = useMarketData({ 
    symbol: selectedIndex, 
    interval: 3000 
  });

  // Update terminal store when selectedIndex changes
  useEffect(() => {
    if (selectedIndex !== symbol) {
      setSymbol(selectedIndex);
    }
  }, [selectedIndex, symbol, setSymbol]);

  // Initialize historical data when symbol or timeframe changes
  useEffect(() => {
    try {
      const historicalData = chartDataService.generateHistoricalData(selectedIndex, timeframe, 100);
      setChartData(historicalData);
      setConnected(true);
    } catch (error) {
      console.error('Error generating historical data:', error);
      setConnected(false);
    }
  }, [selectedIndex, timeframe, setConnected]);

  // Update chart with real-time data
  useEffect(() => {
    try {
      if (livePrice && chartData.length > 0) {
        updatePrice(livePrice.price, livePrice.volume);
        
        // Update chart data with real-time price
        const updatedData = chartDataService.updateLastBar(chartData, livePrice, timeframe);
        setChartData(updatedData);
      }
    } catch (error) {
      console.error('Error updating chart data:', error);
    }
  }, [livePrice, chartData, timeframe, updatePrice]);

  // Handle connection status
  useEffect(() => {
    setConnected(!priceError && !priceLoading);
  }, [priceError, priceLoading, setConnected]);

  const handleOrderIntent = (order: any) => {
    try {
      toast({
        title: `${order.type} Order Placed`,
        description: `${order.orderType} order for ${order.quantity} ${order.symbol} at ${order.price || 'market price'}`,
      });
      
      // Pass order to parent component
      onOrderIntent?.(order);
    } catch (error) {
      console.error('Error handling order intent:', error);
      toast({
        title: "Order Error",
        description: "Failed to process order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAddIndicator = (indicator: string) => {
    toast({
      title: "Indicator Added",
      description: `${indicator.toUpperCase()} indicator has been added to the chart`,
    });
  };

  const getIndexDisplayName = (index: string) => {
    const names: Record<string, string> = {
      'NIFTY50': 'NIFTY 50',
      'BANKNIFTY': 'BANKNIFTY',
      'SENSEX': 'SENSEX',
      'GOLD': 'GOLD',
      'BITCOIN': 'BITCOIN',
      'CRUDEOIL': 'CRUDE OIL',
      'FINNIFTY': 'FINNIFTY'
    };
    return names[index] || index;
  };

  // Early return with loading state if market data is not available
  if (priceLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading terminal...</p>
        </div>
      </div>
    );
  }

  if (priceError) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-2">Connection Error</p>
          <p className="text-sm text-slate-500">Unable to load market data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <Card className="border-slate-200 shadow-sm h-full">
        <CardContent className="p-0 h-full">
          {/* Terminal Toolbar */}
          <TerminalToolbar onAddIndicator={handleAddIndicator} />
          
          {/* Main Terminal Layout */}
          <ResizablePanelGroup direction="horizontal" className="h-[calc(100%-4rem)]">
            {/* Chart Panel */}
            <ResizablePanel defaultSize={75} minSize={60}>
              <div className="h-full flex flex-col">
                {/* Price Header */}
                <div className="p-4 border-b border-slate-200 bg-white dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {getIndexDisplayName(selectedIndex)}
                    </h3>
                    
                    <div className="flex items-center space-x-4">
                      {livePrice && !priceLoading ? (
                        <>
                          <span className={`text-xl font-bold ${
                            livePrice.change >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {livePrice.price.toLocaleString('en-IN', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </span>
                          <span className={`text-sm px-2 py-1 rounded-full ${
                            livePrice.change >= 0 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}>
                            {livePrice.change >= 0 ? '+' : ''}{livePrice.change.toFixed(2)} 
                            ({livePrice.changePercent >= 0 ? '+' : ''}{livePrice.changePercent.toFixed(2)}%)
                          </span>
                        </>
                      ) : priceError ? (
                        <span className="text-red-600 dark:text-red-400">Connection Error</span>
                      ) : (
                        <span className="text-blue-600 dark:text-blue-400">Loading...</span>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Chart Container */}
                <div className="flex-1 p-4">
                  <TerminalChart
                    symbol={selectedIndex}
                    data={chartData}
                    onCrosshairMove={(param) => {
                      // Handle crosshair move for price display
                      console.log('Crosshair move:', param);
                    }}
                  />
                </div>
              </div>
            </ResizablePanel>
            
            <ResizableHandle withHandle />
            
            {/* Trade Panel */}
            <ResizablePanel defaultSize={25} minSize={20} maxSize={40}>
              <div className="h-full p-4">
                <TerminalTradePanel
                  currentPrice={livePrice?.price}
                  onOrderIntent={handleOrderIntent}
                />
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </CardContent>
      </Card>
    </div>
  );
}