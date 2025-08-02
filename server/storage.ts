import {
  users,
  pineScripts,
  trades,
  positions,
  brokerConfigs,
  type User,
  type UpsertUser,
  type PineScript,
  type InsertPineScript,
  type Trade,
  type InsertTrade,
  type Position,
  type InsertPosition,
  type BrokerConfig,
  type InsertBrokerConfig,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined>;
  
  // Pine Script operations
  getPineScriptsByUser(userId: string): Promise<PineScript[]>;
  getPineScriptsByUserAndIndex(userId: string, assignedIndex: string): Promise<PineScript[]>;
  createPineScript(pineScript: InsertPineScript): Promise<PineScript>;
  updatePineScript(id: string, userId: string, updates: Partial<InsertPineScript>): Promise<PineScript | undefined>;
  deletePineScript(id: string, userId: string): Promise<boolean>;
  
  // Trade operations
  getTradesByUser(userId: string, options?: { limit?: number; offset?: number; symbol?: string; source?: string; dateFrom?: Date; dateTo?: string }): Promise<Trade[]>;
  getTradesCountByUser(userId: string, filters?: { symbol?: string; source?: string; dateFrom?: Date; dateTo?: string }): Promise<number>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: string, userId: string, updates: Partial<InsertTrade>): Promise<Trade | undefined>;
  
  // Portfolio and analytics operations
  getPortfolioStats(userId: string): Promise<{
    totalValue: number;
    totalPnL: number;
    todaysPnL: number;
    winRate: number;
    totalTrades: number;
    activeTrades: number;
    activeStrategies: number;
  }>;
  
  // Position operations
  getPositionsByUser(userId: string): Promise<Position[]>;
  getActivePositionsByUser(userId: string): Promise<Position[]>;
  createPosition(position: InsertPosition): Promise<Position>;
  updatePosition(id: string, userId: string, updates: Partial<InsertPosition>): Promise<Position | undefined>;
  
  // Signal deduplication
  findDuplicateSignal(userId: string, strategyId: string, symbol: string, signalType: string, timestamp: Date, windowMinutes?: number): Promise<Trade | undefined>;
  
  // Broker configuration operations
  getBrokerConfigsByUser(userId: string): Promise<BrokerConfig[]>;
  createBrokerConfig(config: InsertBrokerConfig): Promise<BrokerConfig>;
  updateBrokerConfig(id: string, userId: string, updates: Partial<InsertBrokerConfig>): Promise<BrokerConfig | undefined>;
  deleteBrokerConfig(id: string, userId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations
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

  async updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Pine Script operations
  async getPineScriptsByUser(userId: string): Promise<PineScript[]> {
    return await db
      .select()
      .from(pineScripts)
      .where(eq(pineScripts.userId, userId))
      .orderBy(desc(pineScripts.createdAt));
  }

  async getPineScriptsByUserAndIndex(userId: string, assignedIndex: string): Promise<PineScript[]> {
    return await db
      .select()
      .from(pineScripts)
      .where(and(eq(pineScripts.userId, userId), eq(pineScripts.assignedIndex, assignedIndex)))
      .orderBy(desc(pineScripts.createdAt));
  }

  async createPineScript(pineScript: InsertPineScript): Promise<PineScript> {
    const [created] = await db
      .insert(pineScripts)
      .values(pineScript)
      .returning();
    return created;
  }

  async updatePineScript(id: string, userId: string, updates: Partial<InsertPineScript>): Promise<PineScript | undefined> {
    const [updated] = await db
      .update(pineScripts)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(pineScripts.id, id), eq(pineScripts.userId, userId)))
      .returning();
    return updated;
  }

  async deletePineScript(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(pineScripts)
      .where(and(eq(pineScripts.id, id), eq(pineScripts.userId, userId)));
    return (result.rowCount || 0) > 0;
  }

  // Trade operations
  async getTradesByUser(userId: string, options: { limit?: number; offset?: number; symbol?: string; source?: string; dateFrom?: Date; dateTo?: string } = {}): Promise<Trade[]> {
    const conditions = [eq(trades.userId, userId)];
    
    // Apply filters
    if (options.symbol) {
      conditions.push(eq(trades.symbol, options.symbol));
    }
    if (options.source) {
      conditions.push(eq(trades.source, options.source));
    }
    if (options.dateFrom) {
      conditions.push(sql`${trades.createdAt} >= ${options.dateFrom}`);
    }
    if (options.dateTo) {
      conditions.push(sql`${trades.createdAt} <= ${options.dateTo}`);
    }
    
    let baseQuery = db.select().from(trades).where(and(...conditions)).orderBy(desc(trades.createdAt));
    
    // Apply pagination using any to bypass type issues
    if (options.limit) {
      baseQuery = (baseQuery as any).limit(options.limit);
    }
    if (options.offset) {
      baseQuery = (baseQuery as any).offset(options.offset);
    }
    
    return await baseQuery;
  }
  
  async getTradesCountByUser(userId: string, filters: { symbol?: string; source?: string; dateFrom?: Date; dateTo?: string } = {}): Promise<number> {
    const conditions = [eq(trades.userId, userId)];
    
    if (filters.symbol) {
      conditions.push(eq(trades.symbol, filters.symbol));
    }
    if (filters.source) {
      conditions.push(eq(trades.source, filters.source));
    }
    if (filters.dateFrom) {
      conditions.push(sql`${trades.createdAt} >= ${filters.dateFrom}`);
    }
    if (filters.dateTo) {
      conditions.push(sql`${trades.createdAt} <= ${filters.dateTo}`);
    }
    
    const query = db.select({ count: sql<number>`count(*)` }).from(trades).where(and(...conditions));
    const result = await query;
    return result[0]?.count || 0;
  }

  async createTrade(trade: InsertTrade): Promise<Trade> {
    const [created] = await db
      .insert(trades)
      .values(trade)
      .returning();
    return created;
  }

  async updateTrade(id: string, userId: string, updates: Partial<InsertTrade>): Promise<Trade | undefined> {
    const [updated] = await db
      .update(trades)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(trades.id, id), eq(trades.userId, userId)))
      .returning();
    return updated;
  }

  // Position operations
  async getPositionsByUser(userId: string): Promise<Position[]> {
    return await db
      .select()
      .from(positions)
      .where(eq(positions.userId, userId))
      .orderBy(desc(positions.createdAt));
  }

  async getActivePositionsByUser(userId: string): Promise<Position[]> {
    return await db
      .select()
      .from(positions)
      .where(and(eq(positions.userId, userId), eq(positions.isActive, true)))
      .orderBy(desc(positions.createdAt));
  }

  async createPosition(position: InsertPosition): Promise<Position> {
    const [created] = await db
      .insert(positions)
      .values(position)
      .returning();
    return created;
  }

  async updatePosition(id: string, userId: string, updates: Partial<InsertPosition>): Promise<Position | undefined> {
    const [updated] = await db
      .update(positions)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(positions.id, id), eq(positions.userId, userId)))
      .returning();
    return updated;
  }
  
  // Portfolio and analytics operations
  async getPortfolioStats(userId: string): Promise<{
    totalValue: number;
    totalPnL: number;
    todaysPnL: number;
    winRate: number;
    totalTrades: number;
    activeTrades: number;
    activeStrategies: number;
  }> {
    // Get all trades for the user
    const allTrades = await db
      .select()
      .from(trades)
      .where(eq(trades.userId, userId));
    
    // Get active positions
    const activePositions = await db
      .select()
      .from(positions)
      .where(and(eq(positions.userId, userId), eq(positions.isActive, true)));
    
    // Get active strategies
    const activeStrategiesCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(pineScripts)
      .where(and(eq(pineScripts.userId, userId), eq(pineScripts.isActive, true)));
    
    // Calculate total P&L
    const totalPnL = allTrades.reduce((sum, trade) => {
      if (trade.pnl) {
        return sum + parseFloat(trade.pnl);
      }
      return sum;
    }, 0);
    
    // Calculate today's P&L
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaysPnL = allTrades
      .filter(trade => trade.createdAt && new Date(trade.createdAt) >= today)
      .reduce((sum, trade) => {
        if (trade.pnl) {
          return sum + parseFloat(trade.pnl);
        }
        return sum;
      }, 0);
    
    // Calculate win rate
    const closedTrades = allTrades.filter(trade => trade.status === 'CLOSED' && trade.pnl);
    const winningTrades = closedTrades.filter(trade => parseFloat(trade.pnl!) > 0);
    const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;
    
    // Calculate total portfolio value (simplified - in real implementation would include current positions value)
    const totalValue = activePositions.reduce((sum, position) => {
      const positionValue = parseFloat(position.avgPrice) * position.quantity;
      return sum + positionValue;
    }, 250000); // Starting with base amount
    
    return {
      totalValue: Math.round(totalValue),
      totalPnL: Math.round(totalPnL * 100) / 100,
      todaysPnL: Math.round(todaysPnL * 100) / 100,
      winRate: Math.round(winRate * 10) / 10,
      totalTrades: allTrades.length,
      activeTrades: allTrades.filter(trade => trade.status === 'OPEN' || trade.status === 'PENDING').length,
      activeStrategies: activeStrategiesCount[0]?.count || 0
    };
  }
  
  // Signal deduplication
  async findDuplicateSignal(userId: string, strategyId: string, symbol: string, signalType: string, timestamp: Date, windowMinutes: number = 5): Promise<Trade | undefined> {
    const windowStart = new Date(timestamp.getTime() - windowMinutes * 60000);
    const windowEnd = new Date(timestamp.getTime() + windowMinutes * 60000);
    
    const [duplicate] = await db
      .select()
      .from(trades)
      .where(
        and(
          eq(trades.userId, userId),
          eq(trades.strategyId, strategyId),
          eq(trades.symbol, symbol),
          eq(trades.signalType, signalType),
          sql`${trades.createdAt} >= ${windowStart}`,
          sql`${trades.createdAt} <= ${windowEnd}`
        )
      )
      .limit(1);
    
    return duplicate;
  }
  
  // Broker configuration operations
  async getBrokerConfigsByUser(userId: string): Promise<BrokerConfig[]> {
    return await db
      .select()
      .from(brokerConfigs)
      .where(eq(brokerConfigs.userId, userId))
      .orderBy(desc(brokerConfigs.createdAt));
  }

  async createBrokerConfig(config: InsertBrokerConfig): Promise<BrokerConfig> {
    const [created] = await db
      .insert(brokerConfigs)
      .values(config)
      .returning();
    return created;
  }

  async updateBrokerConfig(id: string, userId: string, updates: Partial<InsertBrokerConfig>): Promise<BrokerConfig | undefined> {
    const [updated] = await db
      .update(brokerConfigs)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(brokerConfigs.id, id), eq(brokerConfigs.userId, userId)))
      .returning();
    return updated;
  }

  async deleteBrokerConfig(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(brokerConfigs)
      .where(and(eq(brokerConfigs.id, id), eq(brokerConfigs.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }
}

export const storage = new DatabaseStorage();
