/**
 * Metals-API Service for Commodities data
 * Free service for precious metals and commodities
 */

interface MetalsAPIData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  unit: string;
  isPositive: boolean;
  timestamp: number;
}

interface MetalsAPIResponse {
  success: boolean;
  timestamp: number;
  base: string;
  date: string;
  rates: {
    [key: string]: number;
  };
}

class MetalsAPIService {
  private readonly API_KEY = process.env.METALS_API_KEY || 'demo'; // Free tier key - user should replace with their own
  private readonly BASE_URL = 'https://metals-api.com/api/latest';
  
  // Supported commodities
  private readonly COMMODITIES = {
    'GOLD': { symbol: 'XAU', name: 'Gold', unit: 'USD/oz' },
    'SILVER': { symbol: 'XAG', name: 'Silver', unit: 'USD/oz' },
    'PLATINUM': { symbol: 'XPT', name: 'Platinum', unit: 'USD/oz' },
    'PALLADIUM': { symbol: 'XPD', name: 'Palladium', unit: 'USD/oz' },
    'COPPER': { symbol: 'CU', name: 'Copper', unit: 'USD/lb' },
    'ALUMINUM': { symbol: 'AL', name: 'Aluminum', unit: 'USD/lb' },
    'ZINC': { symbol: 'ZN', name: 'Zinc', unit: 'USD/lb' },
    'NICKEL': { symbol: 'NI', name: 'Nickel', unit: 'USD/lb' },
    'LEAD': { symbol: 'PB', name: 'Lead', unit: 'USD/lb' },
    'TIN': { symbol: 'SN', name: 'Tin', unit: 'USD/lb' },
    'CRUDE_OIL': { symbol: 'BRENT', name: 'Brent Crude Oil', unit: 'USD/bbl' },
    'NATURAL_GAS': { symbol: 'NG', name: 'Natural Gas', unit: 'USD/MMBtu' },
    'WHEAT': { symbol: 'WHEAT', name: 'Wheat', unit: 'USD/bu' },
    'CORN': { symbol: 'CORN', name: 'Corn', unit: 'USD/bu' },
    'SOYBEANS': { symbol: 'SOYBEAN', name: 'Soybeans', unit: 'USD/bu' },
    'RICE': { symbol: 'RICE', name: 'Rice', unit: 'USD/cwt' },
    'COFFEE': { symbol: 'COFFEE', name: 'Coffee', unit: 'USD/lb' },
    'SUGAR': { symbol: 'SUGAR', name: 'Sugar', unit: 'USD/lb' },
    'COTTON': { symbol: 'COTTON', name: 'Cotton', unit: 'USD/lb' },
    'COCOA': { symbol: 'COCOA', name: 'Cocoa', unit: 'USD/mt' }
  };

  // Base prices for calculation (approximate current market values)
  private readonly BASE_PRICES = {
    'GOLD': 2000.00,
    'SILVER': 25.00,
    'PLATINUM': 1000.00,
    'PALLADIUM': 1800.00,
    'COPPER': 4.20,
    'ALUMINUM': 0.85,
    'ZINC': 1.15,
    'NICKEL': 8.50,
    'LEAD': 0.95,
    'TIN': 12.00,
    'CRUDE_OIL': 80.00,
    'NATURAL_GAS': 3.50,
    'WHEAT': 6.50,
    'CORN': 4.80,
    'SOYBEANS': 13.50,
    'RICE': 16.00,
    'COFFEE': 1.75,
    'SUGAR': 0.25,
    'COTTON': 0.75,
    'COCOA': 2800.00
  };

  // Rate limiting
  private lastApiCall = 0;
  private readonly MIN_CALL_INTERVAL = 1000; // 1 second between calls

  private async rateLimitedFetch(url: string): Promise<Response> {
    const now = Date.now();
    const timeSinceLastCall = now - this.lastApiCall;
    
    if (timeSinceLastCall < this.MIN_CALL_INTERVAL) {
      await new Promise(resolve => setTimeout(resolve, this.MIN_CALL_INTERVAL - timeSinceLastCall));
    }
    
    this.lastApiCall = Date.now();
    return fetch(url);
  }

