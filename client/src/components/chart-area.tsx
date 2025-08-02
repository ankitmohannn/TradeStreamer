import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { TrendingUp } from "lucide-react";

interface ChartAreaProps {
  selectedIndex: string;
}

export default function ChartArea({ selectedIndex }: ChartAreaProps) {
  const [timeframe, setTimeframe] = useState("1h");
  const [activeIndicators, setActiveIndicators] = useState<string[]>([]);

  const toggleIndicator = (indicator: string) => {
    setActiveIndicators(prev => 
      prev.includes(indicator) 
        ? prev.filter(i => i !== indicator)
        : [...prev, indicator]
    );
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
        <div className="h-96 bg-slate-900 rounded-lg flex items-center justify-center relative overflow-hidden">
          <div className="text-center text-white">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Interactive Chart</p>
            <p className="text-sm opacity-75">TradingView integration required</p>
          </div>
          
          {/* Chart Overlay Controls */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {indicators.map((indicator) => (
              <Button
                key={indicator.id}
                variant="ghost"
                size="sm"
                className={`px-3 py-1 text-xs rounded-full transition ${
                  activeIndicators.includes(indicator.id)
                    ? 'bg-white bg-opacity-30 text-white'
                    : 'bg-white bg-opacity-20 text-white hover:bg-opacity-30'
                }`}
                onClick={() => toggleIndicator(indicator.id)}
              >
                {indicator.name}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
