import { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';

interface TradingViewWidgetProps {
  symbol: string;
  height?: number;
  theme?: 'light' | 'dark';
  interval?: string;
}

declare global {
  interface Window {
    TradingView: any;
  }
}

const TradingViewWidget = ({ 
  symbol, 
  height = 500, 
  theme = 'light',
  interval = '1D'
}: TradingViewWidgetProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);

  // Clean symbol for TradingView format
  const cleanSymbol = symbol.replace(/[^A-Z0-9]/g, '');
  const tradingViewSymbol = `NSE:${cleanSymbol}`;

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

    const initializeWidget = async () => {
      if (!containerRef.current) return;

      await loadTradingViewScript();

      // Clear any existing widget
      if (widgetRef.current) {
        widgetRef.current = null;
      }
      
      containerRef.current.innerHTML = '';

      // Create TradingView widget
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
        container_id: `tradingview_${Date.now()}`
      };

      const widgetDiv = document.createElement('div');
      widgetDiv.id = widgetConfig.container_id;
      widgetDiv.style.height = `${height}px`;
      widgetDiv.style.width = '100%';
      
      containerRef.current.appendChild(widgetDiv);

      // Initialize TradingView widget
      widgetRef.current = new window.TradingView.widget({
        ...widgetConfig,
        container_id: widgetConfig.container_id
      });
    };

    initializeWidget();

    return () => {
      if (widgetRef.current && typeof widgetRef.current.remove === 'function') {
        widgetRef.current.remove();
      }
    };
  }, [symbol, height, theme, interval, tradingViewSymbol]);

  return (
    <Card className="w-full overflow-hidden">
      <div 
        ref={containerRef} 
        className="w-full"
        style={{ height: `${height}px` }}
      />
    </Card>
  );
};

export default TradingViewWidget;