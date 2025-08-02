import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  BarChart3,
  Settings,
  Plus,
  Eye,
  EyeOff,
  Maximize2,
  Volume2,
  LineChart,
  TrendingDownIcon,
  Zap,
  Target,
  Layers
} from 'lucide-react';

interface InteractiveAdvancedChartProps {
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

interface Indicator {
  id: string;
  name: string;
  type: 'overlay' | 'oscillator';
  visible: boolean;
  color: string;
  period?: number;
  parameters?: { [key: string]: number };
}

const InteractiveAdvancedChart = ({ 
  symbol, 
  height = 500, 
  showVolumeChart = true, 
  showToolbar = true 
}: InteractiveAdvancedChartProps) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const oscillatorRef = useRef<HTMLDivElement>(null);
  const [timeframe, setTimeframe] = useState('1D');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [crosshair, setCrosshair] = useState({ x: 0, y: 0, visible: false });
  const [selectedCandle, setSelectedCandle] = useState<CandleData | null>(null);

  const [indicators, setIndicators] = useState<Indicator[]>([
    { id: 'sma20', name: 'SMA 20', type: 'overlay', visible: true, color: '#3b82f6', period: 20 },
    { id: 'sma50', name: 'SMA 50', type: 'overlay', visible: false, color: '#f59e0b', period: 50 },
    { id: 'ema20', name: 'EMA 20', type: 'overlay', visible: false, color: '#10b981', period: 20 },
    { id: 'bb', name: 'Bollinger Bands', type: 'overlay', visible: false, color: '#8b5cf6', period: 20 },
    { id: 'rsi', name: 'RSI', type: 'oscillator', visible: false, color: '#ef4444', period: 14 },
    { id: 'macd', name: 'MACD', type: 'oscillator', visible: false, color: '#06b6d4', period: 12 },
    { id: 'stochastic', name: 'Stochastic', type: 'oscillator', visible: false, color: '#d946ef', period: 14 }
  ]);

