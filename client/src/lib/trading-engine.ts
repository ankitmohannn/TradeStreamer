import { apiRequest } from "@/lib/queryClient";

// Signal types
export interface TradingSignal {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  action: 'BUY' | 'SELL' | 'ENTRY' | 'EXIT';
  quantity: number;
  price: number;
  takeProfit?: number;
  stopLoss?: number;
  strategyId?: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface TradeExecution {
  signalId: string;
  tradeId?: string;
  status: 'PENDING' | 'EXECUTED' | 'FAILED' | 'CANCELLED';
  executedAt?: Date;
  executedPrice?: number;
  error?: string;
  broker: string;
}

// Trading engine class
export class TradingEngine {
  private static instance: TradingEngine;
  private signalQueue: TradingSignal[] = [];
  private executionHistory: TradeExecution[] = [];
  private isProcessing = false;

  static getInstance(): TradingEngine {
    if (!TradingEngine.instance) {
      TradingEngine.instance = new TradingEngine();
    }
    return TradingEngine.instance;
  }

  // Add signal to processing queue
  addSignal(signal: TradingSignal): void {
    // Check for duplicate signals
    const isDuplicate = this.signalQueue.some(
      existing => 
        existing.symbol === signal.symbol &&
        existing.action === signal.action &&
        existing.strategyId === signal.strategyId &&
        Math.abs(existing.timestamp.getTime() - signal.timestamp.getTime()) < 300000 // 5 minutes
    );

    if (isDuplicate) {
      console.log('Duplicate signal detected, ignoring:', signal);
      return;
    }

    this.signalQueue.push(signal);
    this.processQueue();
  }

  // Process signal queue
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.signalQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      while (this.signalQueue.length > 0) {
        const signal = this.signalQueue.shift()!;
        await this.executeSignal(signal);
      }
    } catch (error) {
      console.error('Error processing signal queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  // Execute individual signal
  private async executeSignal(signal: TradingSignal): Promise<TradeExecution> {
    const execution: TradeExecution = {
      signalId: signal.id,
      status: 'PENDING',
      broker: 'dhan', // Default broker
    };

    try {
      console.log('Executing signal:', signal);

      // Send signal to webhook endpoint for processing
      const response = await apiRequest('POST', '/api/webhook', {
        symbol: signal.symbol,
        side: signal.side,
        action: signal.action,
        quantity: signal.quantity,
        entryPrice: signal.price,
        takeProfit: signal.takeProfit,
        stopLoss: signal.stopLoss,
        strategyId: signal.strategyId,
        timestamp: signal.timestamp.toISOString(),
        metadata: signal.metadata,
      });

      const result = await response.json();

      if (response.ok) {
        execution.status = 'EXECUTED';
        execution.tradeId = result.trade?.id;
        execution.executedAt = new Date();
        execution.executedPrice = signal.price;
      } else {
        execution.status = 'FAILED';
        execution.error = result.error || 'Unknown error';
      }
    } catch (error) {
      execution.status = 'FAILED';
      execution.error = error instanceof Error ? error.message : 'Unknown error';
      console.error('Signal execution failed:', error);
    }

    this.executionHistory.push(execution);
    return execution;
  }

  // Get execution history
  getExecutionHistory(limit = 50): TradeExecution[] {
    return this.executionHistory.slice(-limit);
  }

  // Get queue status
  getQueueStatus(): {
    queueLength: number;
    isProcessing: boolean;
    lastExecuted?: Date;
  } {
    const lastExecution = this.executionHistory[this.executionHistory.length - 1];
    return {
      queueLength: this.signalQueue.length,
      isProcessing: this.isProcessing,
      lastExecuted: lastExecution?.executedAt,
    };
  }

  // Clear queue (emergency stop)
  clearQueue(): void {
    this.signalQueue = [];
    console.log('Signal queue cleared');
  }

  // Process Pine Script webhook format
  static parsePineScriptSignal(payload: any): TradingSignal | null {
    try {
      // Handle different Pine Script webhook formats
      const signal: TradingSignal = {
        id: `signal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        symbol: payload.symbol || payload.ticker,
        side: payload.side || (payload.action === 'buy' ? 'BUY' : 'SELL'),
        action: payload.action?.toUpperCase() || payload.side?.toUpperCase(),
        quantity: payload.quantity || payload.lotSize || payload.qty || 1,
        price: payload.price || payload.entryPrice || payload.close,
        takeProfit: payload.takeProfit || payload.tp,
        stopLoss: payload.stopLoss || payload.sl,
        strategyId: payload.strategyId || payload.strategy_id,
        timestamp: payload.timestamp ? new Date(payload.timestamp) : new Date(),
        metadata: {
          originalPayload: payload,
          source: 'pine_script',
        },
      };

      // Validate required fields
      if (!signal.symbol || !signal.action || !signal.price) {
        console.error('Invalid Pine Script signal payload:', payload);
        return null;
      }

      return signal;
    } catch (error) {
      console.error('Error parsing Pine Script signal:', error);
      return null;
    }
  }
}

// Singleton instance
export const tradingEngine = TradingEngine.getInstance();

// Helper functions
export function createSignalFromWebhook(payload: any): TradingSignal | null {
  return TradingEngine.parsePineScriptSignal(payload);
}

export function executeSignalAsync(signal: TradingSignal): void {
  tradingEngine.addSignal(signal);
}

// Types are already exported above