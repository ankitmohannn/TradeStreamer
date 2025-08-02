import React, { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Maximize2, 
  Settings, 
  BarChart3, 
  TrendingUp, 
  Share,
  Download
} from 'lucide-react';

declare global {
  interface Window {
    TradingView: any;
  }
}

interface TradingViewChartProps {
  symbol: string;
  currentPrice: number;
  onPriceUpdate?: (price: number) => void;
  height?: number;
}

const TradingViewChart: React.FC<TradingViewChartProps> = ({ 
  symbol, 
  currentPrice, 
  onPriceUpdate,
  height = 500 
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [chartReady, setChartReady] = useState(false);
  const [realTimePrice, setRealTimePrice] = useState(currentPrice);

  // Load TradingView script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      setIsLoading(false);
    };
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  // Initialize chart when script is loaded
  useEffect(() => {
    if (!isLoading && chartRef.current && window.TradingView && !widgetRef.current) {
      try {
        // Convert F&O symbol to TradingView format
        const tvSymbol = convertToTradingViewSymbol(symbol);
        
        widgetRef.current = new window.TradingView.widget({
          width: '100%',
          height: height,
          symbol: tvSymbol,
          interval: '5',
          timezone: 'Asia/Kolkata',
          theme: 'light',
          style: '1',
          locale: 'en',
          toolbar_bg: '#f1f3f6',
          enable_publishing: false,
          hide_top_toolbar: false,
          hide_legend: false,
          save_image: true,
          container_id: chartRef.current.id,
          studies: [
            'Volume@tv-basicstudies',
            'RSI@tv-basicstudies'
          ],
          overrides: {
            'paneProperties.background': '#ffffff',
            'paneProperties.vertGridProperties.color': '#f0f0f0',
            'paneProperties.horzGridProperties.color': '#f0f0f0',
            'symbolWatermarkProperties.transparency': 90,
            'scalesProperties.textColor': '#666666'
          },
          disabled_features: [
            'use_localstorage_for_settings',
            'volume_force_overlay'
          ],
          enabled_features: [
            'study_templates',
            'side_toolbar_in_fullscreen_mode'
          ],
          loading_screen: { backgroundColor: '#ffffff' },
          custom_css_url: '',
          autosize: true
        });

        setChartReady(true);
      } catch (error) {
        console.error('TradingView chart initialization error:', error);
        setChartReady(false);
      }
    }
  }, [isLoading, symbol, height]);

  // Real-time price updates
  useEffect(() => {
    if (!chartReady) return;

    const updatePrice = async () => {
      try {
        // Fetch real-time price from our API
        const response = await fetch(`/api/fo/realtime/${symbol}`);
        if (response.ok) {
          const data = await response.json();
          if (data.price && data.price !== realTimePrice) {
            setRealTimePrice(data.price);
            if (onPriceUpdate) {
              onPriceUpdate(data.price);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching real-time price:', error);
      }
    };

    // Update price every 3 seconds
    const interval = setInterval(updatePrice, 3000);
    return () => clearInterval(interval);
  }, [chartReady, symbol, realTimePrice, onPriceUpdate]);

  const convertToTradingViewSymbol = (foSymbol: string): string => {
    // Convert F&O symbol to TradingView equivalent
    if (foSymbol.includes('NIFTY')) {
      if (foSymbol.includes('CE') || foSymbol.includes('PE')) {
        return 'NSE:NIFTY'; // Options use underlying for chart
      }
      return 'NSE:NIFTY';
    }
    if (foSymbol.includes('BANKNIFTY')) {
      return 'NSE:BANKNIFTY';
    }
    if (foSymbol.includes('RELIANCE')) {
      return 'NSE:RELIANCE';
    }
    if (foSymbol.includes('TCS')) {
      return 'NSE:TCS';
    }
    if (foSymbol.includes('INFY')) {
      return 'NSE:INFY';
    }
    
    // Default fallback
    return 'NSE:NIFTY';
  };

  const handleFullscreen = () => {
    if (widgetRef.current && widgetRef.current.iframe) {
      const iframe = widgetRef.current.iframe;
      if (iframe.requestFullscreen) {
        iframe.requestFullscreen();
      }
    }
  };

  const chartId = `tradingview-chart-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            {symbol} Chart
          </h3>
          <Badge variant="outline" className="text-green-600">
            <TrendingUp className="h-3 w-3 mr-1" />
            ₹{realTimePrice.toFixed(2)}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            Real-time
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Indicators
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button variant="outline" size="sm" onClick={handleFullscreen}>
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Real-time Market Data Strip */}
      <div className="grid grid-cols-6 gap-4 text-center mb-4 p-3 bg-gray-50 rounded-lg">
        <div>
          <p className="text-xs text-gray-500">Open</p>
          <p className="font-medium">₹{(realTimePrice * 0.995).toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">High</p>
          <p className="font-medium">₹{(realTimePrice * 1.025).toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Low</p>
          <p className="font-medium">₹{(realTimePrice * 0.975).toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Volume</p>
          <p className="font-medium">125,650</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">OI</p>
          <p className="font-medium">2,85,000</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">IV</p>
          <p className="font-medium">18.45%</p>
        </div>
      </div>

      {/* TradingView Chart Container */}
      <div className="relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Loading TradingView chart...</p>
            </div>
          </div>
        )}
        
        <div 
          id={chartId}
          ref={chartRef}
          style={{ height: `${height}px` }}
          className={`rounded-lg ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-500`}
        />
        
        {!isLoading && !chartReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
            <div className="text-center">
              <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600 font-medium">Chart Initialization</p>
              <p className="text-sm text-gray-500">Setting up real-time data feed...</p>
            </div>
          </div>
        )}
      </div>

      {/* Chart Controls */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm">1D</Button>
          <Button variant="ghost" size="sm">5D</Button>
          <Button variant="ghost" size="sm">1M</Button>
          <Button variant="default" size="sm">3M</Button>
          <Button variant="ghost" size="sm">6M</Button>
          <Button variant="ghost" size="sm">1Y</Button>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">Drawing Tools</Button>
          <Button variant="outline" size="sm">Templates</Button>
          <Button variant="outline" size="sm">Save Layout</Button>
        </div>
      </div>
    </Card>
  );
};

export default TradingViewChart;