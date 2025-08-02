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
  const [containerId] = useState(() => `tradingview_${Math.random().toString(36).substr(2, 9)}`);
  const [isLoading, setIsLoading] = useState(true);
  const [chartReady, setChartReady] = useState(false);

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

  // Load TradingView script
  useEffect(() => {
    const loadTradingViewScript = () => {
      return new Promise<void>((resolve) => {
        if (window.TradingView) {
          resolve();
          return;
        }

        // Check if script already exists
        const existingScript = document.querySelector('script[src="https://s3.tradingview.com/tv.js"]');
        if (existingScript) {
          // If script exists but TradingView isn't available yet, wait for it
          const checkTradingView = () => {
            if (window.TradingView) {
              resolve();
            } else {
              setTimeout(checkTradingView, 100);
            }
          };
          checkTradingView();
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/tv.js';
        script.async = true;
        script.onload = () => {
          resolve();
        };
        script.onerror = () => {
          console.error('Failed to load TradingView script');
          resolve(); // Still resolve to avoid hanging
        };
        document.head.appendChild(script);
      });
    };

    const initializeScript = async () => {
      await loadTradingViewScript();
      setIsLoading(false);
    };

    initializeScript();
  }, []);

  // Initialize chart when script is loaded
  useEffect(() => {
    if (isLoading || !containerRef.current || !window.TradingView) {
      return;
    }

    const initializeWidget = async () => {
      try {
        // Clear any existing widget
        if (widgetRef.current) {
          if (typeof widgetRef.current.remove === 'function') {
            widgetRef.current.remove();
          }
          widgetRef.current = null;
        }
        
        // Clear container
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }

        // Create widget div
        const widgetDiv = document.createElement('div');
        widgetDiv.id = containerId;
        widgetDiv.style.height = `${height}px`;
        widgetDiv.style.width = '100%';
        
        if (containerRef.current) {
          containerRef.current.appendChild(widgetDiv);
        }

        // Small delay to ensure DOM is ready
        await new Promise(resolve => setTimeout(resolve, 100));

        // Create TradingView widget
        widgetRef.current = new window.TradingView.widget({
          container_id: containerId,
          width: width,
          height: height,
          symbol: getSymbolMapping(symbol),
          interval: interval,
          timezone: "Asia/Kolkata",
          theme: theme,
          style: "1", // Candlestick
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
            "Volume@tv-basicstudies",
            "MASimple@tv-basicstudies",
            "RSI@tv-basicstudies"
          ],
          show_popup_button: false,
          allow_symbol_change: false,
          disabled_features: [
            'use_localstorage_for_settings',
            'volume_force_overlay'
          ],
          enabled_features: [
            'study_templates'
          ],
          loading_screen: { backgroundColor: '#ffffff' },
          overrides: {
            'paneProperties.background': '#ffffff',
            'paneProperties.vertGridProperties.color': '#f0f0f0',
            'paneProperties.horzGridProperties.color': '#f0f0f0',
            'symbolWatermarkProperties.transparency': 90,
            'scalesProperties.textColor': '#666666'
          },
          autosize: true
        });

        setChartReady(true);
      } catch (error) {
        console.error('TradingView chart initialization error:', error);
        setChartReady(false);
      }
    };

    initializeWidget();
  }, [isLoading, symbol, interval, theme, height, width, containerId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (widgetRef.current) {
        try {
          if (typeof widgetRef.current.remove === 'function') {
            widgetRef.current.remove();
          }
        } catch (error) {
          console.warn('Error cleaning up TradingView widget:', error);
        }
        widgetRef.current = null;
      }
    };
  }, []);

  return (
    <div className="w-full relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50 rounded-lg z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-slate-600">Loading TradingView chart...</p>
          </div>
        </div>
      )}
      
      <div 
        ref={containerRef}
        className={`w-full rounded-lg ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-500`}
        style={{ minHeight: height }}
      />
      
      {!isLoading && !chartReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 rounded-lg">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-4 bg-slate-300 rounded w-32 mx-auto mb-2"></div>
              <div className="h-3 bg-slate-200 rounded w-24 mx-auto"></div>
            </div>
            <p className="text-sm text-slate-600 mt-3">Initializing chart...</p>
          </div>
        </div>
      )}
    </div>
  );
}