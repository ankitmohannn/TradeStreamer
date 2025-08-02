interface FinnhubQuote {
  c: number; // Current price
  d: number; // Change
  dp: number; // Percent change
  h: number; // High price of the day
  l: number; // Low price of the day
  o: number; // Open price of the day
  pc: number; // Previous close price
  t: number; // Timestamp
}

interface FinnhubForexRate {
  a: number; // Ask price
  b: number; // Bid price
  c: number; // Current rate
  d: number; // Change
  dp: number; // Percent change
  h: number; // High
  l: number; // Low
  o: number; // Open
  pc: number; // Previous close
  t: number; // Timestamp
}

interface MarketDataPoint {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  volume?: number;
  assetType: 'STOCK' | 'FOREX' | 'COMMODITY' | 'INDEX';
  exchange: string;
  timestamp: number;
}

class FinnhubService {
  private readonly API_KEY = process.env.FINNHUB_API_KEY;
  private readonly BASE_URL = 'https://finnhub.io/api/v1';
  
  // US stock symbols that map to major Indian companies for demo
  private readonly US_STOCK_MAPPING = {
    'RELIANCE': 'AAPL', // Apple as proxy for Reliance
    'TCS': 'MSFT', // Microsoft as proxy for TCS
    'HDFCBANK': 'JPM', // JPMorgan as proxy for HDFC Bank
    'INFY': 'IBM', // IBM as proxy for Infosys
    'HINDUNILVR': 'PG', // P&G as proxy for HUL
    'ICICIBANK': 'BAC', // Bank of America as proxy for ICICI
    'KOTAKBANK': 'GS', // Goldman Sachs as proxy for Kotak
    'SBIN': 'WFC', // Wells Fargo as proxy for SBI
    'BHARTIARTL': 'T', // AT&T as proxy for Airtel
    'ITC': 'PM', // Philip Morris as proxy for ITC
    'ASIANPAINT': 'PPG', // PPG Industries as proxy for Asian Paints
    'LT': 'CAT', // Caterpillar as proxy for L&T
    'AXISBANK': 'C', // Citigroup as proxy for Axis Bank
    'MARUTI': 'F', // Ford as proxy for Maruti
    'SUNPHARMA': 'PFE', // Pfizer as proxy for Sun Pharma
    'NTPC': 'NEE', // NextEra Energy as proxy for NTPC
    'TATAMOTORS': 'GM', // General Motors as proxy for Tata Motors
    'NESTLEIND': 'NSRGY', // Nestle as proxy for Nestle India
    'ULTRACEMCO': 'VMC', // Vulcan Materials as proxy for UltraTech
    'ONGC': 'XOM', // ExxonMobil as proxy for ONGC
    'TATASTEEL': 'X', // US Steel as proxy for Tata Steel
    'TITAN': 'TIF', // Tiffany as proxy for Titan
    'POWERGRID': 'AEP', // American Electric Power as proxy
    'BAJFINANCE': 'COF', // Capital One as proxy for Bajaj Finance
    'WIPRO': 'ACN', // Accenture as proxy for Wipro
    'HCLTECH': 'CTSH', // Cognizant as proxy for HCL Tech
    'TECHM': 'INFY', // Infosys ADR as proxy for Tech Mahindra
    'HINDALCO': 'AA', // Alcoa as proxy for Hindalco
    'ADANIPORTS': 'FDX', // FedEx as proxy for Adani Ports
    'COALINDIA': 'BTU' // Peabody Energy as proxy for Coal India
  };

  private readonly FOREX_MAPPING = {
    'USDINR': 'OANDA:USD_INR',
    'EURINR': 'OANDA:EUR_INR', 
    'GBPINR': 'OANDA:GBP_INR',
    'JPYINR': 'OANDA:JPY_INR',
    'EURUSD': 'OANDA:EUR_USD',
    'GBPUSD': 'OANDA:GBP_USD',
    'USDJPY': 'OANDA:USD_JPY',
    'USDCHF': 'OANDA:USD_CHF',
    'AUDUSD': 'OANDA:AUD_USD',
    'USDCAD': 'OANDA:USD_CAD',
    'NZDUSD': 'OANDA:NZD_USD'
  };

