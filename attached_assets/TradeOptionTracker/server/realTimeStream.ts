// Real-time market data streaming service
import { WebSocket } from 'ws';

interface StreamClient {
  ws: WebSocket;
  symbols: Set<string>;
}

class RealTimeStreamService {
  private clients: Set<StreamClient> = new Set();
  private updateInterval: NodeJS.Timeout | null = null;
  
  constructor() {
    this.startDataStream();
  }

  addClient(ws: WebSocket) {
    const client: StreamClient = {
      ws,
      symbols: new Set()
    };
    
    this.clients.add(client);
    
    // Send initial connection confirmation
    this.sendToClient(client.ws, {
      type: 'connected',
      message: 'Real-time data stream connected'
    });
    
    return client;
  }

  removeClient(ws: WebSocket) {
    const client = Array.from(this.clients).find(c => c.ws === ws);
    if (client) {
      this.clients.delete(client);
    }
  }

  subscribeToSymbol(ws: WebSocket, symbol: string) {
    const client = Array.from(this.clients).find(c => c.ws === ws);
    if (client) {
      client.symbols.add(symbol);
      
      // Send immediate data for this symbol
      this.sendStockData(client, symbol);
    }
  }

  unsubscribeFromSymbol(ws: WebSocket, symbol: string) {
    const client = Array.from(this.clients).find(c => c.ws === ws);
    if (client) {
      client.symbols.delete(symbol);
    }
  }

  private async sendStockData(client: StreamClient, symbol: string) {
    try {
      const { cleanMarketDataService } = await import('./cleanMarketData');
      const stockData = await cleanMarketDataService.getStockQuote(symbol);
      
      if (stockData) {
        this.sendToClient(client.ws, {
          type: 'marketData',
          symbol,
          data: {
            symbol: stockData.symbol,
            name: stockData.name,
            timestamp: Date.now(),
            lastPrice: stockData.price,
            change: stockData.change,
            changePercent: stockData.changePercent,
            isPositive: stockData.isPositive,
            volume: stockData.volume || 1000000
          }
        });
      }
    } catch (error) {
      console.error(`Error sending data for ${symbol}:`, error);
    }
  }

  private startDataStream() {
    // Send updates every 3 seconds to simulate real-time data
    this.updateInterval = setInterval(() => {
      this.broadcastUpdates();
    }, 3000);
  }

  private async broadcastUpdates() {
    try {
      for (const client of this.clients) {
        if (client.ws.readyState === WebSocket.OPEN) {
          for (const symbol of client.symbols) {
            await this.sendStockData(client, symbol);
          }
        }
      }
    } catch (error) {
      console.error('Error broadcasting updates:', error);
    }
  }

  private sendToClient(ws: WebSocket, data: any) {
    try {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
      }
    } catch (error) {
      console.error('Error sending data to client:', error);
    }
  }

  destroy() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.clients.clear();
  }
}

export const realTimeStreamService = new RealTimeStreamService();