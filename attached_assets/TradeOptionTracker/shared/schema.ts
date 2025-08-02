import { pgTable, text, serial, decimal, timestamp, boolean, varchar, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  dhanClientId: varchar("dhan_client_id").unique(),
  dhanAccessToken: text("dhan_access_token"),
  dhanRefreshToken: text("dhan_refresh_token"),
  kycStatus: varchar("kyc_status", { length: 20 }).default("PENDING"),
  riskProfile: varchar("risk_profile", { length: 20 }).default("MODERATE"),
  tradingMode: varchar("trading_mode", { length: 20 }).default("SIMULATION"), // SIMULATION or LIVE
  preferences: jsonb("preferences").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  dhanOrderId: varchar("dhan_order_id").unique(),
  symbol: text("symbol").notNull(),
  side: text("side").notNull(), // 'BUY' or 'SELL'
  lotSize: decimal("lot_size", { precision: 10, scale: 4 }).notNull(),
  entryPrice: decimal("entry_price", { precision: 15, scale: 5 }),
  takeProfit: decimal("take_profit", { precision: 15, scale: 5 }),
  stopLoss: decimal("stop_loss", { precision: 15, scale: 5 }),
  orderType: text("order_type").notNull().default("MARKET"), // MARKET, LIMIT, SL, SL-M
  productType: text("product_type").notNull().default("CNC"), // CNC, MIS, NRML
  exchangeSegment: text("exchange_segment").notNull().default("NSE_EQ"),
  validity: text("validity").notNull().default("DAY"),
  executedQuantity: decimal("executed_quantity", { precision: 10, scale: 4 }).default("0"),
  executedPrice: decimal("executed_price", { precision: 15, scale: 5 }),
  status: text("status").notNull().default("PENDING"), // 'PENDING', 'COMPLETED', 'CANCELLED', 'REJECTED'
  source: text("source").notNull().default("MANUAL"), // 'MANUAL', 'TRADINGVIEW', 'DHAN_API'
  assetType: text("asset_type").notNull().default("EQUITY"), // EQUITY, FOREX, COMMODITY, CRYPTO, FNO
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const insertTradeSchema = createInsertSchema(trades).omit({
  id: true,
  timestamp: true,
  userId: true,
  dhanOrderId: true,
  executedQuantity: true,
  executedPrice: true,
}).extend({
  symbol: z.string().min(1, "Symbol is required"),
  side: z.enum(["BUY", "SELL"]),
  lotSize: z.number().min(0.01, "Lot size must be at least 0.01"),
  entryPrice: z.number().optional(),
  takeProfit: z.number().optional(),
  stopLoss: z.number().optional(),
  orderType: z.enum(["MARKET", "LIMIT", "SL", "SL-M"]).default("MARKET"),
  productType: z.enum(["CNC", "MIS", "NRML"]).default("CNC"),
  exchangeSegment: z.string().default("NSE_EQ"),
  validity: z.enum(["DAY", "IOC", "GTD"]).default("DAY"),
  status: z.string().default("PENDING"),
  source: z.string().default("MANUAL"),
  assetType: z.enum(["EQUITY", "FOREX", "COMMODITY", "CRYPTO", "FNO"]).default("EQUITY"),
});

export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type Trade = typeof trades.$inferSelect;

// New types for additional tables
export type Watchlist = typeof watchlists.$inferSelect;
export type InsertWatchlist = typeof watchlists.$inferInsert;

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

export type Position = typeof positions.$inferSelect;
export type InsertPosition = typeof positions.$inferInsert;

export type MarketData = typeof marketData.$inferSelect;
export type InsertMarketData = typeof marketData.$inferInsert;

// Trading symbols enum for frontend validation
export const TRADING_SYMBOLS = [
  // Forex Pairs
  { value: "EURUSD", label: "EUR/USD", category: "Forex" },
  { value: "GBPUSD", label: "GBP/USD", category: "Forex" },
  { value: "USDJPY", label: "USD/JPY", category: "Forex" },
  { value: "USDCAD", label: "USD/CAD", category: "Forex" },
  { value: "AUDUSD", label: "AUD/USD", category: "Forex" },
  { value: "USDINR", label: "USD/INR", category: "Forex" },
  
  // Indian Stocks (NSE)
  { value: "RELIANCE", label: "Reliance Industries", category: "Indian Stocks" },
  { value: "TCS", label: "Tata Consultancy Services", category: "Indian Stocks" },
  { value: "INFY", label: "Infosys Limited", category: "Indian Stocks" },
  { value: "HDFCBANK", label: "HDFC Bank", category: "Indian Stocks" },
  { value: "ICICIBANK", label: "ICICI Bank", category: "Indian Stocks" },
  { value: "BHARTIARTL", label: "Bharti Airtel", category: "Indian Stocks" },
  { value: "ITC", label: "ITC Limited", category: "Indian Stocks" },
  { value: "SBIN", label: "State Bank of India", category: "Indian Stocks" },
  { value: "LT", label: "Larsen & Toubro", category: "Indian Stocks" },
  { value: "ADANIGREEN", label: "Adani Green Energy", category: "Indian Stocks" },
  
  // Commodities
  { value: "XAUUSD", label: "Gold/USD", category: "Commodities" },
  { value: "XAGUSD", label: "Silver/USD", category: "Commodities" },
  { value: "XPTUSD", label: "Platinum/USD", category: "Commodities" },
  { value: "XPDUSD", label: "Palladium/USD", category: "Commodities" },
  { value: "WTICOUSD", label: "Crude Oil WTI", category: "Commodities" },
  { value: "BRENTOIL", label: "Brent Oil", category: "Commodities" },
  { value: "NATGAS", label: "Natural Gas", category: "Commodities" },
  
  // Cryptocurrencies
  { value: "BTCUSD", label: "Bitcoin/USD", category: "Crypto" },
  { value: "ETHUSD", label: "Ethereum/USD", category: "Crypto" },
  { value: "BNBUSD", label: "Binance Coin/USD", category: "Crypto" },
  { value: "SOLUSD", label: "Solana/USD", category: "Crypto" },
  { value: "ADAUSD", label: "Cardano/USD", category: "Crypto" },
  { value: "MATICUSD", label: "Polygon/USD", category: "Crypto" },
  
  // US Indices & ETFs
  { value: "SPY", label: "SPDR S&P 500 ETF", category: "US Markets" },
  { value: "QQQ", label: "Invesco QQQ Trust", category: "US Markets" },
  { value: "IWM", label: "iShares Russell 2000 ETF", category: "US Markets" },
  { value: "DIA", label: "SPDR Dow Jones ETF", category: "US Markets" },
  
  // Individual US Stocks
  { value: "AAPL", label: "Apple Inc.", category: "US Stocks" },
  { value: "MSFT", label: "Microsoft Corp.", category: "US Stocks" },
  { value: "GOOGL", label: "Alphabet Inc.", category: "US Stocks" },
  { value: "AMZN", label: "Amazon.com Inc.", category: "US Stocks" },
  { value: "TSLA", label: "Tesla Inc.", category: "US Stocks" },
  { value: "NVDA", label: "NVIDIA Corp.", category: "US Stocks" },
] as const;

// Watchlist table for user's favorite symbols
export const watchlists = pgTable("watchlists", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull().default("My Watchlist"),
  symbols: jsonb("symbols").notNull().default([]), // Array of symbol objects
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Price alerts table
export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  symbol: text("symbol").notNull(),
  condition: text("condition").notNull(), // ABOVE, BELOW, CROSSOVER
  targetPrice: decimal("target_price", { precision: 15, scale: 5 }).notNull(),
  currentPrice: decimal("current_price", { precision: 15, scale: 5 }),
  isActive: boolean("is_active").default(true),
  triggeredAt: timestamp("triggered_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Portfolio positions table
export const positions = pgTable("positions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  symbol: text("symbol").notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 4 }).notNull(),
  averagePrice: decimal("average_price", { precision: 15, scale: 5 }).notNull(),
  currentPrice: decimal("current_price", { precision: 15, scale: 5 }),
  marketValue: decimal("market_value", { precision: 15, scale: 2 }),
  pnl: decimal("pnl", { precision: 15, scale: 2 }),
  pnlPercentage: decimal("pnl_percentage", { precision: 10, scale: 4 }),
  assetType: text("asset_type").notNull().default("EQUITY"),
  exchangeSegment: text("exchange_segment").notNull().default("NSE_EQ"),
  productType: text("product_type").notNull().default("CNC"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Market data cache table
export const marketData = pgTable("market_data", {
  id: serial("id").primaryKey(),
  symbol: text("symbol").notNull().unique(),
  ltp: decimal("ltp", { precision: 15, scale: 5 }),
  open: decimal("open", { precision: 15, scale: 5 }),
  high: decimal("high", { precision: 15, scale: 5 }),
  low: decimal("low", { precision: 15, scale: 5 }),
  close: decimal("close", { precision: 15, scale: 5 }),
  volume: decimal("volume", { precision: 15, scale: 0 }),
  change: decimal("change", { precision: 15, scale: 5 }),
  changePercent: decimal("change_percent", { precision: 10, scale: 4 }),
  assetType: text("asset_type").notNull(),
  exchangeSegment: text("exchange_segment"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const TRADE_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REJECTED", label: "Rejected" },
  { value: "STOPPED_OUT", label: "Stopped Out" },
] as const;

export const ORDER_TYPES = [
  { value: "MARKET", label: "Market" },
  { value: "LIMIT", label: "Limit" },
  { value: "SL", label: "Stop Loss" },
  { value: "SL-M", label: "Stop Loss Market" },
] as const;

export const PRODUCT_TYPES = [
  { value: "CNC", label: "Cash & Carry" },
  { value: "MIS", label: "Margin Intraday" },
  { value: "NRML", label: "Normal" },
] as const;

export const ASSET_TYPES = [
  { value: "EQUITY", label: "Equity" },
  { value: "FOREX", label: "Forex" },
  { value: "COMMODITY", label: "Commodity" },
  { value: "CRYPTO", label: "Cryptocurrency" },
  { value: "FNO", label: "Futures & Options" },
] as const;
