import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Pine Script strategies table
export const pineScripts = pgTable("pine_scripts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  code: text("code").notNull(),
  description: text("description"),
  category: varchar("category").default("custom"), // custom, momentum, mean_reversion, etc.
  assignedIndex: varchar("assigned_index"), // NIFTY50, BANKNIFTY, etc.
  isActive: boolean("is_active").default(false),
  timeframe: varchar("timeframe").default("15m"),
  broker: varchar("broker").default("dhan"),
  autoExecute: boolean("auto_execute").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Trades table
export const trades = pgTable("trades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  symbol: varchar("symbol").notNull(),
  side: varchar("side").notNull(), // BUY, SELL
  quantity: integer("quantity").notNull(),
  entryPrice: decimal("entry_price", { precision: 10, scale: 2 }).notNull(),
  exitPrice: decimal("exit_price", { precision: 10, scale: 2 }),
  takeProfit: decimal("take_profit", { precision: 10, scale: 2 }),
  stopLoss: decimal("stop_loss", { precision: 10, scale: 2 }),
  pnl: decimal("pnl", { precision: 10, scale: 2 }),
  status: varchar("status").notNull().default("OPEN"), // OPEN, CLOSED, EXECUTED, PENDING
  broker: varchar("broker").notNull(), // dhan, groww
  source: varchar("source").default("MANUAL"), // MANUAL, WEBHOOK, STRATEGY
  strategyId: varchar("strategy_id").references(() => pineScripts.id),
  signalType: varchar("signal_type"), // BUY, SELL, ENTRY, EXIT
  executionStatus: varchar("execution_status").default("PENDING"), // PENDING, EXECUTED, FAILED
  webhookPayload: jsonb("webhook_payload"), // Store original webhook data
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_trades_user_id").on(table.userId),
  index("idx_trades_symbol").on(table.symbol),
  index("idx_trades_created_at").on(table.createdAt),
  index("idx_trades_user_symbol").on(table.userId, table.symbol),
]);

// Trading positions table
export const positions = pgTable("positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  symbol: varchar("symbol").notNull(),
  side: varchar("side").notNull(), // LONG, SHORT
  quantity: integer("quantity").notNull(),
  avgPrice: decimal("avg_price", { precision: 10, scale: 2 }).notNull(),
  currentPrice: decimal("current_price", { precision: 10, scale: 2 }),
  unrealizedPnl: decimal("unrealized_pnl", { precision: 10, scale: 2 }),
  broker: varchar("broker").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertPineScriptSchema = createInsertSchema(pineScripts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTradeSchema = createInsertSchema(trades).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPositionSchema = createInsertSchema(positions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Broker configurations table
export const brokerConfigs = pgTable("broker_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  broker: varchar("broker").notNull(), // dhan, groww, zerodha
  clientId: varchar("client_id").notNull(),
  apiKey: varchar("api_key").notNull(),
  apiSecret: varchar("api_secret"),
  accessToken: varchar("access_token"),
  isActive: boolean("is_active").default(true),
  status: varchar("status").default("connected"), // connected, disconnected, testing
  lastConnected: timestamp("last_connected"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBrokerConfigSchema = createInsertSchema(brokerConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertPineScript = z.infer<typeof insertPineScriptSchema>;
export type PineScript = typeof pineScripts.$inferSelect;
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type Trade = typeof trades.$inferSelect;
export type InsertPosition = z.infer<typeof insertPositionSchema>;
export type Position = typeof positions.$inferSelect;
export type InsertBrokerConfig = z.infer<typeof insertBrokerConfigSchema>;
export type BrokerConfig = typeof brokerConfigs.$inferSelect;
