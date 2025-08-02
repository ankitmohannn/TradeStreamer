import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { TrendingUp, TrendingDown, Circle, Target } from "lucide-react";

// Signal types
export interface TradingSignal {
  id: string;
  time: number;
  type: 'BUY' | 'SELL' | 'ENTRY' | 'EXIT';
  price: number;
  text?: string;
  color?: string;
  shape?: 'arrowUp' | 'arrowDown' | 'circle' | 'square';
}

interface SignalChartProps {
  symbol: string;
  interval?: string;
  height?: number;
  signals?: TradingSignal[];
  onSignalClick?: (signal: TradingSignal) => void;
  enableSignalEntry?: boolean;
}

export default function SignalChart({ 
  symbol, 
  interval = "15",
  height = 500,
  signals = [],
  onSignalClick,
  enableSignalEntry = false
}: SignalChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const candlestickSeriesRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showSignals, setShowSignals] = useState(true);
  const [mockData, setMockData] = useState<any[]>([]);

  // Map our symbols to display names
  const getSymbolName = (symbol: string) => {
    const mapping: Record<string, string> = {
      'NIFTY50': 'NIFTY 50',
      'BANKNIFTY': 'BANK NIFTY', 
      'SENSEX': 'SENSEX',
      'GOLD': 'GOLD',
      'BITCOIN': 'BITCOIN',
      'CRUDEOIL': 'CRUDE OIL'
    };
    return mapping[symbol] || symbol;
  };

  // Generate mock price data (in real implementation, this would come from your API)
  const generateMockData = () => {
    const data = [];
    const now = Math.floor(Date.now() / 1000);
    const intervalSeconds = parseInt(interval) * 60;
    let basePrice = 23500; // Mock NIFTY price
    
    for (let i = 100; i >= 0; i--) {
      const time = now - (i * intervalSeconds);
      const change = (Math.random() - 0.5) * 100;
      const open = basePrice;
      const close = basePrice + change;
      const high = Math.max(open, close) + Math.random() * 50;
      const low = Math.min(open, close) - Math.random() * 50;
      
      data.push({
        time,
        open,
        high,
        low,
        close
      });
      
      basePrice = close;
    }
    
    return data;
  };

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Simulate loading lightweight charts library
    const initChart = async () => {
      try {
        setIsLoading(true);
        
        // Generate mock data
        const data = generateMockData();
        setMockData(data);
        
        // Simulate chart initialization
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
        
      } catch (error) {
        console.error('Error initializing chart:', error);
        setIsLoading(false);
      }
    };

    initChart();
  }, [symbol, interval]);

  // Mock signal data for demonstration
  const demoSignals: TradingSignal[] = [
    {
      id: '1',
      time: Math.floor(Date.now() / 1000) - 3600,
      type: 'BUY',
      price: 23450,
      text: 'Long Entry',
      color: '#10B981',
      shape: 'arrowUp'
    },
    {
      id: '2',
      time: Math.floor(Date.now() / 1000) - 1800,
      type: 'SELL',
      price: 23520,
      text: 'Take Profit',
      color: '#EF4444',
      shape: 'arrowDown'
    },
    {
      id: '3',
      time: Math.floor(Date.now() / 1000) - 900,
      type: 'ENTRY',
      price: 23480,
      text: 'Re-entry',
      color: '#3B82F6',
      shape: 'circle'
    }
  ];

  const allSignals = [...signals, ...demoSignals];

  const handleAddSignal = (type: 'BUY' | 'SELL') => {
    const newSignal: TradingSignal = {
      id: Date.now().toString(),
      time: Math.floor(Date.now() / 1000),
      type,
      price: mockData[mockData.length - 1]?.close || 23500,
      text: `${type} Signal`,
      color: type === 'BUY' ? '#10B981' : '#EF4444',
      shape: type === 'BUY' ? 'arrowUp' : 'arrowDown'
    };
    
    if (onSignalClick) {
      onSignalClick(newSignal);
    }
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>{getSymbolName(symbol)} - {interval}m</span>
          </CardTitle>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Label htmlFor="show-signals" className="text-sm">Show Signals</Label>
              <Switch
                id="show-signals"
                checked={showSignals}
                onCheckedChange={setShowSignals}
              />
            </div>
            {enableSignalEntry && (
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  onClick={() => handleAddSignal('BUY')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <TrendingUp className="h-4 w-4 mr-1" />
                  Buy
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleAddSignal('SELL')}
                >
                  <TrendingDown className="h-4 w-4 mr-1" />
                  Sell
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Chart Container */}
          <div 
            ref={chartContainerRef}
            className="w-full border rounded-lg bg-white overflow-hidden"
            style={{ height: `${height}px` }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto mb-2"></div>
                  <p className="text-sm text-slate-600">Loading chart...</p>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col">
                {/* Mock Chart Area */}
                <div className="flex-1 bg-gradient-to-b from-slate-50 to-white relative overflow-hidden">
                  {/* Mock Price Grid */}
                  <div className="absolute inset-0 opacity-10">
                    {[...Array(10)].map((_, i) => (
                      <div 
                        key={i}
                        className="absolute w-full border-t border-slate-300"
                        style={{ top: `${i * 10}%` }}
                      />
                    ))}
                  </div>
                  
                  {/* Mock Candlesticks */}
                  <div className="absolute inset-0 flex items-end justify-around px-4 pb-8">
                    {mockData.slice(-20).map((candle, i) => {
                      const isGreen = candle.close > candle.open;
                      const height = Math.abs(candle.close - candle.open) / 100 * 200;
                      
                      return (
                        <div key={i} className="flex flex-col items-center">
                          <div 
                            className={`w-2 ${isGreen ? 'bg-green-500' : 'bg-red-500'} rounded-sm`}
                            style={{ height: Math.max(height, 4) }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Signals Overlay */}
                  {showSignals && allSignals.map((signal, index) => (
                    <div
                      key={signal.id}
                      className="absolute cursor-pointer"
                      style={{
                        left: `${20 + (index * 8)}%`,
                        top: `${30 + (index * 5)}%`,
                      }}
                      onClick={() => onSignalClick?.(signal)}
                      title={`${signal.type}: ${signal.text || ''} @ ${signal.price}`}
                    >
                      {signal.shape === 'arrowUp' && (
                        <TrendingUp 
                          className="h-6 w-6 drop-shadow-lg" 
                          style={{ color: signal.color }}
                        />
                      )}
                      {signal.shape === 'arrowDown' && (
                        <TrendingDown 
                          className="h-6 w-6 drop-shadow-lg" 
                          style={{ color: signal.color }}
                        />
                      )}
                      {signal.shape === 'circle' && (
                        <Circle 
                          className="h-5 w-5 drop-shadow-lg" 
                          style={{ color: signal.color }}
                        />
                      )}
                      {signal.shape === 'square' && (
                        <Target 
                          className="h-5 w-5 drop-shadow-lg" 
                          style={{ color: signal.color }}
                        />
                      )}
                      
                      {/* Signal Label */}
                      <div 
                        className="absolute top-7 left-1/2 transform -translate-x-1/2 px-2 py-1 rounded text-xs font-medium text-white shadow-lg whitespace-nowrap"
                        style={{ backgroundColor: signal.color }}
                      >
                        {signal.text || signal.type}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Chart Info Bar */}
                <div className="bg-slate-100 px-4 py-2 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex space-x-6">
                      <span className="text-slate-600">
                        O: <span className="font-medium">23,485.50</span>
                      </span>
                      <span className="text-slate-600">
                        H: <span className="font-medium">23,521.25</span>
                      </span>
                      <span className="text-slate-600">
                        L: <span className="font-medium">23,442.80</span>
                      </span>
                      <span className="text-slate-600">
                        C: <span className="font-medium text-green-600">23,498.15</span>
                      </span>
                    </div>
                    <div className="text-slate-600">
                      Signals: <span className="font-medium">{showSignals ? allSignals.length : 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Signal Legend */}
          {showSignals && allSignals.length > 0 && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg">
              <h4 className="text-sm font-medium text-slate-900 mb-2">Active Signals</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {allSignals.slice(0, 6).map((signal) => (
                  <div 
                    key={signal.id}
                    className="flex items-center space-x-2 text-xs cursor-pointer hover:bg-white p-2 rounded"
                    onClick={() => onSignalClick?.(signal)}
                  >
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: signal.color }}
                    />
                    <span className="font-medium">{signal.type}</span>
                    <span className="text-slate-600">₹{signal.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}