  async getCommodityQuote(commodity: string): Promise<MetalsAPIData | null> {
    try {
      const commodityInfo = this.COMMODITIES[commodity as keyof typeof this.COMMODITIES];
      if (!commodityInfo) {
        console.error(`Unsupported commodity: ${commodity}`);
        return null;
      }

      // For metals, use metals-api.com
      if (['GOLD', 'SILVER', 'PLATINUM', 'PALLADIUM'].includes(commodity)) {
        return await this.getMetalsAPIQuote(commodity);
      }

      // For other commodities, use simulated realistic data
      return this.getSimulatedCommodityData(commodity);
    } catch (error) {
      console.error(`Error fetching commodity data for ${commodity}:`, error);
      return null;
    }
  }

  private async getMetalsAPIQuote(metal: string): Promise<MetalsAPIData | null> {
    try {
      const metalInfo = this.COMMODITIES[metal as keyof typeof this.COMMODITIES];
      const url = `${this.BASE_URL}?access_key=${this.API_KEY}&symbols=${metalInfo.symbol}`;
      
      const response = await this.rateLimitedFetch(url);
      
      if (!response.ok) {
        console.error(`Metals API error for ${metal}: ${response.status}`);
        return this.getSimulatedCommodityData(metal);
      }

      const data = await response.json();
      
      if (!data.success || !data.rates) {
        console.error(`Metals API returned error for ${metal}:`, data);
        return this.getSimulatedCommodityData(metal);
      }

      const rate = data.rates[metalInfo.symbol];
      if (!rate) {
        return this.getSimulatedCommodityData(metal);
      }

      // Convert rate to actual price (metals API returns inverse rates)
      const currentPrice = 1 / rate;
      const basePrice = this.BASE_PRICES[metal as keyof typeof this.BASE_PRICES];
      const change = currentPrice - basePrice;
      const changePercent = (change / basePrice) * 100;

      return {
        symbol: metal,
        name: metalInfo.name,
        price: parseFloat(currentPrice.toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(changePercent.toFixed(2)),
        unit: metalInfo.unit,
        isPositive: change >= 0,
        timestamp: data.timestamp || Date.now()
      };
    } catch (error) {
      console.error(`Error fetching Metals API data for ${metal}:`, error);
      return this.getSimulatedCommodityData(metal);
    }
  }

  private getSimulatedCommodityData(commodity: string): MetalsAPIData {
    const commodityInfo = this.COMMODITIES[commodity as keyof typeof this.COMMODITIES];
    const basePrice = this.BASE_PRICES[commodity as keyof typeof this.BASE_PRICES];
    
    // Generate realistic price movement (+/- 5%)
    const volatility = Math.random() * 0.1 - 0.05; // -5% to +5%
    const currentPrice = basePrice * (1 + volatility);
    const change = currentPrice - basePrice;
    const changePercent = (change / basePrice) * 100;

    return {
      symbol: commodity,
      name: commodityInfo.name,
      price: parseFloat(currentPrice.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      unit: commodityInfo.unit,
      isPositive: change >= 0,
      timestamp: Date.now()
    };
  }

  async getMultipleCommodityQuotes(commodities: string[]): Promise<MetalsAPIData[]> {
    const results: MetalsAPIData[] = [];
    
    // Process sequentially to respect rate limits
    for (const commodity of commodities) {
      const quote = await this.getCommodityQuote(commodity);
      if (quote) {
        results.push(quote);
      }
    }
    
    return results;
  }

  async getPopularCommodities(): Promise<MetalsAPIData[]> {
    const popularCommodities = ['GOLD', 'SILVER', 'CRUDE_OIL', 'NATURAL_GAS', 'COPPER', 'WHEAT'];
    return this.getMultipleCommodityQuotes(popularCommodities);
  }

  // Get all supported commodities
  getSupportedCommodities(): string[] {
    return Object.keys(this.COMMODITIES);
  }

  // Get commodity details
  getCommodityDetails(commodity: string) {
    return this.COMMODITIES[commodity as keyof typeof this.COMMODITIES];
  }

  // Get historical data (simulated for demo)
  async getHistoricalData(commodity: string, days: number = 30): Promise<any[]> {
    const commodityInfo = this.COMMODITIES[commodity as keyof typeof this.COMMODITIES];
    if (!commodityInfo) return [];

    const basePrice = this.BASE_PRICES[commodity as keyof typeof this.BASE_PRICES];
    const historicalData = [];
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const volatility = Math.random() * 0.06 - 0.03; // -3% to +3%
      const price = basePrice * (1 + volatility);
      
      historicalData.push({
        date: date.toISOString().split('T')[0],
        price: parseFloat(price.toFixed(2)),
        timestamp: date.getTime()
      });
    }
    
    return historicalData;
  }
}

export const metalsAPIService = new MetalsAPIService();