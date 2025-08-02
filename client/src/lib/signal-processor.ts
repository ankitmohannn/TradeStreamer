import { apiRequest } from "@/lib/queryClient";
import { brokerApi, type BrokerTradeRequest } from "./broker-api";

export interface TradingSignal {
  id: string;
  strategyId: string;
  symbol: string;
  action: 'BUY' | 'SELL' | 'ENTRY' | 'EXIT';
  quantity: number;
  price: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface SignalProcessorConfig {
  autoExecute: boolean;
  defaultQuantity: number;
  riskPercentage: number;
  broker: string;
}

// Real-time signal processing system
export class SignalProcessor {
  private static instance: SignalProcessor;
  private activeStrategies: Set<string> = new Set();
  private config: SignalProcessorConfig = {
    autoExecute: true,
    defaultQuantity: 1,
    riskPercentage: 2,
    broker: 'dhan'
  };

  static getInstance(): SignalProcessor {
    if (!SignalProcessor.instance) {
      SignalProcessor.instance = new SignalProcessor();
    }
    return SignalProcessor.instance;
  }

  // Configure signal processor
  configure(config: Partial<SignalProcessorConfig>) {
    this.config = { ...this.config, ...config };
  }

  // Activate strategy for signal processing
  activateStrategy(strategyId: string) {
    this.activeStrategies.add(strategyId);
    console.log(`Strategy ${strategyId} activated for signal processing`);
  }

  // Deactivate strategy
  deactivateStrategy(strategyId: string) {
    this.activeStrategies.delete(strategyId);
    console.log(`Strategy ${strategyId} deactivated`);
  }

  // Process incoming trading signal
  async processSignal(signal: TradingSignal): Promise<void> {
    try {
      // Check if strategy is active
      if (!this.activeStrategies.has(signal.strategyId)) {
        console.log(`Ignoring signal from inactive strategy: ${signal.strategyId}`);
        return;
      }

      console.log('Processing trading signal:', signal);

      // Create trade record
      const tradeData = {
        symbol: signal.symbol,
        side: signal.action,
        quantity: signal.quantity || this.config.defaultQuantity,
        entryPrice: signal.price.toString(),
        broker: this.config.broker,
        source: 'STRATEGY',
        strategyId: signal.strategyId,
        signalType: signal.action,
        executionStatus: 'PENDING'
      };

      // Create trade in database
      const response = await apiRequest('POST', '/api/trades', tradeData);
      const trade = await response.json();

      // Execute trade if auto-execution is enabled
      if (this.config.autoExecute) {
        await this.executeTrade(trade.id, signal);
      }

    } catch (error) {
      console.error('Error processing signal:', error);
    }
  }

  // Execute trade based on signal
  private async executeTrade(tradeId: string, signal: TradingSignal): Promise<void> {
    try {
      // Map signal action to broker-compatible side
      const mapActionToSide = (action: string): 'BUY' | 'SELL' => {
        switch (action) {
          case 'ENTRY':
          case 'BUY':
            return 'BUY';
          case 'EXIT':
          case 'SELL':
            return 'SELL';
          default:
            return 'BUY';
        }
      };

      const tradeRequest: BrokerTradeRequest = {
        symbol: signal.symbol,
        side: mapActionToSide(signal.action),
        quantity: signal.quantity || this.config.defaultQuantity,
        orderType: 'MARKET', // Default to market order
        broker: this.config.broker
      };

      // Execute through broker API
      const result = await brokerApi.executeTrade(tradeRequest);

      // Update trade with execution result
      const updateData = {
        executionStatus: result.success ? 'EXECUTED' : 'FAILED',
        ...(result.orderId && { brokerOrderId: result.orderId })
      };

      await apiRequest('PATCH', `/api/trades/${tradeId}`, updateData);

      console.log('Trade execution result:', result);
    } catch (error) {
      console.error('Trade execution failed:', error);
    }
  }

  // Simulate Pine Script signal (for testing)
  generateTestSignal(strategyId: string, symbol: string): TradingSignal {
    return {
      id: `signal_${Date.now()}`,
      strategyId,
      symbol,
      action: Math.random() > 0.5 ? 'BUY' : 'SELL',
      quantity: 1,
      price: 23500 + (Math.random() - 0.5) * 100,
      timestamp: new Date(),
      metadata: {
        source: 'test',
        indicator: 'RSI_crossover'
      }
    };
  }
}

export const signalProcessor = SignalProcessor.getInstance();