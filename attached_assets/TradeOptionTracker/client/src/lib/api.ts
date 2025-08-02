import { apiRequest } from "./queryClient";
import type { InsertTrade, Trade } from "@shared/schema";

export const api = {
  // Get all trades
  getTrades: async (): Promise<Trade[]> => {
    const response = await apiRequest("GET", "/api/trades");
    return response.json();
  },

  // Create a new trade
  createTrade: async (trade: InsertTrade): Promise<Trade> => {
    const response = await apiRequest("POST", "/api/trades", trade);
    return response.json();
  },

  // Get statistics
  getStats: async (): Promise<{
    totalTrades: number;
    successfulTrades: number;
    pendingTrades: number;
    winRate: number;
  }> => {
    const response = await apiRequest("GET", "/api/stats");
    return response.json();
  },

  // Update trade status
  updateTradeStatus: async (id: number, status: string): Promise<Trade> => {
    const response = await apiRequest("PATCH", `/api/trades/${id}/status`, { status });
    return response.json();
  },
};
