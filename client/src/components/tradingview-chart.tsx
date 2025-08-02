import { useEffect, useRef, useState } from 'react';

interface TradingViewChartProps {
  symbol: string;
  interval?: string;
  theme?: 'light' | 'dark';
  height?: number;
  width?: number;
}

declare global {
  interface Window {
    TradingView: any;
  }
}

export default function TradingViewChart({ 
  symbol, 
  interval = "D",
  theme = "light",
  height = 400,
  width = 980
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const [containerId] = useState(() => `tradingview_${Date.now()}`);
  const [isLoading, setIsLoading] = useState(true);

  // Map our symbols to TradingView symbols
  const getSymbolMapping = (symbol: string) => {
    const mapping: Record<string, string> = {
      'NIFTY50': 'NSE:NIFTY',
      'BANKNIFTY': 'NSE:BANKNIFTY',
      'SENSEX': 'BSE:SENSEX',
      'GOLD': 'COMEX:GC1!',
      'BITCOIN': 'COINBASE:BTCUSD',
      'CRUDEOIL': 'NYMEX:CL1!'
    };
    return mapping[symbol] || 'NSE:NIFTY';
  };

  // Clean symbol for TradingView format
  const cleanSymbol = symbol.replace(/[^A-Z0-9]/g, '');
  const tradingViewSymbol = getSymbolMapping(symbol);

  // Load TradingView embedded widget script
  useEffect(() => {
    const loadTradingViewScript = () => {
      return new Promise<void>((resolve) => {
        if (window.TradingView) {
          resolve();
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
        script.async = true;
        script.onload = () => resolve();
        document.head.appendChild(script);
      });
    };

    loadTradingViewScript().then(() => {
      setIsLoading(false);
    });
  }, []);

  // Initialize embedded widget when script is loaded
  useEffect(() => {
    if (isLoading || !containerRef.current) {
      return;
    }

    const initializeWidget = async () => {
      if (!containerRef.current) return;

      // Clear any existing widget
      if (widgetRef.current) {
        widgetRef.current = null;
      }
      
      containerRef.current.innerHTML = '';

      // Create TradingView embedded widget
      const widgetConfig = {
        autosize: true,
        symbol: tradingViewSymbol,
        interval: interval,
        timezone: "Asia/Kolkata",
        theme: theme,
        style: "1", // Candlestick
        locale: "en",
        toolbar_bg: "#f1f3f6",
        enable_publishing: false,
        withdateranges: true,
        range: "YTD",
        hide_side_toolbar: false,
        allow_symbol_change: false,
        details: true,
        hotlist: true,
        calendar: true,
        studies: [
          "Volume@tv-basicstudies",
          "MASimple@tv-basicstudies",
          "RSI@tv-basicstudies"
        ],
        container_id: containerId
      };

      const widgetDiv = document.createElement('div');
      widgetDiv.id = widgetConfig.container_id;
      widgetDiv.style.height = `${height}px`;
      widgetDiv.style.width = '100%';
      
      containerRef.current.appendChild(widgetDiv);

      // Initialize TradingView embedded widget
      if (window.TradingView) {
        widgetRef.current = new window.TradingView.widget({
          ...widgetConfig,
          container_id: widgetConfig.container_id
        });
      }
    };

    initializeWidget();
  }, [isLoading, symbol, interval, theme, height, tradingViewSymbol, containerId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (widgetRef.current && typeof widgetRef.current.remove === 'function') {
        widgetRef.current.remove();
      }
    };
  }, []);

  return (
    <div className="w-full overflow-hidden">
      {isLoading && (
        <div className="flex items-center justify-center bg-slate-50 rounded-lg" style={{ height: `${height}px` }}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-slate-600">Loading TradingView chart...</p>
          </div>
        </div>
      )}
      <div 
        ref={containerRef} 
        className={`w-full ${isLoading ? 'hidden' : ''}`}
        style={{ height: `${height}px` }}
      />
    </div>
  );
}