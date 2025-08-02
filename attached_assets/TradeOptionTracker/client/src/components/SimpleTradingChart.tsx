import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Activity, BarChart3, Eye, EyeOff } from 'lucide-react';

interface SimpleTradingChartProps {
  symbol: string;
  height?: number;
  showVolumeChart?: boolean;
  showToolbar?: boolean;
}

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const SimpleTradingChart = ({ 
  symbol, 
  height = 400, 
  showVolumeChart = true, 
  showToolbar = true 
}: SimpleTradingChartProps) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [timeframe, setTimeframe] = useState('1D');
  const [indicators, setIndicators] = useState({
    sma20: true,
    sma50: false,
    ema20: false,
    rsi: false
  });

  // Generate realistic OHLCV data
  const generateChartData = (): CandleData[] => {
    const data: CandleData[] = [];
    let basePrice = 2500 + Math.random() * 1000; // Random base price between 2500-3500
    
    for (let i = 0; i < 100; i++) {
      const time = new Date(Date.now() - (99 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const volatility = 0.02; // 2% daily volatility
      const trend = Math.sin(i * 0.1) * 0.001; // Slight trend
      
      const open = basePrice;
      const change = (Math.random() - 0.5) * volatility + trend;
      const close = open * (1 + change);
      
      const high = Math.max(open, close) * (1 + Math.random() * 0.01);
      const low = Math.min(open, close) * (1 - Math.random() * 0.01);
      
      const volume = Math.floor(Math.random() * 1000000) + 100000;
      
      data.push({
        time,
        open: Math.round(open * 100) / 100,
        high: Math.round(high * 100) / 100,
        low: Math.round(low * 100) / 100,
        close: Math.round(close * 100) / 100,
        volume
      });
      
      basePrice = close;
    }
    
    return data;
  };

  const [chartData] = useState<CandleData[]>(generateChartData());

  const drawChart = () => {
    if (!chartRef.current) return;

    const canvas = chartRef.current.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Chart dimensions
    const padding = 40;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;

    // Find min/max values
    const prices = chartData.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;

    // Draw grid
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding + (i * chartHeight / 5);
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(padding + chartWidth, y);
      ctx.stroke();
    }

    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
      const x = padding + (i * chartWidth / 10);
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, padding + chartHeight);
      ctx.stroke();
    }

    // Draw candlesticks
    const candleWidth = chartWidth / chartData.length * 0.6;
    
    chartData.forEach((candle, index) => {
      const x = padding + (index * chartWidth / chartData.length) + (chartWidth / chartData.length - candleWidth) / 2;
      
      // Calculate y positions
      const highY = padding + (maxPrice - candle.high) / priceRange * chartHeight;
      const lowY = padding + (maxPrice - candle.low) / priceRange * chartHeight;
      const openY = padding + (maxPrice - candle.open) / priceRange * chartHeight;
      const closeY = padding + (maxPrice - candle.close) / priceRange * chartHeight;

      const isGreen = candle.close > candle.open;
      
      // Draw wick
      ctx.strokeStyle = isGreen ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + candleWidth / 2, highY);
      ctx.lineTo(x + candleWidth / 2, lowY);
      ctx.stroke();

      // Draw body
      ctx.fillStyle = isGreen ? '#22c55e' : '#ef4444';
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.abs(closeY - openY);
      
      if (bodyHeight < 1) {
        // Doji - draw thin line
        ctx.fillRect(x, bodyTop, candleWidth, 1);
      } else {
        ctx.fillRect(x, bodyTop, candleWidth, bodyHeight);
      }
    });

    // Draw SMA20 if enabled
    if (indicators.sma20) {
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      const sma20Data = chartData.map((_, index) => {
        if (index < 19) return null;
        const sum = chartData.slice(index - 19, index + 1).reduce((acc, d) => acc + d.close, 0);
        return sum / 20;
      });

      sma20Data.forEach((sma, index) => {
        if (sma === null) return;
        const x = padding + (index * chartWidth / chartData.length) + chartWidth / chartData.length / 2;
        const y = padding + (maxPrice - sma) / priceRange * chartHeight;
        
        if (index === 19) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      
      ctx.stroke();
    }

    // Draw price labels
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    
    for (let i = 0; i <= 5; i++) {
      const price = maxPrice - (i * priceRange / 5);
      const y = padding + (i * chartHeight / 5);
      ctx.fillText(`₹${price.toFixed(2)}`, padding - 10, y + 4);
    }

    // Draw current price
    const lastCandle = chartData[chartData.length - 1];
    const currentPriceY = padding + (maxPrice - lastCandle.close) / priceRange * chartHeight;
    
    ctx.strokeStyle = lastCandle.close > lastCandle.open ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(padding, currentPriceY);
    ctx.lineTo(padding + chartWidth, currentPriceY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Price label
    ctx.fillStyle = lastCandle.close > lastCandle.open ? '#22c55e' : '#ef4444';
    ctx.fillRect(padding + chartWidth + 5, currentPriceY - 10, 60, 20);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText(`₹${lastCandle.close.toFixed(2)}`, padding + chartWidth + 35, currentPriceY + 4);
  };

  useEffect(() => {
    if (!chartRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = chartRef.current.offsetWidth;
    canvas.height = height;
    canvas.style.width = '100%';
    canvas.style.height = `${height}px`;
    
    chartRef.current.innerHTML = '';
    chartRef.current.appendChild(canvas);

    drawChart();
  }, [symbol, height, indicators, chartData]);

  const toggleIndicator = (indicator: keyof typeof indicators) => {
    setIndicators(prev => ({
      ...prev,
      [indicator]: !prev[indicator]
    }));
  };

  const lastCandle = chartData[chartData.length - 1];
  const change = lastCandle.close - lastCandle.open;
  const changePercent = (change / lastCandle.open) * 100;

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <CardTitle className="text-lg font-semibold">{symbol}</CardTitle>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold">₹{lastCandle.close.toFixed(2)}</span>
              <Badge variant={change >= 0 ? 'default' : 'destructive'} className="flex items-center">
                {change >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                {change >= 0 ? '+' : ''}₹{change.toFixed(2)} ({changePercent.toFixed(2)}%)
              </Badge>
            </div>
          </div>
          
          {showToolbar && (
            <div className="flex items-center space-x-3">
              <Select value={timeframe} onValueChange={setTimeframe}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1D">1D</SelectItem>
                  <SelectItem value="1W">1W</SelectItem>
                  <SelectItem value="1M">1M</SelectItem>
                  <SelectItem value="3M">3M</SelectItem>
                  <SelectItem value="1Y">1Y</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="flex items-center space-x-1">
                <Button
                  variant={indicators.sma20 ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleIndicator('sma20')}
                >
                  SMA20
                </Button>
                <Button
                  variant={indicators.sma50 ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleIndicator('sma50')}
                >
                  SMA50
                </Button>
                <Button
                  variant={indicators.rsi ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleIndicator('rsi')}
                >
                  RSI
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        <div ref={chartRef} className="w-full" style={{ height: `${height}px` }} />
        
        {showVolumeChart && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Volume</span>
              <span className="text-sm text-gray-500">
                {lastCandle.volume.toLocaleString()} shares
              </span>
            </div>
            <div className="h-16 flex items-end space-x-1">
              {chartData.slice(-20).map((candle, index) => {
                const maxVolume = Math.max(...chartData.slice(-20).map(d => d.volume));
                const height = (candle.volume / maxVolume) * 60;
                const isGreen = candle.close > candle.open;
                
                return (
                  <div
                    key={index}
                    className={`flex-1 ${isGreen ? 'bg-green-500' : 'bg-red-500'} opacity-70`}
                    style={{ height: `${height}px` }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SimpleTradingChart;