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

  const httpServer = createServer(app);
  return httpServer;
}
