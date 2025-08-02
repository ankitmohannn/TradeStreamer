import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertTradeSchema } from "@shared/schema";
import { ZodError } from "zod";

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

  // Get all trades (protected route)
  app.get("/api/trades", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const trades = await storage.getAllTrades(userId);
      res.json(trades);
    } catch (error) {
      console.error("Error fetching trades:", error);
      res.status(500).json({ message: "Failed to fetch trades" });
    }
  });

  // Create a new trade (manual) - protected route
  app.post("/api/trades", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const validatedData = insertTradeSchema.parse({
        ...req.body,
        source: "MANUAL",
      });

      const trade = await storage.createTrade(validatedData, userId);
      res.status(201).json(trade);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          message: "Validation error",
          errors: error.errors,
        });
      } else {
        console.error("Error creating trade:", error);
        res.status(500).json({ message: "Failed to create trade" });
      }
    }
  });

  // Webhook endpoint for TradingView
  app.post("/api/webhook", async (req, res) => {
    try {
      const validatedData = insertTradeSchema.parse({
        ...req.body,
        source: "TRADINGVIEW",
      });

      const trade = await storage.createTrade(validatedData);
      res.status(201).json({ message: "Webhook received successfully", trade });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          message: "Invalid webhook payload",
          errors: error.errors,
        });
      } else {
        console.error("Error processing webhook:", error);
        res.status(500).json({ message: "Failed to process webhook" });
      }
    }
  });

  // Get trade statistics (protected route)
  app.get("/api/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const totalTrades = await storage.getTradesCount(userId);
      const successfulTrades = await storage.getSuccessfulTradesCount(userId);
      const pendingTrades = await storage.getPendingTradesCount(userId);
      
      const winRate = totalTrades > 0 ? Math.round((successfulTrades / totalTrades) * 100) : 0;

      res.json({
        totalTrades,
        successfulTrades,
        pendingTrades,
        winRate,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Update trade status
  app.patch("/api/trades/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;

      if (!status || !["PENDING", "COMPLETED", "CANCELLED", "STOPPED_OUT"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const updatedTrade = await storage.updateTradeStatus(id, status);
      if (!updatedTrade) {
        return res.status(404).json({ message: "Trade not found" });
      }

      res.json(updatedTrade);
    } catch (error) {
      console.error("Error updating trade status:", error);
      res.status(500).json({ message: "Failed to update trade status" });
    }
  });

  // Portfolio endpoints
  app.get("/api/portfolio", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const positions = await storage.getPositions(userId);
      
      // Calculate portfolio summary
      let totalValue = 0;
      let totalInvested = 0;
      let todayPnL = 0;
      
      positions.forEach(position => {
        const marketValue = parseFloat(position.marketValue || "0");
        const avgPrice = parseFloat(position.averagePrice || "0");
        const quantity = parseFloat(position.quantity || "0");
        const invested = avgPrice * quantity;
        
        totalValue += marketValue;
        totalInvested += invested;
      });
      
      todayPnL = totalValue - totalInvested;
      const todayPnLPercent = totalInvested > 0 ? (todayPnL / totalInvested) * 100 : 0;
      
      res.json({
        totalValue: `₹${totalValue.toLocaleString('en-IN')}`,
        todayPnL: `${todayPnL >= 0 ? '+' : ''}₹${Math.abs(todayPnL).toLocaleString('en-IN')}`,
        todayPnLPercent: `${todayPnL >= 0 ? '+' : ''}${todayPnLPercent.toFixed(2)}%`,
        invested: `₹${totalInvested.toLocaleString('en-IN')}`,
        availableFunds: "₹50,000"
      });
    } catch (error) {
      console.error("Error fetching portfolio:", error);
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  // Market data endpoints
  app.get("/api/market/overview", async (req, res) => {
    try {
      const { cleanMarketDataService } = await import('./cleanMarketData');
      
      // Get comprehensive market data using clean service
      const marketData = await cleanMarketDataService.getMarketOverview();
      res.json(marketData);
    } catch (error) {
      console.error("Error fetching market data:", error);
      res.status(500).json({ message: "Failed to fetch market data" });
    }
  });

  // Stock search endpoint for real-time search functionality
  app.get("/api/stocks/search", async (req, res) => {
    try {
      const { q: query } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.json([]);
      }

      const { cleanMarketDataService } = await import('./cleanMarketData');
      
      // Get all available stocks with current data
      const allStocks = [
        'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'HINDUNILVR', 'ITC', 
        'ICICIBANK', 'BHARTIARTL', 'SBIN', 'LT', 'MARUTI', 'ASIANPAINT',
        'BAJFINANCE', 'KOTAKBANK', 'TITAN', 'WIPRO', 'AXISBANK', 
        'ULTRACEMCO', 'NESTLEIND', 'M&M'
      ];

      // Filter stocks based on search query
      const filteredSymbols = allStocks.filter(symbol => {
        const companyNames = {
          'RELIANCE': 'Reliance Industries Ltd',
          'TCS': 'Tata Consultancy Services Ltd',
          'HDFCBANK': 'HDFC Bank Ltd',
          'INFY': 'Infosys Ltd',
          'HINDUNILVR': 'Hindustan Unilever Ltd',
          'ITC': 'ITC Ltd',
          'ICICIBANK': 'ICICI Bank Ltd',
          'BHARTIARTL': 'Bharti Airtel Ltd',
          'SBIN': 'State Bank of India',
          'LT': 'Larsen & Toubro Ltd',
          'MARUTI': 'Maruti Suzuki India Ltd',
          'ASIANPAINT': 'Asian Paints Ltd',
          'BAJFINANCE': 'Bajaj Finance Ltd',
          'KOTAKBANK': 'Kotak Mahindra Bank Ltd',
          'TITAN': 'Titan Company Ltd',
          'WIPRO': 'Wipro Ltd',
          'AXISBANK': 'Axis Bank Ltd',
          'ULTRACEMCO': 'UltraTech Cement Ltd',
          'NESTLEIND': 'Nestle India Ltd',
          'M&M': 'Mahindra & Mahindra Ltd'
        };
        
        const name = (companyNames as any)[symbol] || symbol;
        const searchTerm = query.toLowerCase();
        
        return symbol.toLowerCase().includes(searchTerm) || 
               name.toLowerCase().includes(searchTerm);
      });

      // Get current data for filtered stocks
      const results = await Promise.all(
        filteredSymbols.slice(0, 10).map(async (symbol) => {
          const stockData = await cleanMarketDataService.getStockQuote(symbol);
          return stockData ? {
            symbol: stockData.symbol,
            name: stockData.name,
            price: stockData.price.toFixed(2),
            change: stockData.change.toFixed(2),
            changePercent: stockData.changePercent.toFixed(2) + '%',
            isPositive: stockData.isPositive
          } : null;
        })
      );

      // Filter out null results
      const validResults = results.filter(result => result !== null);
      
      res.json(validResults);
    } catch (error) {
      console.error("Error searching stocks:", error);
      res.status(500).json({ message: "Failed to search stocks" });
    }
  });

  // Universal search endpoint for stocks, forex, commodities, and F&O
  app.get("/api/search/universal", async (req, res) => {
    try {
      const { q: query, limit = 20 } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.json([]);
      }

      const { universalSearchService } = await import('./universalSearchService');
      const results = await universalSearchService.searchAll(query, parseInt(limit as string));
      
      res.json(results);
    } catch (error) {
      console.error("Error in universal search:", error);
      res.status(500).json({ message: "Failed to search instruments" });
    }
  });

  // Get individual stock quote
  app.get("/api/stocks/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const { cleanMarketDataService } = await import('./cleanMarketData');
      
      const stockData = await cleanMarketDataService.getStockQuote(symbol.toUpperCase());
      
      if (!stockData) {
        return res.status(404).json({ message: "Stock not found" });
      }

      res.json({
        symbol: stockData.symbol,
        name: stockData.name,
        price: stockData.price,
        change: stockData.change,
        changePercent: stockData.changePercent,
        isPositive: stockData.isPositive,
        volume: stockData.volume,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error("Error fetching stock data:", error);
      res.status(500).json({ message: "Failed to fetch stock data" });
    }
  });

  // Real-time data polling endpoint for dashboard
  app.get("/api/realtime/stocks", async (req, res) => {
    try {
      const { symbols } = req.query;
      
      if (!symbols || typeof symbols !== 'string') {
        return res.json([]);
      }

      const { cleanMarketDataService } = await import('./cleanMarketData');
      const symbolArray = symbols.split(',').map(s => s.trim().toUpperCase());
      
      const results = await Promise.all(
        symbolArray.map(async (symbol) => {
          const stockData = await cleanMarketDataService.getStockQuote(symbol);
          return stockData ? {
            symbol: stockData.symbol,
            name: stockData.name,
            price: stockData.price,
            change: stockData.change,
            changePercent: stockData.changePercent,
            isPositive: stockData.isPositive,
            volume: stockData.volume,
            timestamp: Date.now()
          } : null;
        })
      );

      const validResults = results.filter(result => result !== null);
      res.json(validResults);
    } catch (error) {
      console.error("Error fetching real-time data:", error);
      res.status(500).json({ message: "Failed to fetch real-time data" });
    }
  });

  // Technical analysis endpoint
  app.get("/api/market/indicators/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const { marketDataService } = await import('./marketDataService');
      const indicators = await marketDataService.calculateTechnicalIndicators(symbol);
      
      if (!indicators) {
        return res.status(404).json({ message: "Symbol not found" });
      }
      
      res.json({ symbol, indicators });
    } catch (error) {
      console.error("Error fetching technical indicators:", error);
      res.status(500).json({ message: "Failed to fetch technical indicators" });
    }
  });

  // Dhan API integration endpoints
  app.post("/api/dhan/setup", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { dhanClientId, accessToken, refreshToken } = req.body;
      
      if (!dhanClientId || !accessToken) {
        return res.status(400).json({ message: "Dhan credentials required" });
      }
      
      await storage.updateUserDhanCredentials(userId, dhanClientId, accessToken, refreshToken);
      res.json({ message: "Dhan credentials saved successfully" });
    } catch (error) {
      console.error("Error setting up Dhan credentials:", error);
      res.status(500).json({ message: "Failed to save Dhan credentials" });
    }
  });

  // Watchlist endpoints
  app.get("/api/watchlists", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const watchlists = await storage.getWatchlists(userId);
      res.json(watchlists);
    } catch (error) {
      console.error("Error fetching watchlists:", error);
      res.status(500).json({ message: "Failed to fetch watchlists" });
    }
  });

  app.post("/api/watchlists", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { name, symbols } = req.body;
      
      const watchlist = await storage.createWatchlist({
        userId,
        name: name || "My Watchlist",
        symbols: symbols || []
      });
      
      res.status(201).json(watchlist);
    } catch (error) {
      console.error("Error creating watchlist:", error);
      res.status(500).json({ message: "Failed to create watchlist" });
    }
  });

  // Alerts endpoints
  app.get("/api/alerts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const alerts = await storage.getAlerts(userId);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.post("/api/alerts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { symbol, condition, targetPrice, currentPrice } = req.body;
      
      const alert = await storage.createAlert({
        userId,
        symbol,
        condition,
        targetPrice: targetPrice.toString(),
        currentPrice: currentPrice?.toString()
      });
      
      res.status(201).json(alert);
    } catch (error) {
      console.error("Error creating alert:", error);
      res.status(500).json({ message: "Failed to create alert" });
    }
  });

  // Positions endpoint
  app.get("/api/positions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const positions = await storage.getPositions(userId);
      res.json(positions);
    } catch (error) {
      console.error("Error fetching positions:", error);
      res.status(500).json({ message: "Failed to fetch positions" });
    }
  });

  // Asset-specific API endpoints using different services
  
  // Stocks data using YFinance and NSE API
  app.get("/api/stocks/data", async (req, res) => {
    try {
      const { yfinanceService } = await import('./yfinanceService');
      const { nseAPIService } = await import('./nseAPIService');
      
      const topSymbols = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'HINDUNILVR', 'ICICIBANK'];
      
      // Primary: YFinance
      let stockData = await yfinanceService.getMultipleQuotes(topSymbols);
      
      // Fallback: NSE API
      if (stockData.length === 0) {
        const nseData = await nseAPIService.getMultipleStockQuotes(topSymbols);
        stockData = nseData.map(stock => ({
          symbol: stock.symbol,
          name: stock.name,
          price: stock.price,
          change: stock.change,
          changePercent: stock.changePercent,
          isPositive: stock.isPositive,
          volume: stock.volume,
          timestamp: stock.timestamp
        }));
      }
      
      res.json(stockData);
    } catch (error) {
      console.error('Error fetching stocks data:', error);
      res.status(500).json({ message: 'Failed to fetch stocks data' });
    }
  });

  // Forex data using Alpha Vantage
  app.get("/api/forex/data", async (req, res) => {
    try {
      const { alphaVantageService } = await import('./alphaVantageService');
      
      const forexPairs = ['USDINR', 'EURUSD', 'GBPUSD', 'USDJPY'];
      const forexData = await alphaVantageService.getMultipleForexQuotes(forexPairs);
      
      res.json(forexData);
    } catch (error) {
      console.error('Error fetching forex data:', error);
      res.status(500).json({ message: 'Failed to fetch forex data' });
    }
  });

  // Commodities data using Metals-API
  app.get("/api/commodities/data", async (req, res) => {
    try {
      const { metalsAPIService } = await import('./metalsAPIService');
      
      const commodities = ['GOLD', 'SILVER', 'CRUDE_OIL', 'NATURAL_GAS', 'COPPER', 'WHEAT'];
      const commodityData = await metalsAPIService.getMultipleCommodityQuotes(commodities);
      
      res.json(commodityData);
    } catch (error) {
      console.error('Error fetching commodities data:', error);
      res.status(500).json({ message: 'Failed to fetch commodities data' });
    }
  });

  // F&O data using YFinance
  app.get("/api/futures/data", async (req, res) => {
    try {
      const { yfinanceService } = await import('./yfinanceService');
      const { nseAPIService } = await import('./nseAPIService');
      
      const symbols = ['RELIANCE', 'NIFTY', 'BANKNIFTY'];
      const futuresData = [];
      
      // Generate F&O data for popular stocks
      for (const symbol of symbols) {
        // Future contracts
        const expiry = '25JAN2024';
        const futureQuote = await yfinanceService.getFuturesQuote(symbol, expiry);
        if (futureQuote) {
          futuresData.push({
            ...futureQuote,
            instrumentType: 'FUTURE',
            expiry: expiry
          });
        }

        // Options contracts (CE and PE)
        const strikes = symbol === 'RELIANCE' ? [2500, 2600, 2700] : [21000, 21500, 22000];
        for (const strike of strikes) {
          const ceQuote = await yfinanceService.getOptionsQuote(symbol, expiry, strike, 'CE');
          const peQuote = await yfinanceService.getOptionsQuote(symbol, expiry, strike, 'PE');
          
          if (ceQuote) {
            futuresData.push({
              ...ceQuote,
              instrumentType: 'OPTION',
              optionType: 'CE',
              strike: strike,
              expiry: expiry
            });
          }
          
          if (peQuote) {
            futuresData.push({
              ...peQuote,
              instrumentType: 'OPTION',
              optionType: 'PE',
              strike: strike,
              expiry: expiry
            });
          }
        }
      }
      
      res.json(futuresData);
    } catch (error) {
      console.error('Error fetching F&O data:', error);
      res.status(500).json({ message: 'Failed to fetch F&O data' });
    }
  });

  // F&O (Futures & Options) API endpoints
  app.get("/api/fo/contracts", async (req, res) => {
    try {
      const { underlying = 'NIFTY', expiry = '2025-02-27' } = req.query;
      
      // Generate F&O contracts data
      const strikes = [24000, 24100, 24200, 24300, 24400, 24500, 24600, 24700, 24800, 24900, 25000];
      const contracts: any[] = [];
      
      // Add Future
      contracts.push({
        symbol: `${underlying}25FEB`,
        underlying: underlying,
        contractType: 'FUTURE',
        expiryDate: expiry,
        ltp: 24567.85,
        change: 156.40,
        changePercent: 0.64,
        volume: 1250000,
        openInterest: 2800000,
        isPositive: true
      });

      // Add Options for each strike
      strikes.forEach(strike => {
        const spotPrice = 24567.85;
        const callPremium = Math.max(5, spotPrice - strike + Math.random() * 50);
        const putPremium = Math.max(5, strike - spotPrice + Math.random() * 50);
        
        // Call Option
        contracts.push({
          symbol: `${underlying}25FEB${strike}CE`,
          underlying: underlying,
          contractType: 'CALL',
          strikePrice: strike,
          expiryDate: expiry,
          ltp: callPremium,
          change: (Math.random() - 0.5) * 20,
          changePercent: (Math.random() - 0.5) * 10,
          volume: Math.floor(Math.random() * 100000),
          openInterest: Math.floor(Math.random() * 500000),
          impliedVolatility: 15 + Math.random() * 20,
          premium: callPremium,
          delta: Math.random() * 0.8,
          gamma: Math.random() * 0.01,
          theta: -Math.random() * 5,
          vega: Math.random() * 10,
          rho: Math.random() * 2,
          isPositive: Math.random() > 0.5
        });

        // Put Option
        contracts.push({
          symbol: `${underlying}25FEB${strike}PE`,
          underlying: underlying,
          contractType: 'PUT',
          strikePrice: strike,
          expiryDate: expiry,
          ltp: putPremium,
          change: (Math.random() - 0.5) * 20,
          changePercent: (Math.random() - 0.5) * 10,
          volume: Math.floor(Math.random() * 100000),
          openInterest: Math.floor(Math.random() * 500000),
          impliedVolatility: 15 + Math.random() * 20,
          premium: putPremium,
          delta: -Math.random() * 0.8,
          gamma: Math.random() * 0.01,
          theta: -Math.random() * 5,
          vega: Math.random() * 10,
          rho: -Math.random() * 2,
          isPositive: Math.random() > 0.5
        });
      });

      res.json(contracts);
    } catch (error) {
      console.error("Error fetching F&O contracts:", error);
      res.status(500).json({ message: "Failed to fetch F&O contracts" });
    }
  });

  app.get("/api/fo/option-chain", async (req, res) => {
    try {
      const { underlying = 'NIFTY', expiry = '2025-02-27' } = req.query;
      const strikes = [24000, 24100, 24200, 24300, 24400, 24500, 24600, 24700, 24800, 24900, 25000];
      const spotPrice = 24567.85;
      
      const optionChain = strikes.map(strike => {
        const callPremium = Math.max(5, spotPrice - strike + Math.random() * 50);
        const putPremium = Math.max(5, strike - spotPrice + Math.random() * 50);
        
        return {
          strikePrice: strike,
          calls: {
            ltp: callPremium,
            change: (Math.random() - 0.5) * 20,
            volume: Math.floor(Math.random() * 50000),
            oi: Math.floor(Math.random() * 200000),
            iv: 15 + Math.random() * 20
          },
          puts: {
            ltp: putPremium,
            change: (Math.random() - 0.5) * 20,
            volume: Math.floor(Math.random() * 50000),
            oi: Math.floor(Math.random() * 200000),
            iv: 15 + Math.random() * 20
          }
        };
      });

      res.json(optionChain);
    } catch (error) {
      console.error("Error fetching option chain:", error);
      res.status(500).json({ message: "Failed to fetch option chain" });
    }
  });

  app.get("/api/fo/market-depth/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      
      const generateMarketDepthData = () => {
        return Array.from({ length: 5 }, (_, i) => ({
          price: 24567.85 + (Math.random() - 0.5) * 10,
          quantity: Math.floor(Math.random() * 1000) + 100,
          orders: Math.floor(Math.random() * 50) + 1
        }));
      };

      const marketDepth = {
        symbol,
        bids: generateMarketDepthData().sort((a, b) => b.price - a.price),
        offers: generateMarketDepthData().sort((a, b) => a.price - b.price)
      };

      res.json(marketDepth);
    } catch (error) {
      console.error("Error fetching market depth:", error);
      res.status(500).json({ message: "Failed to fetch market depth" });
    }
  });

  app.get("/api/fo/realtime/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      
      // Generate real-time price data for TradingView chart
      const basePrice = 156.40;
      const volatility = (Math.random() - 0.5) * 10; // ±5 price movement
      const currentPrice = Math.max(1, basePrice + volatility);
      
      const realtimeData = {
        symbol,
        price: currentPrice,
        change: volatility,
        changePercent: (volatility / basePrice) * 100,
        volume: Math.floor(Math.random() * 50000) + 100000,
        timestamp: Date.now(),
        open: basePrice * 0.995,
        high: currentPrice * 1.02,
        low: currentPrice * 0.98,
        close: currentPrice,
        bid: currentPrice - 0.05,
        ask: currentPrice + 0.05
      };

      res.json(realtimeData);
    } catch (error) {
      console.error("Error fetching real-time data:", error);
      res.status(500).json({ message: "Failed to fetch real-time data" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for real-time market data
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', async (ws) => {
    console.log('WebSocket client connected');
    
    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        const { marketDataService } = await import('./marketDataService');
        
        switch (data.type) {
          case 'subscribe':
            if (data.symbol) {
              // Send immediate market data using clean service
              const { cleanMarketDataService } = await import('./cleanMarketData');
              const stockData = await cleanMarketDataService.getStockQuote(data.symbol);
              
              if (stockData) {
                ws.send(JSON.stringify({
                  type: 'marketData',
                  symbol: data.symbol,
                  data: {
                    symbol: stockData.symbol,
                    timestamp: Date.now(),
                    lastPrice: stockData.price,
                    change: stockData.change,
                    changePercent: stockData.changePercent,
                    isPositive: stockData.isPositive,
                    volume: stockData.volume || 1000000
                  }
                }));
              }
              
              ws.send(JSON.stringify({ 
                type: 'subscribed', 
                symbol: data.symbol,
                message: `Subscribed to ${data.symbol}` 
              }));
            }
            break;
            
          case 'unsubscribe':
            if (data.symbol) {
              ws.send(JSON.stringify({ 
                type: 'unsubscribed', 
                symbol: data.symbol,
                message: `Unsubscribed from ${data.symbol}` 
              }));
            }
            break;
            
          case 'get_indicators':
            if (data.symbol) {
              const { marketDataService } = await import('./marketDataService');
              const indicators = await marketDataService.calculateTechnicalIndicators(data.symbol);
              ws.send(JSON.stringify({
                type: 'indicators',
                symbol: data.symbol,
                data: indicators
              }));
            }
            break;
            
          default:
            ws.send(JSON.stringify({ 
              type: 'error', 
              message: 'Unknown message type' 
            }));
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({ 
          type: 'error', 
          message: 'Invalid message format' 
        }));
      }
    });
    
    ws.on('close', async () => {
      console.log('WebSocket client disconnected');
      // Clean up subscriptions for this client
      const { marketDataService } = await import('./marketDataService');
      // Remove this WebSocket from all subscriptions
      marketDataService.subscribers.forEach((subscribers: any[], symbol: string) => {
        const index = subscribers.indexOf(ws);
        if (index > -1) {
          subscribers.splice(index, 1);
        }
      });
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  return httpServer;
}
