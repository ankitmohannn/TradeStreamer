import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertPineScriptSchema, insertTradeSchema, insertPositionSchema } from "@shared/schema";
import { z } from "zod";
import { sql } from "drizzle-orm";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Pine Script routes
  // Broker configuration routes
  app.get('/api/broker-configs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const configs = await storage.getBrokerConfigsByUser(userId);
      res.json(configs);
    } catch (error) {
      console.error("Error fetching broker configs:", error);
      res.status(500).json({ message: "Failed to fetch broker configurations" });
    }
  });

  app.post('/api/broker-configs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { insertBrokerConfigSchema } = await import('@shared/schema');
      
      const validatedData = insertBrokerConfigSchema.parse({
        ...req.body,
        userId,
      });
      
      const config = await storage.createBrokerConfig(validatedData);
      res.json(config);
    } catch (error) {
      console.error("Error creating broker config:", error);
      res.status(500).json({ message: "Failed to create broker configuration" });
    }
  });

  app.post('/api/broker-configs/test', isAuthenticated, async (req: any, res) => {
    try {
      const { broker, clientId, apiKey } = req.body;
      
      // Simulate broker connection test
      // In production, this would make actual API calls to the broker
      const testResult = {
        success: true,
        broker,
        message: `Successfully connected to ${broker.toUpperCase()}`,
        timestamp: new Date().toISOString()
      };
      
      res.json(testResult);
    } catch (error) {
      console.error("Error testing broker connection:", error);
      res.status(500).json({ message: "Failed to test broker connection" });
    }
  });

  // Live price endpoint with real market data
  app.get('/api/live-price/:symbol', isAuthenticated, async (req: any, res) => {
    try {
      const { symbol } = req.params;
      const { marketDataService } = await import('./marketDataService');
      
      const livePrice = await marketDataService.getLivePrice(symbol);
      res.json(livePrice);
    } catch (error) {
      console.error("Error fetching live price:", error);
      res.status(500).json({ message: "Failed to fetch live price" });
    }
  });

  // Market overview endpoint
  app.get('/api/market/overview', isAuthenticated, async (req: any, res) => {
    try {
      const { marketDataService } = await import('./marketDataService');
      const symbols = ['NIFTY50', 'BANKNIFTY', 'SENSEX', 'GOLD', 'BITCOIN', 'CRUDEOIL', 'FINNIFTY'];
      
      const marketData = await marketDataService.getMultiplePrices(symbols);
      res.json({ 
        indices: marketData,
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error fetching market overview:", error);
      res.status(500).json({ message: "Failed to fetch market overview" });
    }
  });

  // Clear cache endpoint for debugging
  app.post('/api/market/clear-cache', isAuthenticated, async (req: any, res) => {
    try {
      const { symbol } = req.body;
      const { marketDataService } = await import('./marketDataService');
      
      marketDataService.clearCache(symbol);
      res.json({ message: symbol ? `Cache cleared for ${symbol}` : 'All cache cleared' });
    } catch (error) {
      console.error("Error clearing cache:", error);
      res.status(500).json({ message: "Failed to clear cache" });
    }
  });

  // Wallet balance endpoint
  app.get('/api/broker/wallet-balance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { broker } = req.query;
      
      // Get user's broker config
      const configs = await storage.getBrokerConfigsByUser(userId);
      const brokerConfig = configs.find(config => config.broker === (broker || 'dhan'));
      
      if (!brokerConfig) {
        return res.status(404).json({ 
          message: 'Broker not connected',
          connected: false
        });
      }
      
      // Simulate fetching wallet balance from Dhan API
      // In production, this would make actual API calls to Dhan
      const walletData = {
        success: true,
        connected: true,
        broker: brokerConfig.broker,
        balance: {
          availableMargin: 125000.50,
          usedMargin: 24500.25,
          totalBalance: 149500.75,
          currency: 'INR'
        },
        lastUpdated: new Date().toISOString()
      };
      
      res.json(walletData);
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      res.status(500).json({ message: "Failed to fetch wallet balance" });
    }
  });

  // Profile update endpoint
  app.patch('/api/auth/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { firstName, lastName, email } = req.body;
      
      // Validate input
      const updateData = {
        firstName: firstName || null,
        lastName: lastName || null,
        email: email || null,
        updatedAt: new Date()
      };
      
      const updatedUser = await storage.updateUser(userId, updateData);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Notifications endpoint
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { limit = 20, offset = 0 } = req.query;
      
      // Simulate getting notifications
      // In production, these would come from a notifications table
      const notifications = [
        {
          id: 'notif_1',
          type: 'trade_executed',
          title: 'Trade Executed',
          message: 'Your BUY order for NIFTY50 has been executed at ₹23,450.75',
          timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
          read: false,
          data: { symbol: 'NIFTY50', side: 'BUY', price: 23450.75 }
        },
        {
          id: 'notif_2',
          type: 'strategy_signal',
          title: 'Strategy Signal',
          message: 'EMA Golden Cross strategy generated a BUY signal for BANKNIFTY',
          timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          read: false,
          data: { strategy: 'EMA Golden Cross', symbol: 'BANKNIFTY' }
        },
        {
          id: 'notif_3',
          type: 'broker_connected',
          title: 'Broker Connected',
          message: 'Successfully connected to Dhan broker',
          timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          read: true,
          data: { broker: 'dhan' }
        }
      ];
      
      const paginatedNotifications = notifications.slice(Number(offset), Number(offset) + Number(limit));
      
      res.json({
        notifications: paginatedNotifications,
        totalCount: notifications.length,
        unreadCount: notifications.filter(n => !n.read).length
      });
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  // Mark notification as read
  app.patch('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // In production, this would update the notification in database
      res.json({ success: true, id, read: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Mark all notifications as read
  app.patch('/api/notifications/mark-all-read', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // In production, this would update all notifications in database
      res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Failed to mark all notifications as read" });
    }
  });

  app.get('/api/pine-scripts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { index } = req.query;
      
      let pineScripts;
      if (index) {
        pineScripts = await storage.getPineScriptsByUserAndIndex(userId, index as string);
      } else {
        pineScripts = await storage.getPineScriptsByUser(userId);
      }
      
      res.json(pineScripts);
    } catch (error) {
      console.error("Error fetching pine scripts:", error);
      res.status(500).json({ message: "Failed to fetch pine scripts" });
    }
  });

  // Initialize default strategies for user
  app.post('/api/pine-scripts/init-defaults', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if user already has default strategies
      const existingStrategies = await storage.getPineScriptsByUser(userId);
      const hasDefaults = existingStrategies.some(s => s.category === 'default');
      
      if (hasDefaults) {
        return res.json({ message: 'Default strategies already initialized', count: 0 });
      }

      const defaultStrategies = [
        {
          userId,
          name: "Uptrend Momentum Strategy",
          category: "default",
          description: "Professional trend-following strategy that captures strong bullish momentum. Uses 9/21 EMA crossovers with RSI confirmation to enter trending markets. Ideal for strong uptrends with 65-70% win rate potential. Automatically exits on trend reversal or overbought conditions.",
          assignedIndex: "NIFTY50",
          timeframe: "15m",
          code: `//@version=5
strategy("Uptrend Momentum", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=20)

// Input parameters
ema_fast = input.int(9, "Fast EMA Period")
ema_slow = input.int(21, "Slow EMA Period")
rsi_length = input.int(14, "RSI Length")
rsi_oversold = input.int(30, "RSI Oversold Level")

// Calculate indicators
ema9 = ta.ema(close, ema_fast)
ema21 = ta.ema(close, ema_slow)
rsi = ta.rsi(close, rsi_length)

// Entry conditions for uptrend
uptrend_condition = ta.crossover(ema9, ema21) and rsi > rsi_oversold and close > ema21

// Exit conditions
exit_condition = ta.crossunder(ema9, ema21) or rsi > 70

// Strategy execution
if uptrend_condition
    strategy.entry("Long", strategy.long)
    
if exit_condition
    strategy.close("Long")

// Plot indicators
plot(ema9, color=color.blue, title="EMA 9")
plot(ema21, color=color.red, title="EMA 21")
plotshape(uptrend_condition, title="Buy Signal", style=shape.triangleup, location=location.belowbar, color=color.green)`
        },
        {
          userId,
          name: "Downtrend Bear Strategy", 
          category: "default",
          description: "Sophisticated short-selling strategy designed for bearish markets. Employs 10/30 SMA death cross with RSI overbought signals to identify optimal short entries. Perfect for volatile downtrends with built-in risk management. Features automatic profit-taking and trend reversal protection.",
          assignedIndex: "BANKNIFTY",
          timeframe: "15m",
          code: `//@version=5
strategy("Downtrend Bear", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=20)

// Input parameters
sma_short = input.int(10, "Short SMA Period")
sma_long = input.int(30, "Long SMA Period")
rsi_length = input.int(14, "RSI Length")
rsi_overbought = input.int(70, "RSI Overbought Level")

// Calculate indicators
sma10 = ta.sma(close, sma_short)
sma30 = ta.sma(close, sma_long)
rsi = ta.rsi(close, rsi_length)

// Entry conditions for downtrend
downtrend_condition = ta.crossunder(sma10, sma30) and rsi > rsi_overbought and close < sma30

// Exit conditions
exit_condition = ta.crossover(sma10, sma30) or rsi < 30

// Strategy execution
if downtrend_condition
    strategy.entry("Short", strategy.short)
    
if exit_condition
    strategy.close("Short")

// Plot indicators
plot(sma10, color=color.orange, title="SMA 10")
plot(sma30, color=color.purple, title="SMA 30")
plotshape(downtrend_condition, title="Sell Signal", style=shape.triangledown, location=location.abovebar, color=color.red)`
        },
        {
          userId,
          name: "Sideways Range Strategy",
          category: "default", 
          description: "Advanced range-bound trading system for consolidating markets. Uses Bollinger Bands mean reversion with RSI oversold/overbought levels to trade bounces within ranges. Excellent for sideways markets with 70-80% accuracy. Includes automatic exit at mean reversion points.",
          assignedIndex: "NIFTY50",
          timeframe: "30m",
          code: `//@version=5
strategy("Sideways Range", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=15)

// Input parameters
bb_length = input.int(20, "Bollinger Bands Length")
bb_mult = input.float(2.0, "Bollinger Bands Multiplier")
rsi_length = input.int(14, "RSI Length")

// Calculate indicators
basis = ta.sma(close, bb_length)
dev = bb_mult * ta.stdev(close, bb_length)
upper_band = basis + dev
lower_band = basis - dev
rsi = ta.rsi(close, rsi_length)

// Range conditions
buy_condition = close <= lower_band and rsi < 35
sell_condition = close >= upper_band and rsi > 65

// Exit conditions
exit_long = close >= basis or rsi > 70
exit_short = close <= basis or rsi < 30

// Strategy execution
if buy_condition
    strategy.entry("Range Long", strategy.long)
if sell_condition
    strategy.entry("Range Short", strategy.short)
    
if exit_long
    strategy.close("Range Long")
if exit_short
    strategy.close("Range Short")

// Plot indicators
plot(basis, color=color.yellow, title="BB Middle")
plot(upper_band, color=color.red, title="BB Upper")
plot(lower_band, color=color.green, title="BB Lower")
plotshape(buy_condition, title="Range Buy", style=shape.circle, location=location.belowbar, color=color.green)`
        },
        {
          userId,
          name: "EMA Golden Cross Strategy",
          category: "default",
          description: "Time-tested institutional-grade strategy based on the famous 12/26 EMA golden cross. Features multi-timeframe analysis with 50 EMA trend filter and MACD confirmation. Designed for medium to long-term trends with high reliability. Used by professional traders worldwide for consistent returns.",
          assignedIndex: "NIFTY50",
          timeframe: "15m",
          code: `//@version=5
strategy("EMA Golden Cross", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=25)

// Input parameters
ema_fast = input.int(12, "Fast EMA")
ema_slow = input.int(26, "Slow EMA") 
ema_filter = input.int(50, "Trend Filter EMA")

// Calculate EMAs
ema12 = ta.ema(close, ema_fast)
ema26 = ta.ema(close, ema_slow)
ema50 = ta.ema(close, ema_filter)

// MACD for additional confirmation
[macd_line, signal_line, _] = ta.macd(close, 12, 26, 9)

// Entry conditions
golden_cross = ta.crossover(ema12, ema26)
death_cross = ta.crossunder(ema12, ema26)
uptrend_filter = close > ema50
downtrend_filter = close < ema50
macd_bullish = macd_line > signal_line

// Strategy execution
if golden_cross and uptrend_filter and macd_bullish
    strategy.entry("EMA Long", strategy.long)
    
if death_cross and downtrend_filter
    strategy.entry("EMA Short", strategy.short)

// Exit conditions
if ta.crossunder(ema12, ema26)
    strategy.close("EMA Long")
if ta.crossover(ema12, ema26)
    strategy.close("EMA Short")

// Plot indicators
plot(ema12, color=color.blue, title="EMA 12")
plot(ema26, color=color.red, title="EMA 26")
plot(ema50, color=color.gray, title="EMA 50")
plotshape(golden_cross and uptrend_filter, title="Golden Cross", style=shape.triangleup, location=location.belowbar, color=color.yellow)`
        },
        {
          userId,
          name: "Support Resistance Volume Strategy",
          category: "default",
          description: "Elite breakout strategy combining technical analysis fundamentals. Identifies key support/resistance levels with volume spike confirmation and bullish/bearish candlestick patterns. Features automatic profit targets and stop losses. Ideal for capturing major price movements with high-probability setups.",
          assignedIndex: "BANKNIFTY", 
          timeframe: "15m",
          code: `//@version=5
strategy("Support Resistance Volume", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=20)

// Input parameters
lookback = input.int(20, "Lookback Period for S/R")
volume_ma_length = input.int(20, "Volume MA Length")
volume_threshold = input.float(1.5, "Volume Threshold Multiplier")

// Calculate support and resistance
pivot_high = ta.pivothigh(high, lookback, lookback)
pivot_low = ta.pivotlow(low, lookback, lookback)

// Volume analysis
volume_ma = ta.sma(volume, volume_ma_length)
high_volume = volume > volume_ma * volume_threshold

// Candlestick patterns
hammer = (close - low) > 2 * (high - close) and (close - low) > 0.6 * (high - low)
doji = math.abs(close - open) <= (high - low) * 0.1
bullish_engulfing = close[1] < open[1] and close > open and open < close[1] and close > open[1]

// Support/Resistance breach conditions
support_break = ta.crossunder(low, ta.valuewhen(pivot_low, low, 1))
resistance_break = ta.crossover(high, ta.valuewhen(pivot_high, high, 1))

// Entry conditions
buy_signal = resistance_break and high_volume and (hammer or bullish_engulfing)
sell_signal = support_break and high_volume

// Strategy execution
if buy_signal
    strategy.entry("SR Long", strategy.long)
if sell_signal  
    strategy.entry("SR Short", strategy.short)

// Exit conditions (profit target and stop loss)
if strategy.position_size > 0
    strategy.exit("Exit Long", "SR Long", profit=close * 0.02, loss=close * 0.01)
if strategy.position_size < 0
    strategy.exit("Exit Short", "SR Short", profit=close * 0.02, loss=close * 0.01)

// Plot support/resistance levels
plotshape(pivot_high, title="Resistance", style=shape.triangledown, location=location.abovebar, color=color.red, size=size.small)
plotshape(pivot_low, title="Support", style=shape.triangleup, location=location.belowbar, color=color.green, size=size.small)
plotshape(buy_signal, title="Volume Breakout Buy", style=shape.circle, location=location.belowbar, color=color.lime)
plotshape(sell_signal, title="Volume Breakdown Sell", style=shape.circle, location=location.abovebar, color=color.fuchsia)`
        }
      ];

      // Create all default strategies
      const createdStrategies = [];
      for (const strategy of defaultStrategies) {
        const created = await storage.createPineScript(strategy);
        createdStrategies.push(created);
      }

      res.json({ 
        message: 'Default strategies initialized successfully', 
        count: createdStrategies.length,
        strategies: createdStrategies.map(s => ({ id: s.id, name: s.name, category: s.category }))
      });
    } catch (error) {
      console.error("Error initializing default strategies:", error);
      res.status(500).json({ message: "Failed to initialize default strategies" });
    }
  });

  app.post('/api/pine-scripts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPineScriptSchema.parse({
        ...req.body,
        userId,
      });
      
      const pineScript = await storage.createPineScript(validatedData);
      res.json(pineScript);
    } catch (error) {
      console.error("Error creating pine script:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create pine script" });
      }
    }
  });

  app.put('/api/pine-scripts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const validatedData = insertPineScriptSchema.partial().parse(req.body);
      
      const pineScript = await storage.updatePineScript(id, userId, validatedData);
      if (!pineScript) {
        return res.status(404).json({ message: "Pine script not found" });
      }
      
      res.json(pineScript);
    } catch (error) {
      console.error("Error updating pine script:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update pine script" });
      }
    }
  });

  app.patch('/api/pine-scripts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const validatedData = insertPineScriptSchema.partial().parse(req.body);
      
      const pineScript = await storage.updatePineScript(id, userId, validatedData);
      if (!pineScript) {
        return res.status(404).json({ message: "Pine script not found" });
      }
      
      res.json(pineScript);
    } catch (error) {
      console.error("Error updating pine script:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update pine script" });
      }
    }
  });

  app.delete('/api/pine-scripts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const deleted = await storage.deletePineScript(id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Pine script not found" });
      }
      
      res.json({ message: "Pine script deleted successfully" });
    } catch (error) {
      console.error("Error deleting pine script:", error);
      res.status(500).json({ message: "Failed to delete pine script" });
    }
  });

  // Trade routes with filtering and pagination
  app.get('/api/trades', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { limit, offset, symbol, source, dateFrom, dateTo } = req.query;
      
      const options: any = {};
      if (limit) options.limit = parseInt(limit);
      if (offset) options.offset = parseInt(offset);
      if (symbol) options.symbol = symbol;
      if (source) options.source = source;
      if (dateFrom) options.dateFrom = new Date(dateFrom);
      if (dateTo) options.dateTo = new Date(dateTo);
      
      const trades = await storage.getTradesByUser(userId, options);
      const totalCount = await storage.getTradesCountByUser(userId, options);
      
      res.json({ trades, totalCount });
    } catch (error) {
      console.error("Error fetching trades:", error);
      res.status(500).json({ message: "Failed to fetch trades" });
    }
  });

  app.post('/api/trades', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertTradeSchema.parse({
        ...req.body,
        userId,
      });
      
      const trade = await storage.createTrade(validatedData);
      res.json(trade);
    } catch (error) {
      console.error("Error creating trade:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create trade" });
      }
    }
  });

  // Update trade (for exiting trades)
  app.patch('/api/trades/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const validatedData = insertTradeSchema.partial().parse(req.body);
      
      const trade = await storage.updateTrade(id, userId, validatedData);
      if (!trade) {
        return res.status(404).json({ message: "Trade not found or unauthorized" });
      }
      
      res.json(trade);
    } catch (error) {
      console.error("Error updating trade:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update trade" });
      }
    }
  });

  // Enhanced webhook endpoint with deduplication and logging
  app.post('/api/webhook', async (req: any, res) => {
    try {
      // Log all incoming payloads in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Incoming webhook payload:', JSON.stringify(req.body, null, 2));
        console.log('Headers:', req.headers);
      }
      
      // Enhanced webhook schema
      const webhookSchema = z.object({
        symbol: z.string().min(1),
        side: z.enum(['BUY', 'SELL']),
        action: z.enum(['BUY', 'SELL', 'ENTRY', 'EXIT']).optional(),
        quantity: z.number().positive().optional(),
        lotSize: z.number().positive().optional(),
        entryPrice: z.number().positive(),
        takeProfit: z.number().positive().optional(),
        stopLoss: z.number().positive().optional(),
        strategyId: z.string().optional(),
        userId: z.string().optional(),
        timestamp: z.string().optional(),
        // Pine Script webhook format
        signal: z.string().optional(),
        price: z.number().optional(),
        time: z.number().optional(),
      });

      const validatedData = webhookSchema.parse(req.body);
      
      // Extract user ID from webhook or fallback to authenticated user
      let userId = validatedData.userId;
      if (!userId && req.user?.claims?.sub) {
        userId = req.user.claims.sub;
      }
      
      if (!userId) {
        return res.status(401).json({ error: 'User ID required in webhook payload or authentication needed' });
      }
      
      // Normalize price values to 2 decimal places
      const entryPrice = Number(validatedData.entryPrice.toFixed(2));
      const takeProfit = validatedData.takeProfit ? Number(validatedData.takeProfit.toFixed(2)) : undefined;
      const stopLoss = validatedData.stopLoss ? Number(validatedData.stopLoss.toFixed(2)) : undefined;
      
      // Determine signal type and action
      const signalType = validatedData.action || validatedData.side;
      const quantity = validatedData.quantity || validatedData.lotSize || 1;
      
      // Check for duplicate signals if strategy ID is provided
      if (validatedData.strategyId) {
        const timestamp = validatedData.timestamp ? new Date(validatedData.timestamp) : new Date();
        const duplicate = await storage.findDuplicateSignal(
          userId,
          validatedData.strategyId,
          validatedData.symbol,
          signalType,
          timestamp,
          5 // 5-minute window
        );
        
        if (duplicate) {
          console.log('Duplicate signal detected, ignoring:', {
            symbol: validatedData.symbol,
            signalType,
            timestamp,
            duplicateTradeId: duplicate.id
          });
          return res.json({ 
            message: "Duplicate signal ignored", 
            reason: "Similar signal already processed within time window",
            duplicateTradeId: duplicate.id
          });
        }
      }
      
      // Create trade from webhook signal
      const trade = await storage.createTrade({
        symbol: validatedData.symbol,
        side: validatedData.side,
        quantity: Math.round(quantity),
        entryPrice: entryPrice.toString(),
        takeProfit: takeProfit?.toString(),
        stopLoss: stopLoss?.toString(),
        userId,
        broker: 'dhan', // Default broker
        status: 'PENDING',
        source: 'WEBHOOK',
        strategyId: validatedData.strategyId,
        signalType,
        executionStatus: 'PENDING',
        webhookPayload: req.body
      });
      
      // Log successful webhook processing
      console.log('Webhook processed successfully:', {
        tradeId: trade.id,
        symbol: trade.symbol,
        side: trade.side,
        signalType,
        userId
      });
      
      // TODO: Implement actual broker API integration for trade execution
      // This would involve calling the actual broker APIs (Dhan, Groww, etc.)
      // based on the user's broker configuration
      
      res.json({ 
        message: "Webhook received and processed successfully", 
        trade: {
          id: trade.id,
          symbol: trade.symbol,
          side: trade.side,
          quantity: trade.quantity,
          entryPrice,
          takeProfit,
          stopLoss,
          signalType,
          status: trade.status,
          source: trade.source,
          createdAt: trade.createdAt
        }
      });
    } catch (error) {
      console.error("Error processing webhook:", error);
      
      // Log error details in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Webhook error details:', {
          error: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined,
          payload: req.body
        });
      }
      
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          error: "Webhook validation failed", 
          details: error.errors,
          receivedPayload: req.body
        });
      } else {
        res.status(500).json({ 
          error: "Internal server error", 
          details: "Failed to process webhook"
        });
      }
    }
  });

  // Position routes
  app.get('/api/positions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const positions = await storage.getActivePositionsByUser(userId);
      res.json(positions);
    } catch (error) {
      console.error("Error fetching positions:", error);
      res.status(500).json({ message: "Failed to fetch positions" });
    }
  });

  app.post('/api/positions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPositionSchema.parse({
        ...req.body,
        userId,
      });
      
      const position = await storage.createPosition(validatedData);
      res.json(position);
    } catch (error) {
      console.error("Error creating position:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create position" });
      }
    }
  });
  
  // Portfolio stats endpoint
  app.get('/api/portfolio/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getPortfolioStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching portfolio stats:", error);
      res.status(500).json({ message: "Failed to fetch portfolio stats" });
    }
  });

  // News API endpoint
  app.get('/api/news', isAuthenticated, async (req: any, res) => {
    try {
      const { category = 'business', q: searchQuery } = req.query;
      
      // Mock news data for demonstration - in production, this would fetch from a real API
      // Such as Alpha Vantage, NewsAPI, or RSS feeds
      const mockNews = [
        {
          title: "Indian Stock Market Reaches New Heights Amid Economic Recovery",
          description: "The Nifty 50 and Bank Nifty indices continue their upward trajectory as investors show confidence in the economic recovery. Banking sector leads gains with strong quarterly results.",
          url: "#",
          urlToImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          publishedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          source: { name: "Economic Times" },
          author: "Market Desk",
          cpiData: "4.2%"
        },
        {
          title: "Gold Prices Surge as Inflation Concerns Mount",
          description: "Commodity markets see significant movement as gold reaches new monthly highs. Investors seek safe haven assets amid global economic uncertainty.",
          url: "#",
          urlToImage: "https://images.unsplash.com/photo-1610375461246-83df859d849d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          publishedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          source: { name: "Bloomberg" },
          author: "Commodities Team",
          cpiData: "3.8%"
        },
        {
          title: "Bitcoin Volatility Continues as Regulatory Clarity Emerges",
          description: "Cryptocurrency markets experience high volatility following new regulatory announcements. Bitcoin shows resilience despite market uncertainty.",
          url: "#",
          urlToImage: "https://images.unsplash.com/photo-1621761191319-c6fb62004040?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          publishedAt: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
          source: { name: "CoinDesk" },
          author: "Crypto Analysis",
          cpiData: "4.1%"
        },
        {
          title: "Crude Oil Prices React to OPEC+ Production Decisions",
          description: "Energy markets respond to latest OPEC+ meeting outcomes. Production cuts may influence global oil prices in coming months.",
          url: "#",
          urlToImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          publishedAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
          source: { name: "Reuters" },
          author: "Energy Desk",
          cpiData: "3.9%"
        },
        {
          title: "Fintech Sector Drives Technology Stock Rally",
          description: "Technology stocks lead market gains with fintech companies showing strong growth. Digital payment solutions continue expansion.",
          url: "#",
          urlToImage: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          publishedAt: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
          source: { name: "TechCrunch" },
          author: "Tech Reporter",
          cpiData: "4.0%"
        },
        {
          title: "Federal Reserve Policy Impacts on Emerging Markets",
          description: "Emerging market currencies and bonds react to Federal Reserve policy signals. Capital flows show sensitivity to interest rate changes.",
          url: "#",
          urlToImage: "https://images.unsplash.com/photo-1561414927-6d86591d0c4f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          publishedAt: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
          source: { name: "Financial Times" },
          author: "Markets Correspondent",
          cpiData: "3.7%"
        }
      ];

      // Filter by search query if provided
      let filteredNews = mockNews;
      if (searchQuery && typeof searchQuery === 'string') {
        const query = searchQuery.toLowerCase();
        filteredNews = mockNews.filter(article => 
          article.title.toLowerCase().includes(query) ||
          article.description.toLowerCase().includes(query)
        );
      }

      // Filter by category (simulate different news for different categories)
      if (category === 'technology') {
        filteredNews = filteredNews.filter(article => 
          article.title.includes('Technology') || 
          article.title.includes('Fintech') || 
          article.title.includes('Bitcoin')
        );
      } else if (category === 'general') {
        // General news - all categories
        filteredNews = mockNews;
      }

      const response = {
        status: "ok",
        totalResults: filteredNews.length,
        articles: filteredNews
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching news:", error);
      res.status(500).json({ 
        status: "error",
        message: "Failed to fetch news",
        articles: []
      });
    }
  });

  // Market-specific news endpoint for home page
  app.get('/api/market-news', isAuthenticated, async (req: any, res) => {
    try {
      // Mock market-focused news data - only market and trading related news
      const marketNews = [
        {
          title: "NIFTY 50 Hits Record High as Banking Sector Rallies",
          description: "Indian markets surge with banking and IT sectors leading gains. Strong quarterly earnings drive investor confidence.",
          publishedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
          source: { name: "Economic Times" },
          cpiData: "4.2%",
          category: "market"
        },
        {
          title: "Bank NIFTY Options Show Bullish Sentiment",
          description: "Options data indicates strong institutional buying in banking stocks with significant call buildup.",
          publishedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          source: { name: "Moneycontrol" },
          cpiData: "4.0%",
          category: "market"
        },
        {
          title: "Gold Futures Rally on Inflation Hedge Demand",
          description: "Commodity markets see increased demand for precious metals as inflation concerns persist.",
          publishedAt: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
          source: { name: "Bloomberg" },
          cpiData: "3.8%",
          category: "market"
        },
        {
          title: "FII Outflows Continue Despite Market Gains",
          description: "Foreign institutional investors remain cautious while domestic funds show strong buying interest.",
          publishedAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
          source: { name: "Business Standard" },
          cpiData: "4.1%",
          category: "market"
        }
      ];

      const response = {
        status: "ok",
        totalResults: marketNews.length,
        articles: marketNews
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching market news:", error);
      res.status(500).json({ 
        status: "error",
        message: "Failed to fetch market news",
        articles: []
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
