import {
  users,
  pineScripts,
  trades,
  positions,
  type User,
  type UpsertUser,
  type PineScript,
  type InsertPineScript,
  type Trade,
  type InsertTrade,
  type Position,
  type InsertPosition,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Pine Script operations
  getPineScriptsByUser(userId: string): Promise<PineScript[]>;
  getPineScriptsByUserAndIndex(userId: string, assignedIndex: string): Promise<PineScript[]>;
  createPineScript(pineScript: InsertPineScript): Promise<PineScript>;
  updatePineScript(id: string, userId: string, updates: Partial<InsertPineScript>): Promise<PineScript | undefined>;
  deletePineScript(id: string, userId: string): Promise<boolean>;
  
  // Trade operations
  getTradesByUser(userId: string): Promise<Trade[]>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: string, userId: string, updates: Partial<InsertTrade>): Promise<Trade | undefined>;
  
  // Position operations
  getPositionsByUser(userId: string): Promise<Position[]>;
  getActivePositionsByUser(userId: string): Promise<Position[]>;
  createPosition(position: InsertPosition): Promise<Position>;
  updatePosition(id: string, userId: string, updates: Partial<InsertPosition>): Promise<Position | undefined>;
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
  async getTradesByUser(userId: string): Promise<Trade[]> {
    return await db
      .select()
      .from(trades)
      .where(eq(trades.userId, userId))
      .orderBy(desc(trades.createdAt));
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
}

export const storage = new DatabaseStorage();
