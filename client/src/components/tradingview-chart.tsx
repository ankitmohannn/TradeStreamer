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

  // Map our symbols to TradingView symbols with proper exchange prefixes
  const getSymbolMapping = (symbol: string) => {
    const mapping: Record<string, string> = {
      'NIFTY50': 'NSE:NIFTY',
      'BANKNIFTY': 'NSE:BANKNIFTY', 
      'SENSEX': 'BSE:SENSEX',
      'GOLD': 'COMEX:GC1!',
      'BITCOIN': 'COINBASE:BTCUSD',
      'CRUDEOIL': 'NYMEX:CL1!'
    };
    
    const mappedSymbol = mapping[symbol.toUpperCase()];
    console.log(`TradingView Symbol Mapping: ${symbol} -> ${mappedSymbol}`);
    return mappedSymbol || 'NSE:NIFTY';
  };

  const tradingViewSymbol = getSymbolMapping(symbol);
  const widgetId = `tradingview-widget-${symbol}-${Date.now()}`;

  useEffect(() => {
    if (!containerRef.current) return;

    console.log(`Loading TradingView chart for symbol: ${symbol} -> ${tradingViewSymbol}`);

    // Clear any existing content and TradingView widgets
    containerRef.current.innerHTML = '';
    
    // Remove any existing TradingView scripts
    const existingScripts = document.querySelectorAll('script[src*="tradingview"]');
    existingScripts.forEach(script => {
      if (script.innerHTML.includes(tradingViewSymbol)) {
        script.remove();
      }
    });

    // Create unique container for this widget instance
    const widgetContainer = document.createElement('div');
    widgetContainer.id = widgetId;
    widgetContainer.style.height = '100%';
    widgetContainer.style.width = '100%';
    containerRef.current.appendChild(widgetContainer);

    // Create the script element with the widget configuration
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    
    // Enhanced widget configuration with proper symbol
    const widgetConfig = {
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
      container_id: widgetId,
      studies: [
        "Volume@tv-basicstudies"
      ]
    };
    
    console.log('TradingView Widget Config:', widgetConfig);
    script.innerHTML = JSON.stringify(widgetConfig);

    // Append script to the specific widget container
    widgetContainer.appendChild(script);

    // Cleanup function
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [symbol, interval, theme, tradingViewSymbol, widgetId]);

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