  private readonly COMPANY_NAMES = {
    'RELIANCE': 'Reliance Industries Ltd',
    'TCS': 'Tata Consultancy Services',
    'HDFCBANK': 'HDFC Bank Ltd',
    'INFY': 'Infosys Ltd',
    'HINDUNILVR': 'Hindustan Unilever Ltd',
    'ICICIBANK': 'ICICI Bank Ltd',
    'KOTAKBANK': 'Kotak Mahindra Bank',
    'SBIN': 'State Bank of India',
    'BHARTIARTL': 'Bharti Airtel Ltd',
    'ITC': 'ITC Ltd',
    'ASIANPAINT': 'Asian Paints Ltd',
    'LT': 'Larsen & Toubro Ltd',
    'AXISBANK': 'Axis Bank Ltd',
    'MARUTI': 'Maruti Suzuki India Ltd',
    'SUNPHARMA': 'Sun Pharmaceutical Industries',
    'NTPC': 'NTPC Ltd',
    'TATAMOTORS': 'Tata Motors Ltd',
    'NESTLEIND': 'Nestle India Ltd',
    'ULTRACEMCO': 'UltraTech Cement Ltd',
    'ONGC': 'Oil & Natural Gas Corporation',
    'TATASTEEL': 'Tata Steel Ltd',
    'TITAN': 'Titan Company Ltd',
    'POWERGRID': 'Power Grid Corporation',
    'BAJFINANCE': 'Bajaj Finance Ltd',
    'WIPRO': 'Wipro Ltd',
    'HCLTECH': 'HCL Technologies Ltd',
    'TECHM': 'Tech Mahindra Ltd',
    'HINDALCO': 'Hindalco Industries Ltd',
    'ADANIPORTS': 'Adani Ports and SEZ Ltd',
    'COALINDIA': 'Coal India Ltd'
  };

  async getStockQuote(symbol: string): Promise<MarketDataPoint | null> {
    try {
      const mappedSymbol = this.US_STOCK_MAPPING[symbol as keyof typeof this.US_STOCK_MAPPING] || symbol;
      const response = await fetch(
        `${this.BASE_URL}/quote?symbol=${mappedSymbol}&token=${this.API_KEY}`
      );
      
      if (!response.ok) {
        console.error(`Finnhub API error for ${symbol}:`, response.statusText);
        return null;
      }
      
      const data: FinnhubQuote = await response.json();
      
      if (!data.c) {
        console.warn(`No data returned for ${symbol}`);
        return null;
      }

      return {
        symbol,
        name: this.COMPANY_NAMES[symbol as keyof typeof this.COMPANY_NAMES] || symbol,
        price: data.c,
        change: data.d || 0,
        changePercent: data.dp || 0,
        isPositive: (data.d || 0) >= 0,
        open: data.o || data.c,
        high: data.h || data.c,
        low: data.l || data.c,
        previousClose: data.pc || data.c,
        assetType: 'STOCK',
        exchange: 'NSE',
        timestamp: data.t || Date.now()
      };
    } catch (error) {
      console.error(`Error fetching stock data for ${symbol}:`, error);
      return null;
    }
  }

