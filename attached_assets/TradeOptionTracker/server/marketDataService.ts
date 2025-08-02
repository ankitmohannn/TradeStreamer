import { createDhanService, SimulatedDhanService } from './dhanService';
import { storage } from './storage';

interface MarketDataPoint {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  change: number;
  changePercent: number;
}

interface TechnicalIndicators {
  sma_20: number;
  sma_50: number;
  rsi_14: number;
  bb_upper: number;
  bb_lower: number;
  macd_line: number;
  macd_signal: number;
  atr_14: number;
}

export class MarketDataService {
  private subscribers: Map<string, WebSocket[]> = new Map();
  private dataCache: Map<string, MarketDataPoint> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.startDataFeed();
  }

  // Real-time data feed simulation (would connect to actual data sources)
  private startDataFeed() {
    this.updateInterval = setInterval(async () => {
      await this.updateMarketData();
    }, 5000); // Update every 5 seconds
  }

  private async updateMarketData() {
    const symbols = [
      'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK',
      'BHARTIARTL', 'ITC', 'SBIN', 'LT', 'ADANIGREEN',
      'EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD', 'AUDUSD',
      'XAUUSD', 'XAGUSD', 'USOIL', 'BRENTOIL', 'NATGAS'
    ];

    for (const symbol of symbols) {
      const dataPoint = await this.fetchMarketData(symbol);
      if (dataPoint) {
        this.dataCache.set(symbol, dataPoint);
        await this.persistMarketData(dataPoint);
        this.broadcastToSubscribers(symbol, dataPoint);
      }
    }
  }

  private async fetchMarketData(symbol: string): Promise<MarketDataPoint | null> {
    try {
      // In production, this would call real APIs (Dhan, Alpha Vantage, etc.)
      // For now, generating realistic market data
      const basePrice = this.getBasePriceForSymbol(symbol);
      const volatility = 0.02; // 2% volatility
      const change = (Math.random() - 0.5) * 2 * volatility * basePrice;
      const currentPrice = basePrice + change;
      
      return {
        symbol,
        timestamp: Date.now(),
        open: basePrice * (1 + (Math.random() - 0.5) * 0.01),
        high: currentPrice * (1 + Math.random() * 0.005),
        low: currentPrice * (1 - Math.random() * 0.005),
        close: currentPrice,
        volume: Math.floor(Math.random() * 1000000) + 100000,
        change,
        changePercent: (change / basePrice) * 100
      };
    } catch (error) {
      console.error(`Error fetching data for ${symbol}:`, error);
      return null;
    }
  }

  private getBasePriceForSymbol(symbol: string): number {
    const basePrices: Record<string, number> = {
      'RELIANCE': 2456.30,
      'TCS': 3678.90,
      'INFY': 1534.60,
      'HDFCBANK': 1678.50,
      'ICICIBANK': 945.20,
      'BHARTIARTL': 892.15,
      'ITC': 456.80,
      'SBIN': 612.45,
      'LT': 3245.60,
      'ADANIGREEN': 1789.30,
      'EURUSD': 1.0876,
      'GBPUSD': 1.2654,
      'USDJPY': 149.85,
      'USDCAD': 1.3456,
      'AUDUSD': 0.6587,
      'XAUUSD': 2045.30,
      'XAGUSD': 24.56,
      'USOIL': 78.45,
      'BRENTOIL': 82.15,
      'NATGAS': 2.876
    };
    return basePrices[symbol] || 100;
  }

  private async persistMarketData(dataPoint: MarketDataPoint) {
    try {
      await storage.upsertMarketData({
        symbol: dataPoint.symbol,
        ltp: dataPoint.close.toString(),
        open: dataPoint.open.toString(),
        high: dataPoint.high.toString(),
        low: dataPoint.low.toString(),
        close: dataPoint.close.toString(),
        volume: dataPoint.volume.toString(),
        change: dataPoint.change.toString(),
        changePercent: dataPoint.changePercent.toString(),
        assetType: this.getAssetType(dataPoint.symbol),
        exchangeSegment: this.getExchangeSegment(dataPoint.symbol)
      });
    } catch (error) {
      console.error('Error persisting market data:', error);
    }
  }

  private getAssetType(symbol: string): string {
    if (['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD', 'AUDUSD'].includes(symbol)) {
      return 'FOREX';
    }
    if (['XAUUSD', 'XAGUSD', 'USOIL', 'BRENTOIL', 'NATGAS'].includes(symbol)) {
      return 'COMMODITY';
    }
    return 'EQUITY';
  }

  private getExchangeSegment(symbol: string): string {
    if (['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD', 'AUDUSD'].includes(symbol)) {
      return 'FOREX';
    }
    if (['XAUUSD', 'XAGUSD', 'USOIL', 'BRENTOIL', 'NATGAS'].includes(symbol)) {
      return 'MCX';
    }
    return 'NSE_EQ';
  }

  // Technical Analysis Methods (would integrate with pandas-ta equivalent)
  async calculateTechnicalIndicators(symbol: string, period: number = 20): Promise<TechnicalIndicators | null> {
    try {
      // In production, this would use historical data and technical analysis libraries
      const current = this.dataCache.get(symbol);
      if (!current) return null;

      // Simulated technical indicators
      return {
        sma_20: current.close * (1 + (Math.random() - 0.5) * 0.02),
        sma_50: current.close * (1 + (Math.random() - 0.5) * 0.05),
        rsi_14: Math.random() * 100,
        bb_upper: current.close * 1.02,
        bb_lower: current.close * 0.98,
        macd_line: (Math.random() - 0.5) * 10,
        macd_signal: (Math.random() - 0.5) * 8,
        atr_14: current.close * 0.02
      };
    } catch (error) {
      console.error('Error calculating technical indicators:', error);
      return null;
    }
  }

  // WebSocket subscription management
  subscribeToSymbol(symbol: string, ws: WebSocket) {
    if (!this.subscribers.has(symbol)) {
      this.subscribers.set(symbol, []);
    }
    this.subscribers.get(symbol)?.push(ws);

    // Send current data immediately
    const currentData = this.dataCache.get(symbol);
    if (currentData) {
      this.sendToClient(ws, { type: 'market_data', symbol, data: currentData });
    }
  }

  unsubscribeFromSymbol(symbol: string, ws: WebSocket) {
    const subs = this.subscribers.get(symbol);
    if (subs) {
      const index = subs.indexOf(ws);
      if (index > -1) {
        subs.splice(index, 1);
      }
    }
  }

  private broadcastToSubscribers(symbol: string, data: MarketDataPoint) {
    const subscribers = this.subscribers.get(symbol);
    if (subscribers) {
      const message = { type: 'market_data', symbol, data };
      subscribers.forEach(ws => {
        if (ws.readyState === ws.OPEN) {
          this.sendToClient(ws, message);
        }
      });
    }
  }

  private sendToClient(ws: WebSocket, data: any) {
    try {
      ws.send(JSON.stringify(data));
    } catch (error) {
      console.error('Error sending data to client:', error);
    }
  }

  // API methods for REST endpoints
  async getMarketOverview() {
    const indices = await Promise.all([
      this.fetchMarketData('NIFTY50'),
      this.fetchMarketData('SENSEX'),
      this.fetchMarketData('EURUSD'),
      this.fetchMarketData('XAUUSD')
    ]);

    return {
      overview: [
        { 
          title: "NIFTY 50", 
          value: "19,674.25", 
          change: indices[0]?.changePercent || 0.8,
          icon: "chart" 
        },
        { 
          title: "SENSEX", 
          value: "65,930.77", 
          change: indices[1]?.changePercent || 0.6,
          icon: "trending" 
        },
        { 
          title: "USD/INR", 
          value: "83.12", 
          change: indices[2]?.changePercent || -0.2,
          icon: "globe" 
        },
        { 
          title: "GOLD", 
          value: "₹61,450", 
          change: indices[3]?.changePercent || 1.2,
          icon: "coins" 
        },
      ],
      stocks: await this.getTopStocks(),
      forex: await this.getTopForex(),
      commodities: await this.getTopCommodities()
    };
  }

  private async getTopStocks() {
    const symbols = ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK'];
    const stocks = [];
    
    for (const symbol of symbols) {
      const data = this.dataCache.get(symbol) || await this.fetchMarketData(symbol);
      if (data) {
        stocks.push({
          symbol: data.symbol,
          name: this.getCompanyName(symbol),
          price: data.close,
          change: data.change,
          changePercent: data.changePercent,
          volume: data.volume
        });
      }
    }
    
    return stocks;
  }

  private async getTopForex() {
    const symbols = ['EURUSD', 'GBPUSD', 'USDJPY'];
    const forex = [];
    
    for (const symbol of symbols) {
      const data = this.dataCache.get(symbol) || await this.fetchMarketData(symbol);
      if (data) {
        forex.push({
          symbol: data.symbol,
          name: this.getForexName(symbol),
          price: data.close,
          change: data.change,
          changePercent: data.changePercent
        });
      }
    }
    
    return forex;
  }

  private async getTopCommodities() {
    const symbols = ['XAUUSD', 'XAGUSD', 'USOIL'];
    const commodities = [];
    
    for (const symbol of symbols) {
      const data = this.dataCache.get(symbol) || await this.fetchMarketData(symbol);
      if (data) {
        commodities.push({
          symbol: data.symbol,
          name: this.getCommodityName(symbol),
          price: data.close,
          change: data.change,
          changePercent: data.changePercent
        });
      }
    }
    
    return commodities;
  }

  private getCompanyName(symbol: string): string {
    const names: Record<string, string> = {
      'RELIANCE': 'Reliance Industries',
      'TCS': 'Tata Consultancy Services',
      'INFY': 'Infosys Limited',
      'HDFCBANK': 'HDFC Bank'
    };
    return names[symbol] || symbol;
  }

  private getForexName(symbol: string): string {
    const names: Record<string, string> = {
      'EURUSD': 'Euro / US Dollar',
      'GBPUSD': 'British Pound / US Dollar',
      'USDJPY': 'US Dollar / Japanese Yen'
    };
    return names[symbol] || symbol;
  }

  private getCommodityName(symbol: string): string {
    const names: Record<string, string> = {
      'XAUUSD': 'Gold',
      'XAGUSD': 'Silver',
      'USOIL': 'Crude Oil WTI'
    };
    return names[symbol] || symbol;
  }

  // Cleanup
  destroy() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    this.subscribers.clear();
    this.dataCache.clear();
  }
}

// Global instance
export const marketDataService = new MarketDataService();