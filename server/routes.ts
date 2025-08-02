import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertPineScriptSchema, insertTradeSchema, insertPositionSchema } from "@shared/schema";
import { z } from "zod";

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

  // Trade routes
  app.get('/api/trades', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const trades = await storage.getTradesByUser(userId);
      res.json(trades);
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

  // Webhook endpoint for trading signals
  app.post('/api/webhook', isAuthenticated, async (req: any, res) => {
    try {
      // Supported trading symbols as per integration guide
      const supportedSymbols = [
        // Forex Pairs
        'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
        'EURJPY', 'EURGBP', 'GBPJPY', 'AUDCAD', 'CADJPY',
        // Cryptocurrencies
        'BTCUSD', 'ETHUSD', 'ADAUSD', 'SOLUSD', 'DOTUSD', 'LINKUSD', 'LTCUSD',
        // Commodities
        'XAUUSD', 'XAGUSD', 'USOIL', 'UKOIL',
        // Indian Stocks
        'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ITC', 'SBIN', 'HINDUNILVR', 'BHARTIARTL',
        // Indian Indices
        'NIFTY50', 'BANKNIFTY', 'SENSEX', 'GOLD', 'BITCOIN', 'CRUDEOIL'
      ];

      // Validate webhook payload according to integration guide
      const webhookSchema = z.object({
        symbol: z.string().refine((val) => supportedSymbols.includes(val), {
          message: `Unsupported symbol. Supported symbols: ${supportedSymbols.join(', ')}`
        }),
        side: z.enum(['BUY', 'SELL']),
        lotSize: z.number().positive(),
        entryPrice: z.number().positive(),
        takeProfit: z.number().positive(),
        stopLoss: z.number().positive(),
      });

      const validatedData = webhookSchema.parse(req.body);
      const userId = req.user.claims.sub;
      
      console.log("Received webhook signal:", validatedData);
      
      // Create trade from webhook signal
      const trade = await storage.createTrade({
        symbol: validatedData.symbol,
        side: validatedData.side,
        quantity: Math.round(validatedData.lotSize), // Convert lotSize to quantity
        entryPrice: validatedData.entryPrice.toString(),
        takeProfit: validatedData.takeProfit.toString(),
        stopLoss: validatedData.stopLoss.toString(),
        userId,
        broker: 'dhan', // Default broker
        status: 'PENDING',
        source: 'WEBHOOK'
      });
      
      res.json({ 
        message: "Webhook received successfully", 
        trade: {
          id: trade.id,
          symbol: trade.symbol,
          side: trade.side,
          lotSize: validatedData.lotSize,
          entryPrice: validatedData.entryPrice,
          takeProfit: validatedData.takeProfit,
          stopLoss: validatedData.stopLoss,
          status: trade.status,
          source: trade.source,
          createdAt: trade.createdAt
        }
      });
    } catch (error) {
      console.error("Error processing webhook:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          error: "Validation failed", 
          details: error.errors.map(e => e.message).join(', ')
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

  const httpServer = createServer(app);
  return httpServer;
}
