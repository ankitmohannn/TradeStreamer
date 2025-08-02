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
  interval = "15",
  theme = "light",
  height = 400,
  width = 980
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const [containerId] = useState(() => `tradingview_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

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

  // Load TradingView script once
  useEffect(() => {
    const loadTradingViewScript = () => {
      return new Promise<void>((resolve, reject) => {
        if (window.TradingView) {
          setIsScriptLoaded(true);
          resolve();
          return;
        }

        const existingScript = document.querySelector('script[src="https://s3.tradingview.com/tv.js"]');
        if (existingScript) {
          setIsScriptLoaded(true);
          resolve();
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/tv.js';
        script.onload = () => {
          setIsScriptLoaded(true);
          resolve();
        };
        script.onerror = () => reject(new Error('Failed to load TradingView script'));
        document.head.appendChild(script);
      });
    };

    loadTradingViewScript().catch(console.error);
  }, []);

  // Create/update chart when script is loaded or props change
  useEffect(() => {
    if (!isScriptLoaded || !window.TradingView || !containerRef.current) {
      return;
    }

    // Cleanup previous widget
    if (widgetRef.current && typeof widgetRef.current.remove === 'function') {
      try {
        widgetRef.current.remove();
      } catch (error) {
        console.warn('Error removing TradingView widget:', error);
      }
    }

    // Clear container
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    // Create new widget with delay to prevent conflicts
    const timer = setTimeout(() => {
      try {
        if (containerRef.current && window.TradingView) {
          widgetRef.current = new window.TradingView.widget({
            container_id: containerId,
            width: width,
            height: height,
            symbol: getSymbolMapping(symbol),
            interval: interval,
            timezone: "Asia/Kolkata",
            theme: theme,
            style: "1",
            locale: "en",
            toolbar_bg: "#f1f3f6",
            enable_publishing: false,
            hide_top_toolbar: false,
            hide_legend: false,
            save_image: false,
            details: true,
            hotlist: true,
            calendar: false,
            studies: [
              "MASimple@tv-basicstudies",
              "RSI@tv-basicstudies"
            ],
            show_popup_button: true,
            popup_width: "1000",
            popup_height: "650",
            allow_symbol_change: false,
            watchlist: [
              "NSE:NIFTY",
              "NSE:BANKNIFTY", 
              "BSE:SENSEX",
              "COMEX:GC1!",
              "COINBASE:BTCUSD",
              "NYMEX:CL1!"
            ]
          });
        }
      } catch (error) {
        console.error('Error creating TradingView widget:', error);
      }
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [isScriptLoaded, symbol, interval, theme, height, width, containerId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (widgetRef.current && typeof widgetRef.current.remove === 'function') {
        try {
          widgetRef.current.remove();
        } catch (error) {
          console.warn('Error cleaning up TradingView widget:', error);
        }
      }
    };
  }, []);

  return (
    <div className="w-full">
      {!isScriptLoaded && (
        <div className="flex items-center justify-center h-96 bg-slate-50 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-slate-600">Loading TradingView chart...</p>
          </div>
        </div>
      )}
      <div 
        ref={containerRef}
        id={containerId}
        className={`w-full ${!isScriptLoaded ? 'hidden' : ''}`}
        style={{ minHeight: height }}
      />
    </div>
  );
}