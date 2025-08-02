/**
 * Alpha Vantage API Service for Forex data
 * Free service with 5 API calls per minute limit
 */

interface AlphaVantageForexData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  isPositive: boolean;
  timestamp: number;
}

interface AlphaVantageRealTimeData {
  [key: string]: {
    "1. From_Currency Code": string;
    "2. From_Currency Name": string;
    "3. To_Currency Code": string;
    "4. To_Currency Name": string;
    "5. Exchange Rate": string;
    "6. Last Refreshed": string;
    "7. Time Zone": string;
    "8. Bid Price": string;
    "9. Ask Price": string;
  };
}

class AlphaVantageService {
  private readonly API_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'demo'; // Free tier key - user should replace with their own
  private readonly BASE_URL = 'https://www.alphavantage.co/query';
  
  // Major forex pairs
  private readonly FOREX_PAIRS = {
    'USDINR': { from: 'USD', to: 'INR', name: 'US Dollar to Indian Rupee' },
    'EURUSD': { from: 'EUR', to: 'USD', name: 'Euro to US Dollar' },
    'GBPUSD': { from: 'GBP', to: 'USD', name: 'British Pound to US Dollar' },
    'USDJPY': { from: 'USD', to: 'JPY', name: 'US Dollar to Japanese Yen' },
    'AUDUSD': { from: 'AUD', to: 'USD', name: 'Australian Dollar to US Dollar' },
    'USDCAD': { from: 'USD', to: 'CAD', name: 'US Dollar to Canadian Dollar' },
    'USDCHF': { from: 'USD', to: 'CHF', name: 'US Dollar to Swiss Franc' },
    'NZDUSD': { from: 'NZD', to: 'USD', name: 'New Zealand Dollar to US Dollar' },
    'EURGBP': { from: 'EUR', to: 'GBP', name: 'Euro to British Pound' },
    'EURJPY': { from: 'EUR', to: 'JPY', name: 'Euro to Japanese Yen' },
    'GBPJPY': { from: 'GBP', to: 'JPY', name: 'British Pound to Japanese Yen' },
    'EURINR': { from: 'EUR', to: 'INR', name: 'Euro to Indian Rupee' },
    'GBPINR': { from: 'GBP', to: 'INR', name: 'British Pound to Indian Rupee' },
    'JPYINR': { from: 'JPY', to: 'INR', name: 'Japanese Yen to Indian Rupee' },
    'SGDINR': { from: 'SGD', to: 'INR', name: 'Singapore Dollar to Indian Rupee' },
    'AEDINR': { from: 'AED', to: 'INR', name: 'UAE Dirham to Indian Rupee' },
    'CADINR': { from: 'CAD', to: 'INR', name: 'Canadian Dollar to Indian Rupee' },
    'AUDINR': { from: 'AUD', to: 'INR', name: 'Australian Dollar to Indian Rupee' },
    'CHFINR': { from: 'CHF', to: 'INR', name: 'Swiss Franc to Indian Rupee' },
    'HKDINR': { from: 'HKD', to: 'INR', name: 'Hong Kong Dollar to Indian Rupee' }
  };

  // Rate limiting
  private lastApiCall = 0;
  private readonly MIN_CALL_INTERVAL = 12000; // 12 seconds between calls (5 per minute)

  private async rateLimitedFetch(url: string): Promise<Response> {
    const now = Date.now();
    const timeSinceLastCall = now - this.lastApiCall;
    
    if (timeSinceLastCall < this.MIN_CALL_INTERVAL) {
      await new Promise(resolve => setTimeout(resolve, this.MIN_CALL_INTERVAL - timeSinceLastCall));
    }
    
    this.lastApiCall = Date.now();
    return fetch(url);
  }

