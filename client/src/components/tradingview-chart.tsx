import { useEffect, useRef } from 'react';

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

  useEffect(() => {
    // Load TradingView script if not already loaded
    const loadTradingViewScript = () => {
      return new Promise<void>((resolve, reject) => {
        if (window.TradingView) {
          resolve();
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/tv.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load TradingView script'));
        document.head.appendChild(script);
      });
    };

    const initializeChart = async () => {
      try {
        await loadTradingViewScript();
        
        if (containerRef.current && window.TradingView) {
          // Clear previous chart
          containerRef.current.innerHTML = '';
          
          new window.TradingView.widget({
            container_id: containerRef.current.id,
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
        console.error('Error loading TradingView chart:', error);
      }
    };

    initializeChart();
  }, [symbol, interval, theme, height, width]);

  return (
    <div 
      ref={containerRef}
      id={`tradingview_${Math.random().toString(36).substr(2, 9)}`}
      className="w-full"
    />
  );
}