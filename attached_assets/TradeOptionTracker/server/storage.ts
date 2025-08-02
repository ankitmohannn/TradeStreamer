import {
  users,
  trades,
  watchlists,
  alerts,
  positions,
  marketData,
  type User,
  type UpsertUser,
  type Trade,
  type InsertTrade,
  type Watchlist,
  type InsertWatchlist,
  type Alert,
  type InsertAlert,
  type Position,
  type InsertPosition,
  type MarketData,
  type InsertMarketData,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserDhanCredentials(userId: string, dhanClientId: string, accessToken: string, refreshToken?: string): Promise<User>;
  
  // Trade operations
  getTrade(id: number): Promise<Trade | undefined>;
  getAllTrades(userId?: string): Promise<Trade[]>;
  createTrade(trade: InsertTrade, userId?: string): Promise<Trade>;
  updateTradeStatus(id: number, status: string, dhanOrderId?: string): Promise<Trade | undefined>;
  updateTradeExecution(id: number, executedQuantity: number, executedPrice: number): Promise<Trade | undefined>;
  getTradesByStatus(status: string, userId?: string): Promise<Trade[]>;
  getTradesBySymbol(symbol: string, userId?: string): Promise<Trade[]>;
  getTradesCount(userId?: string): Promise<number>;
  getSuccessfulTradesCount(userId?: string): Promise<number>;
  getPendingTradesCount(userId?: string): Promise<number>;
  
  // Watchlist operations
  getWatchlists(userId: string): Promise<Watchlist[]>;
  createWatchlist(watchlist: InsertWatchlist): Promise<Watchlist>;
  updateWatchlist(id: number, symbols: any[]): Promise<Watchlist | undefined>;
  deleteWatchlist(id: number): Promise<boolean>;
  
  // Alert operations
  getAlerts(userId: string): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  updateAlert(id: number, updates: Partial<Alert>): Promise<Alert | undefined>;
  deleteAlert(id: number): Promise<boolean>;
  getActiveAlerts(): Promise<Alert[]>;
  
  // Position operations
  getPositions(userId: string): Promise<Position[]>;
  upsertPosition(position: InsertPosition): Promise<Position>;
  updatePositionPnL(id: number, currentPrice: number, marketValue: number, pnl: number, pnlPercentage: number): Promise<Position | undefined>;
  deletePosition(id: number): Promise<boolean>;
  
  // Market data operations
  getMarketData(symbol: string): Promise<MarketData | undefined>;
  upsertMarketData(data: InsertMarketData): Promise<MarketData>;
  getMarketDataByAssetType(assetType: string): Promise<MarketData[]>;
  updateMarketDataPrices(symbol: string, prices: Partial<MarketData>): Promise<MarketData | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Trade operations
  async getTrade(id: number): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade;
  }

  async getAllTrades(userId?: string): Promise<Trade[]> {
    if (userId) {
      return await db
        .select()
        .from(trades)
        .where(eq(trades.userId, userId))
        .orderBy(trades.timestamp);
    }
    return await db.select().from(trades).orderBy(trades.timestamp);
  }

  async createTrade(insertTrade: InsertTrade, userId?: string): Promise<Trade> {
    const [trade] = await db
      .insert(trades)
      .values({
        ...insertTrade,
        userId: userId || null,
        lotSize: insertTrade.lotSize.toString(),
        entryPrice: insertTrade.entryPrice?.toString() || null,
        takeProfit: insertTrade.takeProfit?.toString() || null,
        stopLoss: insertTrade.stopLoss?.toString() || null,
      })
      .returning();
    return trade;
  }

  async updateUserDhanCredentials(userId: string, dhanClientId: string, accessToken: string, refreshToken?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        dhanClientId,
        dhanAccessToken: accessToken,
        dhanRefreshToken: refreshToken,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateTradeExecution(id: number, executedQuantity: number, executedPrice: number): Promise<Trade | undefined> {
    const [trade] = await db
      .update(trades)
      .set({
        executedQuantity: executedQuantity.toString(),
        executedPrice: executedPrice.toString(),
        status: "COMPLETED",
      })
      .where(eq(trades.id, id))
      .returning();
    return trade;
  }

  // Watchlist operations
  async getWatchlists(userId: string): Promise<Watchlist[]> {
    return await db
      .select()
      .from(watchlists)
      .where(eq(watchlists.userId, userId))
      .orderBy(watchlists.createdAt);
  }

  async createWatchlist(watchlist: InsertWatchlist): Promise<Watchlist> {
    const [newWatchlist] = await db
      .insert(watchlists)
      .values(watchlist)
      .returning();
    return newWatchlist;
  }

  async updateWatchlist(id: number, symbols: any[]): Promise<Watchlist | undefined> {
    const [watchlist] = await db
      .update(watchlists)
      .set({
        symbols,
        updatedAt: new Date(),
      })
      .where(eq(watchlists.id, id))
      .returning();
    return watchlist;
  }

  async deleteWatchlist(id: number): Promise<boolean> {
    const result = await db
      .delete(watchlists)
      .where(eq(watchlists.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Alert operations
  async getAlerts(userId: string): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(eq(alerts.userId, userId))
      .orderBy(desc(alerts.createdAt));
  }

  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [newAlert] = await db
      .insert(alerts)
      .values(alert)
      .returning();
    return newAlert;
  }

  async updateAlert(id: number, updates: Partial<Alert>): Promise<Alert | undefined> {
    const [alert] = await db
      .update(alerts)
      .set(updates)
      .where(eq(alerts.id, id))
      .returning();
    return alert;
  }

  async deleteAlert(id: number): Promise<boolean> {
    const result = await db
      .delete(alerts)
      .where(eq(alerts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getActiveAlerts(): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(eq(alerts.isActive, true));
  }

  // Position operations
  async getPositions(userId: string): Promise<Position[]> {
    return await db
      .select()
      .from(positions)
      .where(eq(positions.userId, userId))
      .orderBy(desc(positions.lastUpdated));
  }

  async upsertPosition(position: InsertPosition): Promise<Position> {
    const [existingPosition] = await db
      .select()
      .from(positions)
      .where(
        and(
          eq(positions.userId, position.userId),
          eq(positions.symbol, position.symbol)
        )
      );

    if (existingPosition) {
      const [updatedPosition] = await db
        .update(positions)
        .set({
          ...position,
          lastUpdated: new Date(),
        })
        .where(eq(positions.id, existingPosition.id))
        .returning();
      return updatedPosition;
    } else {
      const [newPosition] = await db
        .insert(positions)
        .values(position)
        .returning();
      return newPosition;
    }
  }

  async updatePositionPnL(id: number, currentPrice: number, marketValue: number, pnl: number, pnlPercentage: number): Promise<Position | undefined> {
    const [position] = await db
      .update(positions)
      .set({
        currentPrice: currentPrice.toString(),
        marketValue: marketValue.toString(),
        pnl: pnl.toString(),
        pnlPercentage: pnlPercentage.toString(),
        lastUpdated: new Date(),
      })
      .where(eq(positions.id, id))
      .returning();
    return position;
  }

  async deletePosition(id: number): Promise<boolean> {
    const result = await db
      .delete(positions)
      .where(eq(positions.id, id));
    return result.rowCount > 0;
  }

  // Market data operations
  async getMarketData(symbol: string): Promise<MarketData | undefined> {
    const [data] = await db
      .select()
      .from(marketData)
      .where(eq(marketData.symbol, symbol));
    return data;
  }

  async upsertMarketData(data: InsertMarketData): Promise<MarketData> {
    const [existing] = await db
      .select()
      .from(marketData)
      .where(eq(marketData.symbol, data.symbol));

    if (existing) {
      const [updated] = await db
        .update(marketData)
        .set({
          ...data,
          lastUpdated: new Date(),
        })
        .where(eq(marketData.symbol, data.symbol))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(marketData)
        .values(data)
        .returning();
      return created;
    }
  }

  async getMarketDataByAssetType(assetType: string): Promise<MarketData[]> {
    return await db
      .select()
      .from(marketData)
      .where(eq(marketData.assetType, assetType))
      .orderBy(desc(marketData.lastUpdated));
  }

  async updateMarketDataPrices(symbol: string, prices: Partial<MarketData>): Promise<MarketData | undefined> {
    const [data] = await db
      .update(marketData)
      .set({
        ...prices,
        lastUpdated: new Date(),
      })
      .where(eq(marketData.symbol, symbol))
      .returning();
    return data;
  }

  async updateTradeStatus(id: number, status: string, dhanOrderId?: string): Promise<Trade | undefined> {
    const updateData: any = { status };
    if (dhanOrderId) {
      updateData.dhanOrderId = dhanOrderId;
    }
    
    const [trade] = await db
      .update(trades)
      .set(updateData)
      .where(eq(trades.id, id))
      .returning();
    return trade;
  }

  async getTradesByStatus(status: string, userId?: string): Promise<Trade[]> {
    if (userId) {
      return await db
        .select()
        .from(trades)
        .where(and(eq(trades.status, status), eq(trades.userId, userId)));
    }
    return await db.select().from(trades).where(eq(trades.status, status));
  }

  async getTradesBySymbol(symbol: string, userId?: string): Promise<Trade[]> {
    if (userId) {
      return await db
        .select()
        .from(trades)
        .where(and(eq(trades.symbol, symbol), eq(trades.userId, userId)));
    }
    return await db.select().from(trades).where(eq(trades.symbol, symbol));
  }

  async getTradesCount(userId?: string): Promise<number> {
    if (userId) {
      const result = await db.$count(trades, eq(trades.userId, userId));
      return result;
    }
    const result = await db.$count(trades);
    return result;
  }

  async getSuccessfulTradesCount(userId?: string): Promise<number> {
    if (userId) {
      const result = await db.$count(
        trades,
        and(eq(trades.status, "COMPLETED"), eq(trades.userId, userId))
      );
      return result;
    }
    const result = await db.$count(trades, eq(trades.status, "COMPLETED"));
    return result;
  }

  async getPendingTradesCount(userId?: string): Promise<number> {
    if (userId) {
      const result = await db.$count(
        trades,
        and(eq(trades.status, "PENDING"), eq(trades.userId, userId))
      );
      return result;
    }
    const result = await db.$count(trades, eq(trades.status, "PENDING"));
    return result;
  }
}

export const storage = new DatabaseStorage();