  async getForexQuote(pair: string): Promise<AlphaVantageForexData | null> {
    try {
      const forexPair = this.FOREX_PAIRS[pair as keyof typeof this.FOREX_PAIRS];
      if (!forexPair) {
        console.error(`Unsupported forex pair: ${pair}`);
        return null;
      }

      const url = `${this.BASE_URL}?function=CURRENCY_EXCHANGE_RATE&from_currency=${forexPair.from}&to_currency=${forexPair.to}&apikey=${this.API_KEY}`;
      
      const response = await this.rateLimitedFetch(url);
      
      if (!response.ok) {
        console.error(`Alpha Vantage API error for ${pair}: ${response.status}`);
        return null;
      }

      const data = await response.json();
      
      if (data['Error Message'] || data['Note']) {
        console.error(`Alpha Vantage API error for ${pair}:`, data['Error Message'] || data['Note']);
        return null;
      }

      const realtimeData = data['Realtime Currency Exchange Rate'];
      if (!realtimeData) {
        console.error(`No realtime data returned for ${pair}`);
        return null;
      }

      const currentRate = parseFloat(realtimeData['5. Exchange Rate']);
      const bidPrice = parseFloat(realtimeData['8. Bid Price']);
      const askPrice = parseFloat(realtimeData['9. Ask Price']);
      
      // Calculate approximate change (using bid-ask spread as proxy)
      const change = askPrice - bidPrice;
      const changePercent = (change / currentRate) * 100;
      
      return {
        symbol: pair,
        name: forexPair.name,
        price: currentRate,
        change: change,
        changePercent: changePercent,
        open: currentRate, // Alpha Vantage doesn't provide open for real-time
        high: Math.max(bidPrice, askPrice),
        low: Math.min(bidPrice, askPrice),
        previousClose: currentRate - change,
        isPositive: change >= 0,
        timestamp: new Date(realtimeData['6. Last Refreshed']).getTime()
      };
    } catch (error) {
      console.error(`Error fetching Alpha Vantage data for ${pair}:`, error);
      return null;
    }
  }

  async getIntraday(pair: string, interval: '1min' | '5min' | '15min' | '30min' | '60min' = '5min'): Promise<any[]> {
    try {
      const forexPair = this.FOREX_PAIRS[pair as keyof typeof this.FOREX_PAIRS];
      if (!forexPair) {
        return [];
      }

      const url = `${this.BASE_URL}?function=FX_INTRADAY&from_symbol=${forexPair.from}&to_symbol=${forexPair.to}&interval=${interval}&apikey=${this.API_KEY}`;
      
      const response = await this.rateLimitedFetch(url);
      
      if (!response.ok) {
        console.error(`Alpha Vantage intraday API error for ${pair}: ${response.status}`);
        return [];
      }

      const data = await response.json();
      
      if (data['Error Message'] || data['Note']) {
        console.error(`Alpha Vantage intraday API error for ${pair}:`, data['Error Message'] || data['Note']);
        return [];
      }

      const timeSeriesKey = `Time Series FX (${interval})`;
      const timeSeries = data[timeSeriesKey];
      
      if (!timeSeries) {
        return [];
      }

      return Object.entries(timeSeries).map(([timestamp, values]: [string, any]) => ({
        timestamp: new Date(timestamp).getTime(),
        open: parseFloat(values['1. open']),
        high: parseFloat(values['2. high']),
        low: parseFloat(values['3. low']),
        close: parseFloat(values['4. close'])
      })).sort((a, b) => a.timestamp - b.timestamp);
    } catch (error) {
      console.error(`Error fetching Alpha Vantage intraday data for ${pair}:`, error);
      return [];
    }
  }

  async getMultipleForexQuotes(pairs: string[]): Promise<AlphaVantageForexData[]> {
    const results: AlphaVantageForexData[] = [];
    
    // Process sequentially to respect rate limits
    for (const pair of pairs) {
      const quote = await this.getForexQuote(pair);
      if (quote) {
        results.push(quote);
      }
    }
    
    return results;
  }

  async getPopularForexPairs(): Promise<AlphaVantageForexData[]> {
    const popularPairs = ['USDINR', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD'];
    return this.getMultipleForexQuotes(popularPairs);
  }

  // Get all supported forex pairs
  getSupportedPairs(): string[] {
    return Object.keys(this.FOREX_PAIRS);
  }

  // Get forex pair details
  getForexPairDetails(pair: string) {
    return this.FOREX_PAIRS[pair as keyof typeof this.FOREX_PAIRS];
  }
}

export const alphaVantageService = new AlphaVantageService();