import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { 
  TrendingUp, 
  TrendingDown, 
  Settings,
  Plus,
  Eye,
  EyeOff,
  Volume2,
  BarChart3
} from 'lucide-react';

interface GrowwStyleChartProps {
  symbol: string;
  height?: number;
  showVolumeChart?: boolean;
}

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface Indicator {
  id: string;
  name: string;
  visible: boolean;
  color: string;
  period?: number;
}

const GrowwStyleChart = ({ 
  symbol, 
  height = 500, 
  showVolumeChart = true 
}: GrowwStyleChartProps) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D');
  const [crosshair, setCrosshair] = useState({ x: 0, y: 0, visible: false, candleIndex: -1 });
  const [hoveredCandle, setHoveredCandle] = useState<CandleData | null>(null);

  const [indicators, setIndicators] = useState<Indicator[]>([
    { id: 'sma20', name: 'SMA (20)', visible: false, color: '#3b82f6', period: 20 },
    { id: 'sma50', name: 'SMA (50)', visible: false, color: '#f59e0b', period: 50 },
    { id: 'ema20', name: 'EMA (20)', visible: false, color: '#10b981', period: 20 },
    { id: 'bb', name: 'Bollinger Bands', visible: false, color: '#8b5cf6', period: 20 },
    { id: 'rsi', name: 'RSI (14)', visible: false, color: '#ef4444', period: 14 },
    { id: 'macd', name: 'MACD', visible: false, color: '#06b6d4' }
  ]);

  const timeframes = ['1m', '5m', '15m', '30m', '1H', '1D', '1W', '1M'];

  // Generate realistic OHLCV data
  const generateChartData = (): CandleData[] => {
    const data: CandleData[] = [];
    let basePrice = 1800 + Math.random() * 400; // Random base price between 1800-2200
    
    for (let i = 0; i < 100; i++) {
      const time = new Date(Date.now() - (99 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const volatility = 0.025;
      const trend = Math.sin(i * 0.1) * 0.002;
      
      const open = basePrice;
      const change = (Math.random() - 0.5) * volatility + trend;
      const close = open * (1 + change);
      
      const high = Math.max(open, close) * (1 + Math.random() * 0.01);
      const low = Math.min(open, close) * (1 - Math.random() * 0.01);
      
      const volume = Math.floor(Math.random() * 500000) + 100000;
      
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

  // Calculate SMA
  const calculateSMA = (data: CandleData[], period: number): number[] => {
    const sma: number[] = [];
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) {
        sma.push(NaN);
      } else {
        const sum = data.slice(i - period + 1, i + 1).reduce((acc, d) => acc + d.close, 0);
        sma.push(sum / period);
      }
    }
    return sma;
  };

  const drawChart = () => {
    if (!chartRef.current) return;

    const canvas = chartRef.current.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const padding = { left: 60, right: 80, top: 20, bottom: 20 };
    const chartWidth = canvas.width - padding.left - padding.right;
    const chartHeight = canvas.height - padding.top - padding.bottom;

    // Find min/max values
    const prices = chartData.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;

    // Draw background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw subtle grid lines (Groww style)
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (i * chartHeight / 5);
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
    }

    // Vertical grid lines
    for (let i = 0; i <= 8; i++) {
      const x = padding.left + (i * chartWidth / 8);
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, padding.top + chartHeight);
      ctx.stroke();
    }

    // Draw candlesticks
    const candleWidth = Math.max(3, chartWidth / chartData.length * 0.8);
    
    chartData.forEach((candle, index) => {
      const x = padding.left + (index * chartWidth / chartData.length) + (chartWidth / chartData.length - candleWidth) / 2;
      
      const highY = padding.top + (maxPrice - candle.high) / priceRange * chartHeight;
      const lowY = padding.top + (maxPrice - candle.low) / priceRange * chartHeight;
      const openY = padding.top + (maxPrice - candle.open) / priceRange * chartHeight;
      const closeY = padding.top + (maxPrice - candle.close) / priceRange * chartHeight;

      const isGreen = candle.close > candle.open;
      
      // Draw wick
      ctx.strokeStyle = isGreen ? '#00d060' : '#ff4d4f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + candleWidth / 2, highY);
      ctx.lineTo(x + candleWidth / 2, lowY);
      ctx.stroke();

      // Draw body (Groww style - filled for red, hollow for green)
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.abs(closeY - openY);
      
      if (isGreen) {
        // Green candle - hollow with green border
        ctx.strokeStyle = '#00d060';
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = 1;
        
        if (bodyHeight < 2) {
          ctx.fillStyle = '#00d060';
          ctx.fillRect(x, bodyTop, candleWidth, 2);
        } else {
          ctx.fillRect(x, bodyTop, candleWidth, bodyHeight);
          ctx.strokeRect(x, bodyTop, candleWidth, bodyHeight);
        }
      } else {
        // Red candle - filled red
        ctx.fillStyle = '#ff4d4f';
        
        if (bodyHeight < 2) {
          ctx.fillRect(x, bodyTop, candleWidth, 2);
        } else {
          ctx.fillRect(x, bodyTop, candleWidth, bodyHeight);
        }
      }
    });

    // Draw active indicators
    indicators.forEach(indicator => {
      if (!indicator.visible) return;
      
      ctx.strokeStyle = indicator.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      let indicatorData: number[] = [];
      
      if (indicator.id.includes('sma') || indicator.id.includes('ema')) {
        indicatorData = calculateSMA(chartData, indicator.period!);
      }
      
      indicatorData.forEach((value, index) => {
        if (isNaN(value)) return;
        
        const x = padding.left + (index * chartWidth / chartData.length) + chartWidth / chartData.length / 2;
        const y = padding.top + (maxPrice - value) / priceRange * chartHeight;
        
        if (index === 0 || isNaN(indicatorData[index - 1])) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      
      ctx.stroke();
    });

    // Draw price labels (right side, Groww style)
    ctx.fillStyle = '#8c8c8c';
    ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'left';
    
    for (let i = 0; i <= 5; i++) {
      const price = maxPrice - (i * priceRange / 5);
      const y = padding.top + (i * chartHeight / 5);
      ctx.fillText(`${price.toFixed(2)}`, padding.left + chartWidth + 8, y + 4);
    }

    // Draw current price line (Groww style)
    const lastCandle = chartData[chartData.length - 1];
    const currentPriceY = padding.top + (maxPrice - lastCandle.close) / priceRange * chartHeight;
    
    ctx.strokeStyle = lastCandle.close > lastCandle.open ? '#00d060' : '#ff4d4f';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(padding.left, currentPriceY);
    ctx.lineTo(padding.left + chartWidth, currentPriceY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Current price label (Groww style)
    const labelWidth = 60;
    ctx.fillStyle = lastCandle.close > lastCandle.open ? '#00d060' : '#ff4d4f';
    ctx.fillRect(padding.left + chartWidth + 5, currentPriceY - 8, labelWidth, 16);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(`${lastCandle.close.toFixed(2)}`, padding.left + chartWidth + 35, currentPriceY + 3);

    // Draw crosshair
    if (crosshair.visible && crosshair.candleIndex >= 0 && crosshair.candleIndex < chartData.length) {
      ctx.strokeStyle = '#999999';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      
      // Vertical line
      ctx.beginPath();
      ctx.moveTo(crosshair.x, padding.top);
      ctx.lineTo(crosshair.x, padding.top + chartHeight);
      ctx.stroke();
      
      // Horizontal line
      ctx.beginPath();
      ctx.moveTo(padding.left, crosshair.y);
      ctx.lineTo(padding.left + chartWidth, crosshair.y);
      ctx.stroke();
      
      ctx.setLineDash([]);
    }
  };

  const drawVolumeChart = () => {
    if (!volumeRef.current || !showVolumeChart) return;

    const canvas = volumeRef.current.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const padding = { left: 60, right: 80, top: 10, bottom: 10 };
    const chartWidth = canvas.width - padding.left - padding.right;
    const chartHeight = canvas.height - padding.top - padding.bottom;

    const maxVolume = Math.max(...chartData.map(d => d.volume));

    // Draw volume bars
    const barWidth = chartWidth / chartData.length * 0.8;
    
    chartData.forEach((candle, index) => {
      const x = padding.left + (index * chartWidth / chartData.length) + (chartWidth / chartData.length - barWidth) / 2;
      const barHeight = (candle.volume / maxVolume) * chartHeight;
      const y = padding.top + chartHeight - barHeight;
      
      const isGreen = candle.close > candle.open;
      ctx.fillStyle = isGreen ? '#00d060' : '#ff4d4f';
      ctx.globalAlpha = 0.6;
      ctx.fillRect(x, y, barWidth, barHeight);
      ctx.globalAlpha = 1.0;
    });

    // Volume labels
    ctx.fillStyle = '#8c8c8c';
    ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'left';
    
    const volumeLabels = [maxVolume, maxVolume * 0.5, 0];
    volumeLabels.forEach((vol, index) => {
      const y = padding.top + (index * chartHeight / 2);
      ctx.fillText(vol > 1000000 ? `${(vol/1000000).toFixed(1)}M` : `${(vol/1000).toFixed(0)}K`, padding.left + chartWidth + 8, y + 3);
    });
  };

  useEffect(() => {
    if (!chartRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = chartRef.current.offsetWidth;
    canvas.height = height - 80; // Leave space for volume
    canvas.style.width = '100%';
    canvas.style.height = `${height - 80}px`;
    canvas.style.cursor = 'crosshair';
    
    // Mouse move handler for crosshair
    canvas.onmousemove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Calculate which candle is being hovered
      const padding = 60;
      const chartWidth = canvas.width - 140;
      const candleIndex = Math.floor((x - padding) / (chartWidth / chartData.length));
      
      if (candleIndex >= 0 && candleIndex < chartData.length) {
        setCrosshair({ x, y, visible: true, candleIndex });
        setHoveredCandle(chartData[candleIndex]);
      }
    };
    
    canvas.onmouseleave = () => {
      setCrosshair(prev => ({ ...prev, visible: false }));
      setHoveredCandle(null);
    };
    
    chartRef.current.innerHTML = '';
    chartRef.current.appendChild(canvas);

    drawChart();
  }, [chartData, indicators, crosshair]);

  useEffect(() => {
    if (!volumeRef.current || !showVolumeChart) return;

    const canvas = document.createElement('canvas');
    canvas.width = volumeRef.current.offsetWidth;
    canvas.height = 80;
    canvas.style.width = '100%';
    canvas.style.height = '80px';
    
    volumeRef.current.innerHTML = '';
    volumeRef.current.appendChild(canvas);

    drawVolumeChart();
  }, [chartData, showVolumeChart]);

  const toggleIndicator = (indicatorId: string) => {
    setIndicators(prev => prev.map(ind => 
      ind.id === indicatorId ? { ...ind, visible: !ind.visible } : ind
    ));
  };

  const lastCandle = chartData[chartData.length - 1];
  const change = lastCandle.close - lastCandle.open;
  const changePercent = (change / lastCandle.open) * 100;

  return (
    <div className="w-full bg-white">
      {/* Header - Groww Style */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{symbol}</h2>
            <div className="flex items-center space-x-3 mt-1">
              <span className="text-2xl font-bold text-gray-900">₹{lastCandle.close.toFixed(2)}</span>
              <span className={`text-sm font-medium ${change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {change >= 0 ? '+' : ''}₹{change.toFixed(2)} ({changePercent.toFixed(2)}%)
              </span>
              {change >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Indicators
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Technical Indicators</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 max-h-80 overflow-y-auto">
                {indicators.map(indicator => (
                  <div key={indicator.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-3 h-3 rounded"
                        style={{ backgroundColor: indicator.color }}
                      />
                      <span className="text-sm">{indicator.name}</span>
                    </div>
                    <Switch
                      checked={indicator.visible}
                      onCheckedChange={() => toggleIndicator(indicator.id)}
                    />
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex">
        {/* Left Timeframe Sidebar - Groww Style */}
        <div className="w-16 bg-gray-50 border-r border-gray-100 flex flex-col py-4">
          {timeframes.map(tf => (
            <button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                selectedTimeframe === tf
                  ? 'text-blue-600 bg-blue-50 border-r-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        {/* Main Chart Area */}
        <div className="flex-1 relative">
          <div ref={chartRef} className="w-full" />
          
          {showVolumeChart && (
            <div ref={volumeRef} className="w-full border-t border-gray-100" />
          )}

          {/* OHLC Display - Groww Style */}
          {hoveredCandle && (
            <div className="absolute top-4 left-4 bg-white border border-gray-200 rounded-lg shadow-sm p-3 text-xs">
              <div className="space-y-1">
                <div className="text-gray-500">{hoveredCandle.time}</div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  <div>O: <span className="font-medium">₹{hoveredCandle.open.toFixed(2)}</span></div>
                  <div>H: <span className="font-medium">₹{hoveredCandle.high.toFixed(2)}</span></div>
                  <div>L: <span className="font-medium">₹{hoveredCandle.low.toFixed(2)}</span></div>
                  <div>C: <span className="font-medium">₹{hoveredCandle.close.toFixed(2)}</span></div>
                </div>
                <div className="pt-1 border-t border-gray-100">
                  Vol: <span className="font-medium">{hoveredCandle.volume.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Active Indicators Display */}
          {indicators.filter(ind => ind.visible).length > 0 && (
            <div className="absolute top-4 right-4 bg-white border border-gray-200 rounded-lg shadow-sm p-2">
              <div className="flex flex-wrap gap-2">
                {indicators.filter(ind => ind.visible).map(indicator => (
                  <div key={indicator.id} className="flex items-center space-x-1 text-xs">
                    <div 
                      className="w-2 h-2 rounded"
                      style={{ backgroundColor: indicator.color }}
                    />
                    <span className="text-gray-700">{indicator.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GrowwStyleChart;