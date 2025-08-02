import { useEffect, useRef } from 'react';

interface TradingViewChartProps {
  symbol: string;
  interval?: string;
  theme?: 'light' | 'dark';
  height?: number;
}

export default function TradingViewChart({ 
  symbol, 
  interval = "1D",
  theme = "light",
  height = 400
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

  const tradingViewSymbol = getSymbolMapping(symbol);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear any existing content
    containerRef.current.innerHTML = '';

    // Create the script element with the widget configuration
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    
    // Widget configuration as JSON
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: tradingViewSymbol,
      interval: interval,
      timezone: "Asia/Kolkata",
      theme: theme,
      style: "1",
      locale: "en",
      enable_publishing: false,
      withdateranges: true,
      range: "YTD",
      hide_side_toolbar: false,
      allow_symbol_change: false,
      details: true,
      hotlist: true,
      calendar: true,
      studies: [
        "Volume@tv-basicstudies"
      ]
    });

    // Append script to container
    containerRef.current.appendChild(script);

    // Cleanup function
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [symbol, interval, theme, tradingViewSymbol]);

  return (
    <div className="tradingview-widget-container" style={{ height: `${height}px`, width: '100%' }}>
      <div 
        ref={containerRef} 
        className="tradingview-widget-container__widget"
        style={{ height: '100%', width: '100%' }}
      />
      <div className="tradingview-widget-copyright">
        <a href={`https://www.tradingview.com/symbols/${tradingViewSymbol.replace(':', '-')}/`} rel="noopener" target="_blank">
          <span className="blue-text">{symbol} chart</span>
        </a> by TradingView
      </div>
    </div>
  );
}