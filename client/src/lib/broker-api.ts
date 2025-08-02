import { apiRequest } from "@/lib/queryClient";

export interface BrokerTradeRequest {
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  orderType: 'MARKET' | 'LIMIT';
  price?: number;
  broker: string;
}

export interface BrokerApiResponse {
  success: boolean;
  orderId?: string;
  message: string;
  error?: string;
}

// Broker API integration layer
export class BrokerApi {
  private static instance: BrokerApi;
  
  static getInstance(): BrokerApi {
    if (!BrokerApi.instance) {
      BrokerApi.instance = new BrokerApi();
    }
    return BrokerApi.instance;
  }

  // Execute trade through broker API
  async executeTrade(tradeRequest: BrokerTradeRequest): Promise<BrokerApiResponse> {
    try {
      console.log('Executing trade through broker API:', tradeRequest);
      
      // In production, this would make actual API calls to broker endpoints
      // For now, simulate the trade execution
      const response = await apiRequest('POST', '/api/broker/execute-trade', tradeRequest);
      const result = await response.json();
      
      if (response.ok) {
        return {
          success: true,
          orderId: result.orderId || `ORD_${Date.now()}`,
          message: `Trade executed successfully via ${tradeRequest.broker.toUpperCase()}`
        };
      } else {
        return {
          success: false,
          message: result.message || 'Trade execution failed',
          error: result.error
        };
      }
    } catch (error) {
      console.error('Broker API error:', error);
      return {
        success: false,
        message: 'Failed to execute trade',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Get account balance and positions
  async getAccountInfo(broker: string): Promise<any> {
    try {
      const response = await apiRequest('GET', `/api/broker/account?broker=${broker}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch account info:', error);
      return null;
    }
  }

  // Test broker connection
  async testConnection(broker: string, credentials: any): Promise<boolean> {
    try {
      const response = await apiRequest('POST', '/api/broker-configs/test', {
        broker,
        ...credentials
      });
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('Broker connection test failed:', error);
      return false;
    }
  }
}

export const brokerApi = BrokerApi.getInstance();