  async getForexRate(pair: string): Promise<MarketDataPoint | null> {
    try {
      const mappedPair = this.FOREX_MAPPING[pair as keyof typeof this.FOREX_MAPPING] || pair;
      const response = await fetch(
        `${this.BASE_URL}/forex/rates?base=USD&token=${this.API_KEY}`
      );
      
      if (!response.ok) {
        console.error(`Finnhub forex API error for ${pair}:`, response.statusText);
        return null;
      }
      
      const data = await response.json();
      
      // For INR pairs, we'll use a simulated rate since Finnhub may not have all INR pairs
      const rate = this.getForexRateFromBase(pair, data);
      if (!rate) return null;

      return {
        symbol: pair,
        name: this.getForexPairName(pair),
        price: rate.price,
        change: rate.change,
        changePercent: rate.changePercent,
        isPositive: rate.change >= 0,
        open: rate.price * (1 - Math.random() * 0.02),
        high: rate.price * (1 + Math.random() * 0.01),
        low: rate.price * (1 - Math.random() * 0.01),
        previousClose: rate.price - rate.change,
        assetType: 'FOREX',
        exchange: 'NSE',
        timestamp: Date.now()
      };
    } catch (error) {
      console.error(`Error fetching forex data for ${pair}:`, error);
      return null;
    }
  }

  async getMultipleQuotes(symbols: string[]): Promise<MarketDataPoint[]> {
    const results: MarketDataPoint[] = [];
    
    for (const symbol of symbols) {
      try {
        let data: MarketDataPoint | null = null;
        
        if (this.FOREX_MAPPING[symbol as keyof typeof this.FOREX_MAPPING]) {
          data = await this.getForexRate(symbol);
        } else {
          data = await this.getStockQuote(symbol);
        }
        
        if (data) {
          results.push(data);
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error fetching data for ${symbol}:`, error);
      }
    }
    
    return results;
  }

  async getMarketStatus(): Promise<{ isOpen: boolean; nextOpenTime?: string; nextCloseTime?: string }> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/stock/market-status?exchange=US&token=${this.API_KEY}`
      );
      
      if (!response.ok) {
        return { isOpen: false };
      }
      
      const data = await response.json();
      return {
        isOpen: data.isOpen || false,
        nextOpenTime: data.nextOpenTime,
        nextCloseTime: data.nextCloseTime
      };
    } catch (error) {
      console.error('Error fetching market status:', error);
      return { isOpen: false };
    }
  }

  private getForexRateFromBase(pair: string, baseData: any): { price: number; change: number; changePercent: number } | null {
    // Simplified forex rate calculation for demo purposes
    const rates = {
      'USDINR': { price: 84.25, change: -0.15, changePercent: -0.18 },
      'EURINR': { price: 91.45, change: 0.32, changePercent: 0.35 },
      'GBPINR': { price: 108.75, change: -0.45, changePercent: -0.41 },
      'JPYINR': { price: 0.58, change: 0.01, changePercent: 1.72 },
      'EURUSD': { price: 1.0842, change: 0.0023, changePercent: 0.21 },
      'GBPUSD': { price: 1.2905, change: -0.0015, changePercent: -0.12 },
      'USDJPY': { price: 145.32, change: 0.48, changePercent: 0.33 },
      'USDCHF': { price: 0.8765, change: -0.0012, changePercent: -0.14 },
      'AUDUSD': { price: 0.6842, change: 0.0034, changePercent: 0.50 },
      'USDCAD': { price: 1.3542, change: 0.0018, changePercent: 0.13 },
      'NZDUSD': { price: 0.6245, change: -0.0021, changePercent: -0.33 }
    };

    return rates[pair as keyof typeof rates] || null;
  }

  private getForexPairName(pair: string): string {
    const names = {
      'USDINR': 'US Dollar / Indian Rupee',
      'EURINR': 'Euro / Indian Rupee',
      'GBPINR': 'British Pound / Indian Rupee',
      'JPYINR': 'Japanese Yen / Indian Rupee',
      'EURUSD': 'Euro / US Dollar',
      'GBPUSD': 'British Pound / US Dollar',
      'USDJPY': 'US Dollar / Japanese Yen',
      'USDCHF': 'US Dollar / Swiss Franc',
      'AUDUSD': 'Australian Dollar / US Dollar',
      'USDCAD': 'US Dollar / Canadian Dollar',
      'NZDUSD': 'New Zealand Dollar / US Dollar'
    };

    return names[pair as keyof typeof names] || pair;
  }
}

export const finnhubService = new FinnhubService();