  // Generate realistic OHLCV data
  const generateChartData = (): CandleData[] => {
    const data: CandleData[] = [];
    let basePrice = 2500 + Math.random() * 1000;
    
    for (let i = 0; i < 200; i++) {
      const time = new Date(Date.now() - (199 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const volatility = 0.02;
      const trend = Math.sin(i * 0.05) * 0.001;
      
      const open = basePrice;
      const change = (Math.random() - 0.5) * volatility + trend;
      const close = open * (1 + change);
      
      const high = Math.max(open, close) * (1 + Math.random() * 0.015);
      const low = Math.min(open, close) * (1 - Math.random() * 0.015);
      
      const volume = Math.floor(Math.random() * 2000000) + 500000;
      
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

  // Calculate technical indicators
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

  const calculateEMA = (data: CandleData[], period: number): number[] => {
    const ema: number[] = [];
    const multiplier = 2 / (period + 1);
    
    for (let i = 0; i < data.length; i++) {
      if (i === 0) {
        ema.push(data[i].close);
      } else {
        ema.push((data[i].close * multiplier) + (ema[i - 1] * (1 - multiplier)));
      }
    }
    return ema;
  };

  const calculateRSI = (data: CandleData[], period: number): number[] => {
    const rsi: number[] = [];
    const gains: number[] = [];
    const losses: number[] = [];
    
    for (let i = 1; i < data.length; i++) {
      const change = data[i].close - data[i - 1].close;
      gains.push(change > 0 ? change : 0);
      losses.push(change < 0 ? Math.abs(change) : 0);
    }
    
    for (let i = 0; i < data.length; i++) {
      if (i < period) {
        rsi.push(NaN);
      } else {
        const avgGain = gains.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
        const avgLoss = losses.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
        const rs = avgGain / avgLoss;
        rsi.push(100 - (100 / (1 + rs)));
      }
    }
    
    return rsi;
  };

  const calculateBollingerBands = (data: CandleData[], period: number): { upper: number[], middle: number[], lower: number[] } => {
    const sma = calculateSMA(data, period);
    const upper: number[] = [];
    const lower: number[] = [];
    
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) {
        upper.push(NaN);
        lower.push(NaN);
      } else {
        const slice = data.slice(i - period + 1, i + 1);
        const variance = slice.reduce((acc, d) => acc + Math.pow(d.close - sma[i], 2), 0) / period;
        const stdDev = Math.sqrt(variance);
        upper.push(sma[i] + (stdDev * 2));
        lower.push(sma[i] - (stdDev * 2));
      }
    }
    
    return { upper, middle: sma, lower };
  };

  const drawChart = () => {
    if (!chartRef.current) return;

    const canvas = chartRef.current.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const padding = 60;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;

    // Find min/max values
    const prices = chartData.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;

    // Draw background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 10; i++) {
      const y = padding + (i * chartHeight / 10);
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(padding + chartWidth, y);
      ctx.stroke();
    }

    for (let i = 0; i <= 10; i++) {
      const x = padding + (i * chartWidth / 10);
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, padding + chartHeight);
      ctx.stroke();
    }

    // Draw candlesticks
    const candleWidth = Math.max(2, chartWidth / chartData.length * 0.7);
    const visibleData = chartData.slice(-100); // Show last 100 candles
    
    visibleData.forEach((candle, index) => {
      const x = padding + (index * chartWidth / visibleData.length) + (chartWidth / visibleData.length - candleWidth) / 2;
      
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
      
      if (bodyHeight < 2) {
        ctx.fillRect(x, bodyTop, candleWidth, 2);
      } else {
        ctx.fillRect(x, bodyTop, candleWidth, bodyHeight);
      }
    });

    // Draw active indicators
    indicators.forEach(indicator => {
      if (!indicator.visible) return;
      
      if (indicator.type === 'overlay') {
        ctx.strokeStyle = indicator.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        let indicatorData: number[] = [];
        
        switch (indicator.id) {
          case 'sma20':
          case 'sma50':
            indicatorData = calculateSMA(chartData, indicator.period!);
            break;
          case 'ema20':
            indicatorData = calculateEMA(chartData, indicator.period!);
            break;
          case 'bb':
            const bb = calculateBollingerBands(chartData, indicator.period!);
            // Draw upper and lower bands
            [bb.upper, bb.lower].forEach((bandData, bandIndex) => {
              ctx.beginPath();
              ctx.strokeStyle = indicator.color;
              ctx.globalAlpha = 0.5;
              
              visibleData.forEach((_, index) => {
                const dataIndex = chartData.length - visibleData.length + index;
                const value = bandData[dataIndex];
                if (isNaN(value)) return;
                
                const x = padding + (index * chartWidth / visibleData.length) + chartWidth / visibleData.length / 2;
                const y = padding + (maxPrice - value) / priceRange * chartHeight;
                
                if (index === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              });
              
              ctx.stroke();
              ctx.globalAlpha = 1;
            });
            return;
        }
        
        const visibleIndicatorData = indicatorData.slice(-visibleData.length);
        
        visibleIndicatorData.forEach((value, index) => {
          if (isNaN(value)) return;
          
          const x = padding + (index * chartWidth / visibleData.length) + chartWidth / visibleData.length / 2;
          const y = padding + (maxPrice - value) / priceRange * chartHeight;
          
          if (index === 0 || isNaN(visibleIndicatorData[index - 1])) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });
        
        ctx.stroke();
      }
    });

    // Draw price labels
    ctx.fillStyle = '#64748b';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    
    for (let i = 0; i <= 10; i++) {
      const price = maxPrice - (i * priceRange / 10);
      const y = padding + (i * chartHeight / 10);
      ctx.fillText(`₹${price.toFixed(2)}`, padding - 10, y + 4);
    }

    // Draw current price line
    const lastCandle = visibleData[visibleData.length - 1];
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
    ctx.fillRect(padding + chartWidth + 5, currentPriceY - 10, 80, 20);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px Arial';
    ctx.fillText(`₹${lastCandle.close.toFixed(2)}`, padding + chartWidth + 45, currentPriceY + 4);

    // Draw crosshair if visible
    if (crosshair.visible) {
      ctx.strokeStyle = '#6b7280';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      
      // Vertical line
      ctx.beginPath();
      ctx.moveTo(crosshair.x, padding);
      ctx.lineTo(crosshair.x, padding + chartHeight);
      ctx.stroke();
      
      // Horizontal line
      ctx.beginPath();
      ctx.moveTo(padding, crosshair.y);
      ctx.lineTo(padding + chartWidth, crosshair.y);
      ctx.stroke();
      
      ctx.setLineDash([]);
    }
  };

  const drawOscillators = () => {
    if (!oscillatorRef.current) return;
    
    const oscillatorIndicators = indicators.filter(ind => ind.visible && ind.type === 'oscillator');
    if (oscillatorIndicators.length === 0) return;

    const canvas = oscillatorRef.current.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const padding = 60;
    const chartWidth = canvas.width - padding * 2;
    const oscillatorHeight = canvas.height / oscillatorIndicators.length;

    oscillatorIndicators.forEach((indicator, oscIndex) => {
      const yOffset = oscIndex * oscillatorHeight;
      const oscHeight = oscillatorHeight - 20;
      
      // Draw background
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, yOffset, canvas.width, oscillatorHeight);
      
      // Draw border
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(padding, yOffset + 10, chartWidth, oscHeight);

      let indicatorData: number[] = [];
      let minValue = 0;
      let maxValue = 100;
      
      switch (indicator.id) {
        case 'rsi':
          indicatorData = calculateRSI(chartData, indicator.period!);
          minValue = 0;
          maxValue = 100;
          
          // Draw RSI levels
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1;
          [30, 70].forEach(level => {
            const y = yOffset + 10 + (100 - level) / 100 * oscHeight;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(padding + chartWidth, y);
            ctx.stroke();
          });
          break;
        case 'macd':
          // Simplified MACD calculation
          const ema12 = calculateEMA(chartData, 12);
          const ema26 = calculateEMA(chartData, 26);
          indicatorData = ema12.map((val, i) => val - ema26[i]);
          minValue = Math.min(...indicatorData.filter(v => !isNaN(v)));
          maxValue = Math.max(...indicatorData.filter(v => !isNaN(v)));
          break;
        case 'stochastic':
          // Simplified Stochastic calculation
          indicatorData = chartData.map((_, i) => {
            if (i < 14) return NaN;
            const slice = chartData.slice(i - 13, i + 1);
            const lowest = Math.min(...slice.map(d => d.low));
            const highest = Math.max(...slice.map(d => d.high));
            return ((chartData[i].close - lowest) / (highest - lowest)) * 100;
          });
          minValue = 0;
          maxValue = 100;
          break;
      }
      
      // Draw indicator line
      ctx.strokeStyle = indicator.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      const visibleData = indicatorData.slice(-100);
      
      visibleData.forEach((value, index) => {
        if (isNaN(value)) return;
        
        const x = padding + (index * chartWidth / visibleData.length) + chartWidth / visibleData.length / 2;
        const y = yOffset + 10 + (maxValue - value) / (maxValue - minValue) * oscHeight;
        
        if (index === 0 || isNaN(visibleData[index - 1])) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      
      ctx.stroke();
      
      // Draw indicator name
      ctx.fillStyle = indicator.color;
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(indicator.name, padding + 10, yOffset + 25);
      
      // Draw current value
      const currentValue = indicatorData[indicatorData.length - 1];
      if (!isNaN(currentValue)) {
        ctx.fillText(`${currentValue.toFixed(2)}`, padding + 100, yOffset + 25);
      }
    });
  };

  useEffect(() => {
    if (!chartRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = chartRef.current.offsetWidth;
    canvas.height = height;
    canvas.style.width = '100%';
    canvas.style.height = `${height}px`;
    canvas.style.cursor = 'crosshair';
    
    // Mouse move handler for crosshair
    canvas.onmousemove = (e) => {
      const rect = canvas.getBoundingClientRect();
      setCrosshair({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        visible: true
      });
    };
    
    canvas.onmouseleave = () => {
      setCrosshair(prev => ({ ...prev, visible: false }));
    };
    
    chartRef.current.innerHTML = '';
    chartRef.current.appendChild(canvas);

    drawChart();
  }, [symbol, height, indicators, chartData, crosshair]);

  useEffect(() => {
    const oscillatorIndicators = indicators.filter(ind => ind.visible && ind.type === 'oscillator');
    
    if (oscillatorIndicators.length > 0 && oscillatorRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = oscillatorRef.current.offsetWidth;
      canvas.height = 150 * oscillatorIndicators.length;
      canvas.style.width = '100%';
      canvas.style.height = `${150 * oscillatorIndicators.length}px`;
      
      oscillatorRef.current.innerHTML = '';
      oscillatorRef.current.appendChild(canvas);
      
      drawOscillators();
    }
  }, [indicators, chartData]);

  const toggleIndicator = (indicatorId: string) => {
    setIndicators(prev => prev.map(ind => 
      ind.id === indicatorId ? { ...ind, visible: !ind.visible } : ind
    ));
  };

  const addCustomIndicator = (name: string, type: 'overlay' | 'oscillator', period: number) => {
    const newIndicator: Indicator = {
      id: `custom_${Date.now()}`,
      name,
      type,
      visible: true,
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
      period
    };
    setIndicators(prev => [...prev, newIndicator]);
  };

  const lastCandle = chartData[chartData.length - 1];
  const change = lastCandle.close - lastCandle.open;
  const changePercent = (change / lastCandle.open) * 100;

  const oscillatorIndicators = indicators.filter(ind => ind.visible && ind.type === 'oscillator');

  return (
    <div className="w-full space-y-4">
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
                    <SelectItem value="1m">1m</SelectItem>
                    <SelectItem value="5m">5m</SelectItem>
                    <SelectItem value="15m">15m</SelectItem>
                    <SelectItem value="1H">1H</SelectItem>
                    <SelectItem value="1D">1D</SelectItem>
                    <SelectItem value="1W">1W</SelectItem>
                  </SelectContent>
                </Select>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4 mr-2" />
                      Indicators
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Technical Indicators</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {indicators.map(indicator => (
                        <div key={indicator.id} className="flex items-center justify-between space-x-3">
                          <div className="flex items-center space-x-3">
                            <div 
                              className="w-4 h-4 rounded"
                              style={{ backgroundColor: indicator.color }}
                            />
                            <span className="text-sm font-medium">{indicator.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {indicator.type}
                            </Badge>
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
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
          
          {/* Active indicators display */}
          <div className="flex flex-wrap gap-2 mt-3">
            {indicators.filter(ind => ind.visible).map(indicator => (
              <Badge 
                key={indicator.id} 
                variant="secondary" 
                className="flex items-center space-x-1"
                style={{ borderColor: indicator.color, color: indicator.color }}
              >
                <Eye className="h-3 w-3" />
                <span>{indicator.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => toggleIndicator(indicator.id)}
                >
                  <EyeOff className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        </CardHeader>
        
        <CardContent>
          <div ref={chartRef} className="w-full" style={{ height: `${height}px` }} />
          
          {oscillatorIndicators.length > 0 && (
            <div ref={oscillatorRef} className="w-full mt-4" />
          )}
          
          {showVolumeChart && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600 flex items-center">
                  <Volume2 className="h-4 w-4 mr-1" />
                  Volume
                </span>
                <span className="text-sm text-gray-500">
                  {lastCandle.volume.toLocaleString()} shares
                </span>
              </div>
              <div className="h-20 flex items-end space-x-1">
                {chartData.slice(-50).map((candle, index) => {
                  const maxVolume = Math.max(...chartData.slice(-50).map(d => d.volume));
                  const height = (candle.volume / maxVolume) * 75;
                  const isGreen = candle.close > candle.open;
                  
                  return (
                    <div
                      key={index}
                      className={`flex-1 ${isGreen ? 'bg-green-500' : 'bg-red-500'} opacity-60 hover:opacity-80 transition-opacity`}
                      style={{ height: `${height}px` }}
                      title={`Volume: ${candle.volume.toLocaleString()}`}
                    />
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Crosshair info display */}
          {crosshair.visible && selectedCandle && (
            <div className="absolute top-4 right-4 bg-white border rounded-lg p-3 shadow-lg">
              <div className="text-xs space-y-1">
                <div className="font-medium">{selectedCandle.time}</div>
                <div>O: ₹{selectedCandle.open.toFixed(2)}</div>
                <div>H: ₹{selectedCandle.high.toFixed(2)}</div>
                <div>L: ₹{selectedCandle.low.toFixed(2)}</div>
                <div>C: ₹{selectedCandle.close.toFixed(2)}</div>
                <div>V: {selectedCandle.volume.toLocaleString()}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InteractiveAdvancedChart;