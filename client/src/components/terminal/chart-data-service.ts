import { CandlestickData } from 'lightweight-charts';

export interface MarketDataPoint {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  high?: number;
  low?: number;
  open?: number;
  lastUpdated: string;
}

export class ChartDataService {
  private dataCache = new Map<string, CandlestickData[]>();
  private lastPrices = new Map<string, number>();

  // Convert real-time market data to candlestick format
  convertToCandlestickData(data: MarketDataPoint[], timeframe: string): CandlestickData[] {
    if (!data.length) return [];

    // For real-time data, we'll create candlestick bars based on the timeframe
    const timeframeMs = this.getTimeframeInMs(timeframe);
    const now = Date.now();
    const candlesticks: CandlestickData[] = [];

    // Generate historical-like data for demo (in production, fetch from your API)
    for (let i = 50; i >= 0; i--) {
      const time = (now - (i * timeframeMs)) / 1000;
      const basePrice = data[0]?.price || 24600;
      
      // Simulate realistic price movement
      const volatility = 0.02; // 2% volatility
      const randomMove = (Math.random() - 0.5) * volatility;
      const open = basePrice * (1 + randomMove);
      const closeMove = (Math.random() - 0.5) * volatility * 0.5;
      const close = open * (1 + closeMove);
      
      const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.3);
      const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.3);

      candlesticks.push({
        time: time as any,
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
      });
    }

    return candlesticks;
  }

  // Update the last bar with real-time data
  updateLastBar(
    existingData: CandlestickData[], 
    liveData: MarketDataPoint, 
    timeframe: string
  ): CandlestickData[] {
    if (!existingData.length) return [];

    const timeframeMs = this.getTimeframeInMs(timeframe);
    const now = Date.now();
    const currentBarTime = Math.floor(now / timeframeMs) * timeframeMs / 1000;
    
    const updatedData = [...existingData];
    const lastBar = updatedData[updatedData.length - 1];
    
    // Check if we need to create a new bar or update the existing one
    if (lastBar && (lastBar.time as number) === currentBarTime) {
      // Update existing bar
      lastBar.close = liveData.price;
      lastBar.high = Math.max(lastBar.high, liveData.price);
      lastBar.low = Math.min(lastBar.low, liveData.price);
    } else {
      // Create new bar
      const prevClose = lastBar ? lastBar.close : liveData.price;
      updatedData.push({
        time: currentBarTime as any,
        open: prevClose,
        high: Math.max(prevClose, liveData.price),
        low: Math.min(prevClose, liveData.price),
        close: liveData.price,
      });
    }

    return updatedData;
  }

  // Generate initial historical data
  generateHistoricalData(symbol: string, timeframe: string, bars: number = 50): CandlestickData[] {
    const cached = this.dataCache.get(`${symbol}-${timeframe}`);
    if (cached) return cached;

    const timeframeMs = this.getTimeframeInMs(timeframe);
    const now = Date.now();
    const data: CandlestickData[] = [];

    // Base prices for different symbols
    const basePrices: Record<string, number> = {
      'NIFTY50': 24600,
      'BANKNIFTY': 55300,
      'SENSEX': 80600,
      'GOLD': 2685.50,
      'BITCOIN': 97500,
      'CRUDEOIL': 6250,
      'FINNIFTY': 23500,
    };

    const basePrice = basePrices[symbol] || 25000;

    for (let i = bars; i >= 0; i--) {
      const time = (now - (i * timeframeMs)) / 1000;
      
      // Create realistic OHLC data
      const prevClose = i === bars ? basePrice : data[data.length - 1]?.close || basePrice;
      const volatility = this.getVolatilityForSymbol(symbol);
      
      const openMove = (Math.random() - 0.5) * volatility * 0.5;
      const open = prevClose * (1 + openMove);
      
      const closeMove = (Math.random() - 0.5) * volatility;
      const close = open * (1 + closeMove);
      
      const rangeFactor = Math.random() * 0.3 + 0.1; // 10-40% range
      const high = Math.max(open, close) * (1 + volatility * rangeFactor);
      const low = Math.min(open, close) * (1 - volatility * rangeFactor);

      data.push({
        time: time as any,
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
      });
    }

    this.dataCache.set(`${symbol}-${timeframe}`, data);
    return data;
  }

  private getTimeframeInMs(timeframe: string): number {
    const timeframes: Record<string, number> = {
      '1m': 60 * 1000,
      '5m': 5 * 60 * 1000,
      '15m': 15 * 60 * 1000,
      '1h': 60 * 60 * 1000,
      '1d': 24 * 60 * 60 * 1000,
    };
    return timeframes[timeframe] || timeframes['15m'];
  }

  private getVolatilityForSymbol(symbol: string): number {
    const volatilities: Record<string, number> = {
      'NIFTY50': 0.015,    // 1.5%
      'BANKNIFTY': 0.025,  // 2.5%
      'SENSEX': 0.015,     // 1.5%
      'GOLD': 0.02,        // 2%
      'BITCOIN': 0.05,     // 5%
      'CRUDEOIL': 0.03,    // 3%
      'FINNIFTY': 0.02,    // 2%
    };
    return volatilities[symbol] || 0.02;
  }

  // Clear cache for symbol/timeframe
  clearCache(symbol?: string, timeframe?: string) {
    if (symbol && timeframe) {
      this.dataCache.delete(`${symbol}-${timeframe}`);
    } else if (symbol) {
      Array.from(this.dataCache.keys())
        .filter(key => key.startsWith(symbol))
        .forEach(key => this.dataCache.delete(key));
    } else {
      this.dataCache.clear();
    }
  }
}

export const chartDataService = new ChartDataService();