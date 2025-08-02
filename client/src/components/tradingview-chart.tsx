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
      'GOLD': 'XAUUSD',
      'BITCOIN': 'COINBASE:BTCUSD',
      'CRUDEOIL': 'NYMEX:MCX!'
    };
    
    const mappedSymbol = mapping[symbol.toUpperCase()];
    // Only log in development mode to avoid console clutter
    if (process.env.NODE_ENV === 'development') {
      console.log(`TradingView Symbol Mapping: ${symbol} -> ${mappedSymbol}`);
    }
    return mappedSymbol || 'NSE:NIFTY';
  };

  const tradingViewSymbol = getSymbolMapping(symbol);
  const widgetId = `tradingview-widget-${symbol}-${Date.now()}`;

  useEffect(() => {
    if (!containerRef.current) return;

    // Block TradingView error notifications
    const originalConsoleWarn = console.warn;
    const originalConsoleError = console.error;
    
    // Override console methods to block TradingView symbol warnings
    console.warn = (...args) => {
      const message = args.join(' ');
      if (message.includes('symbol is only available') || 
          message.includes('TradingView') || 
          message.includes('tradingview')) {
        return; // Block TradingView warnings
      }
      originalConsoleWarn.apply(console, args);
    };
    
    console.error = (...args) => {
      const message = args.join(' ');
      if (message.includes('symbol is only available') || 
          message.includes('TradingView') || 
          message.includes('tradingview')) {
        return; // Block TradingView errors
      }
      originalConsoleError.apply(console, args);
    };

    // Only log in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log(`Loading TradingView chart for symbol: ${symbol} -> ${tradingViewSymbol}`);
    }

    // Clear any existing content and TradingView widgets smoothly
    if (containerRef.current.children.length > 0) {
      // Fade out existing content to prevent flash
      const existingWidget = containerRef.current.querySelector('.tradingview-widget-container__widget');
      if (existingWidget) {
        (existingWidget as HTMLElement).style.opacity = '0';
        setTimeout(() => {
          if (containerRef.current) {
            containerRef.current.innerHTML = '';
          }
        }, 100);
      } else {
        containerRef.current.innerHTML = '';
      }
    }
    
    // Remove any existing TradingView scripts with error handling
    try {
      const existingScripts = document.querySelectorAll('script[src*="tradingview"]');
      existingScripts.forEach(script => {
        if (script.innerHTML.includes(tradingViewSymbol)) {
          script.remove();
        }
      });
    } catch (error) {
      // Silently handle script removal errors
      if (process.env.NODE_ENV === 'development') {
        console.warn('Error removing existing TradingView scripts:', error);
      }
    }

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
    
    // Enhanced widget configuration with proper symbol and faster refresh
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
      ],
      // Optimize for faster refresh rate like TradingView
      datafeed: undefined, // Use default TradingView datafeed for real-time data
      debug: false, // Disable debug mode to reduce console noise
      custom_css_url: undefined,
      loading_screen: { backgroundColor: "transparent", foregroundColor: "transparent" },
      // Enhanced real-time data configuration
      has_intraday: true,
      has_weekly_and_monthly: true,
      supported_resolutions: ["1", "5", "15", "30", "60", "240", "1D", "1W", "1M"],
      // Disable all loading indicators
      show_popup_button: false,
      popup_width: "1000",
      popup_height: "650",
      no_referral_id: true,
      hide_loading: true,
      // Auto-resize configuration for fullscreen support
      width: "100%",
      height: "100%",
      fullscreen: true,
      toolbar_bg: "#f5f5f5",
      hideideas: true
    };
    
    // Only log in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log('TradingView Widget Config:', widgetConfig);
    }
    
    try {
      script.innerHTML = JSON.stringify(widgetConfig);
    } catch (error) {
      // Handle JSON serialization errors silently
      if (process.env.NODE_ENV === 'development') {
        console.error('Error serializing TradingView config:', error);
      }
      return;
    }

    // Append script to the specific widget container with error handling
    try {
      widgetContainer.appendChild(script);
      
      // Add error event listener to handle script loading errors
      script.onerror = (error) => {
        // Completely suppress TradingView script errors
        return false;
      };
      
      // Block TradingView notifications at the window level
      const originalAlert = window.alert;
      window.alert = (message) => {
        if (typeof message === 'string' && 
            (message.includes('symbol is only available') || 
             message.includes('TradingView'))) {
          return; // Block TradingView alerts
        }
        originalAlert.call(window, message);
      };
      
      // Continuously monitor and remove TradingView notifications
      const notificationBlocker = setInterval(() => {
        try {
          // Remove any TradingView dialog elements
          const dialogs = document.querySelectorAll('.tv-dialog, .tv-notification, .tv-toast, .tv-popup, [data-qa*="dialog"], [data-qa*="notification"]');
          dialogs.forEach(dialog => {
            if (dialog && dialog.parentNode) {
              const htmlDialog = dialog as HTMLElement;
              htmlDialog.style.display = 'none';
              htmlDialog.style.visibility = 'hidden';
              htmlDialog.style.opacity = '0';
              dialog.remove();
            }
          });
          
          // Remove overlay backgrounds
          const overlays = document.querySelectorAll('.tv-dialog__overlay, .tv-overlay, .tv-dialog__modal-wrap');
          overlays.forEach(overlay => {
            if (overlay && overlay.parentNode) {
              const htmlOverlay = overlay as HTMLElement;
              htmlOverlay.style.display = 'none';
              overlay.remove();
            }
          });
          
          // Check for notification text and hide parent containers
          const allElements = document.querySelectorAll('*');
          allElements.forEach(element => {
            if (element.textContent && 
                (element.textContent.includes('symbol is only available') ||
                 element.textContent.includes('This symbol is only available on TradingView'))) {
              let parent = element as HTMLElement;
              while (parent && parent !== document.body) {
                parent.style.display = 'none';
                parent = parent.parentElement as HTMLElement;
              }
            }
          });
        } catch (error) {
          // Silently handle errors in notification blocking
        }
      }, 100); // Check every 100ms
      
      // Store interval for cleanup
      (widgetContainer as any)._notificationBlocker = notificationBlocker;
      
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error appending TradingView script:', error);
      }
    }

    // Cleanup function with error handling
    return () => {
      // Restore original console methods
      console.warn = originalConsoleWarn;
      console.error = originalConsoleError;
      
      // Clear notification blocker interval
      if ((widgetContainer as any)?._notificationBlocker) {
        clearInterval((widgetContainer as any)._notificationBlocker);
      }
      
      try {
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }
      } catch (error) {
        // Silently handle cleanup errors
      }
    };
  }, [symbol, interval, theme, tradingViewSymbol, widgetId]);

  return (
    <div className="tradingview-widget-container" style={{ height: `${height}px`, width: '100%' }}>
      <style>{`
        /* Hide all TradingView notification dialogs and popups */
        .tv-dialog,
        .tv-dialog__wrapper,
        .tv-dialog-manager,
        .tv-notification,
        .tv-toast,
        .tv-toast--error,
        .tv-banner,
        .tv-popup,
        .tv-widget-error,
        [data-qa*="dialog"],
        [data-qa*="notification"],
        [data-qa*="toast"],
        [class*="dialog"],
        [class*="notification"],
        [class*="toast"],
        [class*="popup"],
        [class*="banner"],
        [class*="error"],
        .tv-screener-popup,
        .tv-symbol-not-found {
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
          pointer-events: none !important;
          z-index: -9999 !important;
        }
        
        /* Hide overlay backgrounds */
        .tv-dialog__modal-wrap,
        .tv-dialog__overlay,
        .tv-overlay {
          display: none !important;
        }
        
        /* Hide all loading indicators and spinners */
        .tv-loading,
        .tv-spinner,
        .tv-loader,
        .tv-chart-loading,
        .tv-widget-loading,
        .loading-screen,
        .loading-indicator,
        [class*="loading"],
        [class*="spinner"],
        [class*="loader"] {
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
        }
        
        /* Smooth transitions during chart updates */
        .tradingview-widget-container,
        .tradingview-widget-container__widget {
          transition: opacity 0.1s ease-in-out !important;
        }
        
        /* Fixed height in normal mode, auto only in fullscreen */
        .chart-container {
          height: 600px !important;
        }
        
        /* Auto-adjusting height only during fullscreen mode */
        .chart-container:has(.tv-fullscreen-container),
        .chart-container.fullscreen-active {
          height: auto !important;
          min-height: 100vh !important;
        }
        
        /* TradingView fullscreen support */
        .tv-fullscreen-container,
        .tv-chart-container.tv-chart-container--fullscreen {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          z-index: 9999 !important;
          background: white !important;
        }
        
        /* Fixed dimensions in normal mode */
        .tradingview-widget-container {
          height: 600px !important;
        }
        
        .tradingview-widget-container__widget {
          height: 600px !important;
        }
        
        /* Auto dimensions only during fullscreen */
        .tv-fullscreen-container .tradingview-widget-container,
        .tv-fullscreen-container .tradingview-widget-container__widget {
          height: 100vh !important;
          width: 100vw !important;
        }
      `}</style>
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