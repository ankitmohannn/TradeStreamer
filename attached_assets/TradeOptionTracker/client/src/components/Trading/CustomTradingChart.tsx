import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Maximize2, 
  Settings, 
  BarChart3, 
  TrendingUp, 
  Share,
  Download,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

interface CustomTradingChartProps {
  symbol: string;
  currentPrice: number;
  onPriceUpdate?: (price: number) => void;
  height?: number;
}

const CustomTradingChart: React.FC<CustomTradingChartProps> = ({ 
  symbol, 
  currentPrice, 
  onPriceUpdate,
  height = 500 
}) => {
  const [chartData, setChartData] = useState<any[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [timeframe, setTimeframe] = useState('1D');
  const [volume, setVolume] = useState(156240);
  
  // Generate realistic chart data based on current price
  useEffect(() => {
    const generateChartData = () => {
      const data = [];
      const basePrice = currentPrice;
      let price = basePrice * 0.95; // Start 5% below current price
      
      for (let i = 0; i < 100; i++) {
        const time = new Date();
        time.setHours(9, 15 + i * 3, 0, 0); // 3-minute intervals from 9:15 AM
        
        // Generate realistic price movements
        const change = (Math.random() - 0.5) * (basePrice * 0.02); // ±2% random movement
        price = Math.max(basePrice * 0.90, Math.min(basePrice * 1.10, price + change));
        
        data.push({
          time: time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          price: parseFloat(price.toFixed(2)),
          volume: Math.floor(Math.random() * 50000) + 10000,
          high: price + Math.random() * (basePrice * 0.01),
          low: price - Math.random() * (basePrice * 0.01),
          open: i === 0 ? price : data[i-1]?.price || price
        });
      }
      
      // Ensure last price matches current price
      if (data.length > 0) {
        data[data.length - 1].price = currentPrice;
      }
      
      return data;
    };

    setChartData(generateChartData());
  }, [currentPrice]);

  // Update price periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const newPrice = currentPrice + (Math.random() - 0.5) * (currentPrice * 0.005);
      if (onPriceUpdate) {
        onPriceUpdate(newPrice);
      }
      
      // Add new data point
      setChartData(prev => {
        const newData = [...prev];
        const time = new Date();
        newData.push({
          time: time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          price: parseFloat(newPrice.toFixed(2)),
          volume: Math.floor(Math.random() * 50000) + 10000,
          high: newPrice + Math.random() * (currentPrice * 0.01),
          low: newPrice - Math.random() * (currentPrice * 0.01),
          open: prev[prev.length - 1]?.price || newPrice
        });
        
        // Keep only last 100 data points
        return newData.slice(-100);
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [currentPrice, onPriceUpdate]);

  const priceChange = chartData.length > 1 ? 
    chartData[chartData.length - 1]?.price - chartData[chartData.length - 2]?.price : 0;
  const priceChangePercent = chartData.length > 1 ? 
    (priceChange / chartData[chartData.length - 2]?.price) * 100 : 0;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded shadow-lg">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-sm">Price: ₹{payload[0].value.toFixed(2)}</p>
          <p className="text-sm text-gray-600">Volume: {payload[0].payload.volume?.toLocaleString()}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className={`${isFullscreen ? 'fixed inset-0 z-50' : ''} bg-white border-0 shadow-sm`}>
      {/* Chart Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-4">
          <div>
            <h3 className="text-lg font-semibold">{symbol}</h3>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold">₹{currentPrice.toFixed(2)}</span>
              <Badge variant={priceChange >= 0 ? "default" : "destructive"} className={priceChange >= 0 ? "bg-green-600" : "bg-red-600"}>
                {priceChange >= 0 ? '+' : ''}₹{priceChange.toFixed(2)} ({priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
              </Badge>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Timeframe Buttons */}
          <div className="flex bg-gray-100 rounded-md">
            {['1M', '5M', '15M', '1H', '1D'].map((tf) => (
              <Button
                key={tf}
                variant={timeframe === tf ? "default" : "ghost"}
                size="sm"
                className={`text-xs px-3 py-1 ${timeframe === tf ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
                onClick={() => setTimeframe(tf)}
              >
                {tf}
              </Button>
            ))}
          </div>
          
          <Button variant="outline" size="sm">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Chart Area */}
      <div style={{ height: isFullscreen ? 'calc(100vh - 120px)' : height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#666"
              fontSize={12}
              interval="preserveStartEnd"
            />
            <YAxis 
              stroke="#666"
              fontSize={12}
              domain={['dataMin - 5', 'dataMax + 5']}
              tickFormatter={(value) => `₹${value.toFixed(0)}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="price" 
              stroke="#2563eb" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#2563eb' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Footer */}
      <div className="flex items-center justify-between p-3 border-t bg-gray-50 text-sm">
        <div className="flex items-center space-x-4">
          <span className="text-gray-600">Volume: <span className="font-medium">{volume.toLocaleString()}</span></span>
          <span className="text-gray-600">High: <span className="font-medium">₹{(currentPrice * 1.02).toFixed(2)}</span></span>
          <span className="text-gray-600">Low: <span className="font-medium">₹{(currentPrice * 0.98).toFixed(2)}</span></span>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
            <span className="text-xs text-gray-600">Live</span>
          </div>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Share className="h-4 w-4 mr-1" />
            Share
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default CustomTradingChart;