import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, TrendingDown, Maximize2, RefreshCw } from 'lucide-react';

interface InteractiveTradingViewChartProps {
  symbol: string;
  height?: number;
  showControls?: boolean;
}

const InteractiveTradingViewChart = ({ 
  symbol, 
  height = 600, 
  showControls = true 
}: InteractiveTradingViewChartProps) => {
  const [selectedInterval, setSelectedInterval] = useState('1D');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Clean symbol for TradingView format
  const cleanSymbol = symbol.replace(/[^A-Z0-9]/g, '');
  const tradingViewSymbol = `NSE:${cleanSymbol}`;

  // TradingView chart URL with all interactive features enabled
  const getTradingViewUrl = () => {
    const baseUrl = 'https://s.tradingview.com/widgetembed/';
    const params = new URLSearchParams({
      frameElementId: 'tradingview_chart',
      symbol: tradingViewSymbol,
      interval: selectedInterval,
      hidesidetoolbar: '0',
      hiderollup: '0',
      hideideas: '1',
      symboledit: '0',
      saveimage: '1',
      toolbarbg: 'f1f3f6',
      studies: 'Volume@tv-basicstudies',
      theme: theme,
      style: '1', // Candlestick
      timezone: 'Asia/Kolkata',
      studies_overrides: '{}',
      overrides: '{}',
      enabled_features: '[]',
      disabled_features: '[]',
      locale: 'en',
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      utm_term: '',
      utm_content: ''
    });

    return `${baseUrl}?${params.toString()}`;
  };

  // Simulated stock data for header display
  const getStockData = (symbol: string) => {
    const basePrice = 1500 + Math.random() * 1000;
    const change = (Math.random() - 0.5) * 50;
    const changePercent = (change / basePrice) * 100;

    return {
      price: basePrice.toFixed(2),
      change: change.toFixed(2),
      changePercent: changePercent.toFixed(2),
      isPositive: change >= 0
    };
  };

  const stockData = getStockData(symbol);
  const intervals = ['1', '3', '5', '15', '30', '60', '240', '1D', '1W', '1M'];

  const refreshChart = () => {
    // Force iframe reload by changing the key
    const iframe = document.querySelector('#tradingview-iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className={`w-full ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
      <Card className="w-full h-full">
        {showControls && (
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{symbol}</h3>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="text-xl font-bold">₹{stockData.price}</span>
                    <Badge 
                      variant={stockData.isPositive ? 'default' : 'destructive'}
                      className="flex items-center"
                    >
                      {stockData.isPositive ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {stockData.isPositive ? '+' : ''}₹{stockData.change} ({stockData.changePercent}%)
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Select value={selectedInterval} onValueChange={setSelectedInterval}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {intervals.map(interval => (
                      <SelectItem key={interval} value={interval}>
                        {interval}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={theme} onValueChange={(value: 'light' | 'dark') => setTheme(value)}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshChart}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleFullscreen}
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>

                {isFullscreen && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsFullscreen(false)}
                  >
                    Exit Fullscreen
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
        )}
        
        <CardContent className="p-0">
          <div className="relative w-full" style={{ height: `${isFullscreen ? window.innerHeight - 100 : height}px` }}>
            <iframe
              id="tradingview-iframe"
              src={getTradingViewUrl()}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                margin: 0,
                padding: 0
              }}
              frameBorder="0"
              allowTransparency={true}
              scrolling="no"
              allowFullScreen={true}
              title={`${symbol} Trading Chart`}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InteractiveTradingViewChart;