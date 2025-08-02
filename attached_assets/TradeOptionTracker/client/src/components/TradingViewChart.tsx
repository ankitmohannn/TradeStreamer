import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, LineStyle, CrosshairMode } from 'lightweight-charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  BarChart3,
  Minus,
  Plus,
  Target,
  Layers,
  Settings,
  Eye,
  EyeOff,
  Maximize2,
  Volume2
} from 'lucide-react';

interface TradingViewChartProps {
  symbol: string;
  data?: any[];
  height?: number;
  showVolumeChart?: boolean;
  showToolbar?: boolean;
}

interface ChartData {
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface IndicatorConfig {
  id: string;
  name: string;
  visible: boolean;
  color: string;
  type: 'overlay' | 'separate';
}

const TradingViewChart = ({ 
  symbol, 
  data = [], 
  height = 500, 
  showVolumeChart = true,
  showToolbar = true 
}: TradingViewChartProps) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const candlestickSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);
  const indicatorSeriesRef = useRef<Map<string, any>>(new Map());
  
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [indicators, setIndicators] = useState<IndicatorConfig[]>([
    { id: 'sma20', name: 'SMA 20', visible: false, color: '#FF6B6B', type: 'overlay' },
    { id: 'sma50', name: 'SMA 50', visible: false, color: '#4ECDC4', type: 'overlay' },
    { id: 'ema20', name: 'EMA 20', visible: false, color: '#45B7D1', type: 'overlay' },
    { id: 'bb', name: 'Bollinger Bands', visible: false, color: '#96CEB4', type: 'overlay' },
    { id: 'rsi', name: 'RSI', visible: false, color: '#FFEAA7', type: 'separate' },
    { id: 'macd', name: 'MACD', visible: false, color: '#DDA0DD', type: 'separate' }
  ]);

  const timeframes = ['1m', '5m', '15m', '30m', '1H', '4H', '1D', '1W', '1M'];

  // Generate realistic OHLCV data
  const generateChartData = (timeframe: string): ChartData[] => {
    const periods = timeframe === '1D' ? 50 : timeframe === '1W' ? 100 : 200;
    const data: ChartData[] = [];
    let basePrice = 2850; // Starting price for the stock
    
    for (let i = periods; i >= 0; i--) {
      const date = new Date();
      if (timeframe === '1D' || timeframe === '1H' || timeframe === '30m') {
        date.setMinutes(date.getMinutes() - i * (timeframe === '1D' ? 15 : timeframe === '1H' ? 60 : 30));
      } else {
        date.setDate(date.getDate() - i);
      }
      
      // Generate realistic price movement
      const volatility = 0.02; // 2% volatility
      const trend = Math.sin(i / 20) * 0.001; // Long-term trend
      const randomMove = (Math.random() - 0.5) * volatility;
      
      const open = basePrice;
      const priceChange = basePrice * (trend + randomMove);
      const high = open + Math.abs(priceChange) + (Math.random() * basePrice * 0.01);
      const low = open - Math.abs(priceChange) - (Math.random() * basePrice * 0.01);
      const close = open + priceChange;
      
      // Ensure high is highest and low is lowest
      const actualHigh = Math.max(open, close, high);
      const actualLow = Math.min(open, close, low);
      
      const volume = Math.floor(100000 + Math.random() * 2000000);
      
      data.push({
        time: timeframe === '1D' || timeframe === '1H' || timeframe === '30m'
          ? date.getTime() / 1000 // Unix timestamp for intraday
          : date.toISOString().split('T')[0], // YYYY-MM-DD for daily+
        open: Number(open.toFixed(2)),
        high: Number(actualHigh.toFixed(2)),
        low: Number(actualLow.toFixed(2)),
        close: Number(close.toFixed(2)),
        volume: volume
      });
      
      basePrice = close; // Use close as next open
    }
    
    return data.sort((a, b) => {
      const timeA = typeof a.time === 'string' ? new Date(a.time).getTime() : a.time * 1000;
      const timeB = typeof b.time === 'string' ? new Date(b.time).getTime() : b.time * 1000;
      return timeA - timeB;
    });
  };

  const chartData = generateChartData(selectedTimeframe);

  // Calculate technical indicators
  const calculateSMA = (data: ChartData[], period: number) => {
    return data.map((item, index) => {
      if (index < period - 1) return { time: item.time, value: null };
      
      const sum = data.slice(index - period + 1, index + 1)
        .reduce((acc, curr) => acc + curr.close, 0);
      
      return {
        time: item.time,
        value: Number((sum / period).toFixed(2))
      };
    }).filter(item => item.value !== null);
  };

  const calculateEMA = (data: ChartData[], period: number) => {
    const multiplier = 2 / (period + 1);
    let ema = data[0].close;
    
    return data.map((item, index) => {
      if (index === 0) {
        return { time: item.time, value: Number(ema.toFixed(2)) };
      }
      
      ema = (item.close - ema) * multiplier + ema;
      return { time: item.time, value: Number(ema.toFixed(2)) };
    });
  };

  const calculateRSI = (data: ChartData[], period: number = 14) => {
    const changes = data.slice(1).map((item, index) => item.close - data[index].close);
    
    return data.map((item, index) => {
      if (index < period) return { time: item.time, value: 50 };
      
      const recentChanges = changes.slice(index - period, index);
      const gains = recentChanges.filter(change => change > 0);
      const losses = recentChanges.filter(change => change < 0).map(loss => Math.abs(loss));
      
      const avgGain = gains.length > 0 ? gains.reduce((sum, gain) => sum + gain, 0) / period : 0;
      const avgLoss = losses.length > 0 ? losses.reduce((sum, loss) => sum + loss, 0) / period : 0;
      
      if (avgLoss === 0) return { time: item.time, value: 100 };
      
      const rs = avgGain / avgLoss;
      const rsi = 100 - (100 / (1 + rs));
      
      return { time: item.time, value: Number(rsi.toFixed(2)) };
    });
  };

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create main chart
    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: height - (showVolumeChart ? 120 : 0),
      layout: {
        background: { color: '#ffffff' },
        textColor: '#333333',
        fontSize: 12,
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      },
      grid: {
        vertLines: {
          color: '#f0f0f0',
          style: LineStyle.Solid,
        },
        horzLines: {
          color: '#f0f0f0',
          style: LineStyle.Solid,
        },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: '#9B7DFF',
          width: 1,
          style: LineStyle.Solid,
        },
        horzLine: {
          color: '#9B7DFF',
          width: 1,
          style: LineStyle.Solid,
        },
      },
      rightPriceScale: {
        borderColor: '#e0e0e0',
        borderVisible: true,
      },
      timeScale: {
        borderColor: '#e0e0e0',
        borderVisible: true,
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    });

    chartRef.current = chart;

    // Add candlestick series
    const candlestickSeries = (chart as any).addCandlestickSeries({
      upColor: '#00C851',
      downColor: '#FF4444',
      borderDownColor: '#FF4444',
      borderUpColor: '#00C851',
      wickDownColor: '#FF4444',
      wickUpColor: '#00C851',
      borderVisible: false,
      wickVisible: true,
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.01,
      },
    });

    candlestickSeriesRef.current = candlestickSeries;
    candlestickSeries.setData(chartData);

    // Add volume series if enabled
    if (showVolumeChart) {
      const volumeSeries = (chart as any).addHistogramSeries({
        color: '#26a69a',
        priceFormat: {
          type: 'volume',
        },
        priceScaleId: 'volume',
        scaleMargins: {
          top: 0.8,
          bottom: 0,
        },
      });

      volumeSeriesRef.current = volumeSeries;
      
      const volumeData = chartData.map(item => ({
        time: item.time,
        value: item.volume,
        color: item.close >= item.open ? '#26a69a' : '#ef5350'
      }));
      
      volumeSeries.setData(volumeData);

      // Configure volume price scale
      chart.priceScale('volume').applyOptions({
        scaleMargins: {
          top: 0.8,
          bottom: 0,
        },
      });
    }

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [chartData, height, showVolumeChart]);

  // Update indicators
  useEffect(() => {
    if (!chartRef.current) return;

    // Clear existing indicators
    indicatorSeriesRef.current.forEach((series, id) => {
      chartRef.current.removeSeries(series);
    });
    indicatorSeriesRef.current.clear();

    // Add visible indicators
    indicators.filter(ind => ind.visible).forEach(indicator => {
      let indicatorData: any[] = [];
      let series: any;

      switch (indicator.id) {
        case 'sma20':
          indicatorData = calculateSMA(chartData, 20);
          series = (chartRef.current as any).addLineSeries({
            color: indicator.color,
            lineWidth: 2,
            lineStyle: LineStyle.Solid,
            title: indicator.name,
          });
          break;
        case 'sma50':
          indicatorData = calculateSMA(chartData, 50);
          series = (chartRef.current as any).addLineSeries({
            color: indicator.color,
            lineWidth: 2,
            lineStyle: LineStyle.Solid,
            title: indicator.name,
          });
          break;
        case 'ema20':
          indicatorData = calculateEMA(chartData, 20);
          series = (chartRef.current as any).addLineSeries({
            color: indicator.color,
            lineWidth: 2,
            lineStyle: LineStyle.Solid,
            title: indicator.name,
          });
          break;
        case 'rsi':
          indicatorData = calculateRSI(chartData);
          series = (chartRef.current as any).addLineSeries({
            color: indicator.color,
            lineWidth: 2,
            lineStyle: LineStyle.Solid,
            title: indicator.name,
            priceScaleId: 'rsi',
          });
          
          // Configure RSI scale
          chartRef.current.priceScale('rsi').applyOptions({
            scaleMargins: {
              top: 0.1,
              bottom: 0.1,
            },
            autoScale: false,
            mode: 0,
            invertScale: false,
            alignLabels: true,
            borderVisible: false,
            borderColor: '#555ffd',
            textColor: '#b2b5be',
          });
          break;
        default:
          return;
      }

      if (series && indicatorData.length > 0) {
        series.setData(indicatorData);
        indicatorSeriesRef.current.set(indicator.id, series);
      }
    });
  }, [indicators, chartData]);

  const toggleIndicator = (indicatorId: string) => {
    setIndicators(prev => prev.map(ind => ({
      ...ind,
      visible: ind.id === indicatorId ? !ind.visible : ind.visible
    })));
  };

  const currentPrice = chartData.length > 0 ? chartData[chartData.length - 1] : null;
  const priceChange = currentPrice && chartData.length > 1 ? 
    currentPrice.close - chartData[chartData.length - 2].close : 0;
  const priceChangePercent = currentPrice && chartData.length > 1 ? 
    (priceChange / chartData[chartData.length - 2].close) * 100 : 0;

  return (
    <div className="space-y-4">
      {showToolbar && (
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              <span className="font-semibold text-gray-900">{symbol}</span>
              {currentPrice && (
                <>
                  <span className="text-xl font-bold text-gray-900">
                    ₹{currentPrice.close.toLocaleString()}
                  </span>
                  <Badge variant={priceChange >= 0 ? "default" : "destructive"}>
                    {priceChange >= 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {priceChange >= 0 ? '+' : ''}₹{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
                  </Badge>
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timeframes.map(tf => (
                  <SelectItem key={tf} value={tf}>{tf}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Separator orientation="vertical" className="h-6" />
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Chart */}
        <div className="lg:col-span-3">
          <Card className={isFullscreen ? 'fixed inset-4 z-50' : ''}>
            <CardContent className="p-4">
              <div 
                ref={chartContainerRef}
                style={{ height: isFullscreen ? 'calc(100vh - 200px)' : height }}
                className="w-full"
              />
            </CardContent>
          </Card>
        </div>

        {/* Indicators Panel */}
        {!isFullscreen && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center">
                  <Layers className="h-4 w-4 mr-2" />
                  Technical Indicators
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {indicators.map(indicator => (
                  <div key={indicator.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: indicator.color }}
                      />
                      <span className="text-sm font-medium">{indicator.name}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleIndicator(indicator.id)}
                      className="p-1"
                    >
                      {indicator.visible ? (
                        <Eye className="h-4 w-4 text-blue-600" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {currentPrice && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Price Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Open</span>
                    <span className="font-medium">₹{currentPrice.open.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">High</span>
                    <span className="font-medium text-green-600">₹{currentPrice.high.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Low</span>
                    <span className="font-medium text-red-600">₹{currentPrice.low.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Close</span>
                    <span className="font-medium">₹{currentPrice.close.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-gray-600">Volume</span>
                    <span className="font-medium">{currentPrice.volume.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingViewChart;