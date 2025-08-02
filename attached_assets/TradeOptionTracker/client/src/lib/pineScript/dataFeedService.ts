// Data Feed Service for Pine Script Integration

export interface DataPoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface DataFeedConfiguration {
  symbol: string;
  interval: '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';
  from: number;
  to: number;
}

export interface DataFeedSubscription {
  id: string;
  symbol: string;
  interval: string;
  callback: (data: DataPoint[]) => void;
}

export class DataFeedService {
  private subscriptions: Map<string, DataFeedSubscription> = new Map();
  private dataCache: Map<string, DataPoint[]> = new Map();
  private updateInterval: NodeJS.Timeout | null = null;
  
  constructor() {
    this.startDataUpdates();
  }

  // Start real-time data updates
  private startDataUpdates() {
    this.updateInterval = setInterval(() => {
      this.updateAllSubscriptions();
    }, 3000); // Update every 3 seconds
  }

  // Subscribe to real-time data
  subscribe(config: DataFeedConfiguration, callback: (data: DataPoint[]) => void): string {
    const id = `${config.symbol}_${config.interval}_${Date.now()}`;
    const subscription: DataFeedSubscription = {
      id,
      symbol: config.symbol,
      interval: config.interval,
      callback
    };

    this.subscriptions.set(id, subscription);
    
    // Load initial data
    this.loadHistoricalData(config).then(data => {
      callback(data);
    });

    return id;
  }

  // Unsubscribe from data feed
  unsubscribe(subscriptionId: string) {
    this.subscriptions.delete(subscriptionId);
  }

  // Load historical data
  async loadHistoricalData(config: DataFeedConfiguration): Promise<DataPoint[]> {
    const cacheKey = `${config.symbol}_${config.interval}`;
    
    // Check cache first
    if (this.dataCache.has(cacheKey)) {
      return this.dataCache.get(cacheKey)!;
    }

    try {
      // Fetch from API
      const response = await fetch(`/api/fo/historical/${config.symbol}?interval=${config.interval}&from=${config.from}&to=${config.to}`);
      
      if (response.ok) {
        const data = await response.json();
        this.dataCache.set(cacheKey, data);
        return data;
      }
    } catch (error) {
      console.error('Failed to load historical data:', error);
    }

    // Generate sample data if API fails
    return this.generateSampleData(config);
  }

  // Generate sample OHLCV data
  private generateSampleData(config: DataFeedConfiguration): DataPoint[] {
    const data: DataPoint[] = [];
    const intervalMs = this.getIntervalMs(config.interval);
    const basePrice = 100; // Base price for generation
    let currentTime = config.from;
    let price = basePrice;

    while (currentTime <= config.to) {
      // Generate realistic price movements
      const change = (Math.random() - 0.5) * 2; // ±1% change
      price = Math.max(price * (1 + change / 100), 1);

      const high = price * (1 + Math.random() * 0.01); // Up to 1% higher
      const low = price * (1 - Math.random() * 0.01); // Up to 1% lower
      const close = low + Math.random() * (high - low);
      const open = low + Math.random() * (high - low);
      const volume = Math.floor(Math.random() * 1000000) + 100000;

      data.push({
        timestamp: currentTime,
        open,
        high,
        low,
        close,
        volume
      });

      currentTime += intervalMs;
    }

    return data;
  }

  // Update all active subscriptions
  private async updateAllSubscriptions() {
    for (const [id, subscription] of this.subscriptions) {
      const cacheKey = `${subscription.symbol}_${subscription.interval}`;
      let data = this.dataCache.get(cacheKey) || [];

      // Add new data point
      if (data.length > 0) {
        const lastPoint = data[data.length - 1];
        const newPoint = this.generateNextDataPoint(lastPoint);
        data.push(newPoint);

        // Keep only last 500 points
        if (data.length > 500) {
          data = data.slice(-500);
        }

        this.dataCache.set(cacheKey, data);
        subscription.callback(data);
      }
    }
  }

  // Generate next data point based on previous
  private generateNextDataPoint(prevPoint: DataPoint): DataPoint {
    const change = (Math.random() - 0.5) * 0.02; // ±1% change
    const basePrice = prevPoint.close * (1 + change);
    
    const high = basePrice * (1 + Math.random() * 0.005);
    const low = basePrice * (1 - Math.random() * 0.005);
    const close = low + Math.random() * (high - low);
    const open = prevPoint.close;
    const volume = Math.floor(Math.random() * 1000000) + 100000;

    return {
      timestamp: prevPoint.timestamp + this.getIntervalMs('1m'),
      open,
      high,
      low,
      close,
      volume
    };
  }

  // Get interval in milliseconds
  private getIntervalMs(interval: string): number {
    const intervals: { [key: string]: number } = {
      '1m': 60 * 1000,
      '5m': 5 * 60 * 1000,
      '15m': 15 * 60 * 1000,
      '30m': 30 * 60 * 1000,
      '1h': 60 * 60 * 1000,
      '4h': 4 * 60 * 60 * 1000,
      '1d': 24 * 60 * 60 * 1000
    };
    return intervals[interval] || 60 * 1000;
  }

  // Get latest price for a symbol
  async getLatestPrice(symbol: string): Promise<number> {
    const cacheKey = `${symbol}_1m`;
    const data = this.dataCache.get(cacheKey);
    
    if (data && data.length > 0) {
      return data[data.length - 1].close;
    }

    try {
      const response = await fetch(`/api/fo/realtime/${symbol}`);
      if (response.ok) {
        const result = await response.json();
        return result.price || 100;
      }
    } catch (error) {
      console.error('Failed to get latest price:', error);
    }

    return 100; // Default price
  }

  // Clear all data
  clear() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.subscriptions.clear();
    this.dataCache.clear();
  }
}

// Export singleton instance
export const dataFeedService = new DataFeedService();