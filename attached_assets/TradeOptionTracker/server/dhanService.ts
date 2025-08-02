import type { User } from "@shared/schema";

interface DhanOrderRequest {
  dhanClientId: string;
  transactionType: "BUY" | "SELL";
  exchangeSegment: string;
  productType: string;
  orderType: string;
  validity: string;
  securityId: string;
  quantity: number;
  price: number;
  afterMarketOrder?: boolean;
  boProfitValue?: number;
  boStopLossValue?: number;
}

interface DhanOrderResponse {
  orderId: string;
  orderStatus: string;
  message: string;
}

interface DhanQuoteResponse {
  symbol: string;
  ltp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  change: number;
  changePercent: number;
}

export class DhanAPIService {
  private baseUrl = "https://api.dhan.co";
  
  constructor(private accessToken: string) {}

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'access-token': this.accessToken,
        'Accept': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Dhan API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Order Management
  async placeOrder(orderData: DhanOrderRequest): Promise<DhanOrderResponse> {
    return this.makeRequest<DhanOrderResponse>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async modifyOrder(orderId: string, modifications: Partial<DhanOrderRequest>): Promise<DhanOrderResponse> {
    return this.makeRequest<DhanOrderResponse>(`/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify(modifications),
    });
  }

  async cancelOrder(orderId: string): Promise<DhanOrderResponse> {
    return this.makeRequest<DhanOrderResponse>(`/orders/${orderId}`, {
      method: 'DELETE',
    });
  }

  async getOrderHistory(dhanClientId: string): Promise<any[]> {
    return this.makeRequest<any[]>(`/orders/${dhanClientId}`);
  }

  // Market Data
  async getQuote(symbol: string, exchangeSegment: string = "NSE_EQ"): Promise<DhanQuoteResponse> {
    return this.makeRequest<DhanQuoteResponse>(`/marketdata/quote`, {
      method: 'POST',
      body: JSON.stringify({
        exchangeSegment,
        securityId: symbol,
      }),
    });
  }

  async getMultipleQuotes(symbols: { exchangeSegment: string; securityId: string }[]): Promise<DhanQuoteResponse[]> {
    return this.makeRequest<DhanQuoteResponse[]>(`/marketdata/quote`, {
      method: 'POST',
      body: JSON.stringify({
        instruments: symbols,
      }),
    });
  }

  // Portfolio Management
  async getPositions(dhanClientId: string): Promise<any[]> {
    return this.makeRequest<any[]>(`/positions/${dhanClientId}`);
  }

  async getHoldings(dhanClientId: string): Promise<any[]> {
    return this.makeRequest<any[]>(`/holdings/${dhanClientId}`);
  }

  async getFunds(dhanClientId: string): Promise<any> {
    return this.makeRequest<any>(`/funds/${dhanClientId}`);
  }

  // Account Information
  async getProfile(): Promise<any> {
    return this.makeRequest<any>('/profile');
  }

  // Symbol mapping for different asset types
  private getSecurityId(symbol: string, assetType: string): string {
    // This would need a comprehensive mapping based on Dhan's security IDs
    // For now, returning symbol as-is, but in production you'd need proper mapping
    const symbolMap: Record<string, string> = {
      'RELIANCE': '1333',
      'TCS': '11536',
      'INFY': '1594',
      'HDFCBANK': '1333',
      // Add more mappings as needed
    };
    
    return symbolMap[symbol] || symbol;
  }

  // Convert our trade format to Dhan API format
  convertToDehanOrder(trade: any, user: User): DhanOrderRequest {
    return {
      dhanClientId: user.dhanClientId || '',
      transactionType: trade.side,
      exchangeSegment: trade.exchangeSegment || 'NSE_EQ',
      productType: trade.productType || 'CNC',
      orderType: trade.orderType || 'MARKET',
      validity: trade.validity || 'DAY',
      securityId: this.getSecurityId(trade.symbol, trade.assetType),
      quantity: Math.floor(trade.lotSize),
      price: trade.orderType === 'MARKET' ? 0 : (trade.entryPrice || 0),
      afterMarketOrder: false,
      boProfitValue: trade.takeProfit || 0,
      boStopLossValue: trade.stopLoss || 0,
    };
  }
}

// Factory function to create Dhan service instance
export function createDhanService(user: User): DhanAPIService | null {
  if (!user.dhanAccessToken) {
    return null;
  }
  return new DhanAPIService(user.dhanAccessToken);
}

// Simulate Dhan API for development/demo mode
export class SimulatedDhanService extends DhanAPIService {
  constructor() {
    super('simulated-token');
  }

  async placeOrder(orderData: DhanOrderRequest): Promise<DhanOrderResponse> {
    // Simulate successful order placement
    return {
      orderId: `SIM_${Date.now()}`,
      orderStatus: 'PENDING',
      message: 'Order placed successfully (Simulated)',
    };
  }

  async getQuote(symbol: string): Promise<DhanQuoteResponse> {
    // Simulate market data with realistic prices
    const basePrice = Math.random() * 1000 + 100;
    const change = (Math.random() - 0.5) * 20;
    
    return {
      symbol,
      ltp: basePrice,
      open: basePrice - 5,
      high: basePrice + 10,
      low: basePrice - 8,
      close: basePrice - change,
      volume: Math.floor(Math.random() * 1000000),
      change,
      changePercent: (change / basePrice) * 100,
    };
  }

  async getPositions(): Promise<any[]> {
    return []; // Return empty positions for simulation
  }

  async getHoldings(): Promise<any[]> {
    return []; // Return empty holdings for simulation
  }

  async getFunds(): Promise<any> {
    return {
      availableMargin: 100000,
      utilizedMargin: 25000,
      totalMargin: 125000,
    };
  }
}