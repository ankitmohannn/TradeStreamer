import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  DollarSign,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Clock,
  Settings
} from 'lucide-react';

interface BacktestResult {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalReturn: number;
  maxDrawdown: number;
  sharpeRatio: number;
  profitFactor: number;
  avgTrade: number;
  avgWin: number;
  avgLoss: number;
  largestWin: number;
  largestLoss: number;
}

interface Trade {
  id: number;
  entryTime: string;
  exitTime: string;
  symbol: string;
  side: 'Long' | 'Short';
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  duration: string;
}

const StrategyTester: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [backtestResults, setBacktestResults] = useState<BacktestResult | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState('1Y');
  const [selectedStrategy, setSelectedStrategy] = useState('RSI Strategy');

  const runBacktest = async () => {
    setIsRunning(true);
    setProgress(0);
    
    // Simulate backtest progress
    for (let i = 0; i <= 100; i += 5) {
      setProgress(i);
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    // Generate simulated backtest results
    const results: BacktestResult = {
      totalTrades: 147,
      winningTrades: 89,
      losingTrades: 58,
      winRate: 60.54,
      totalReturn: 23.45,
      maxDrawdown: -8.7,
      sharpeRatio: 1.42,
      profitFactor: 1.68,
      avgTrade: 159.32,
      avgWin: 425.67,
      avgLoss: -267.89,
      largestWin: 2150.00,
      largestLoss: -1345.00
    };
    
    const tradeList: Trade[] = Array.from({ length: 20 }, (_, i) => {
      const isWin = Math.random() > 0.4;
      const entryPrice = 24500 + Math.random() * 1000;
      const exitPrice = isWin ? entryPrice * (1 + Math.random() * 0.05) : entryPrice * (1 - Math.random() * 0.03);
      
      return {
        id: i + 1,
        entryTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        exitTime: new Date(Date.now() - Math.random() * 25 * 24 * 60 * 60 * 1000).toISOString(),
        symbol: 'NIFTY25FEB',
        side: Math.random() > 0.5 ? 'Long' : 'Short',
        entryPrice,
        exitPrice,
        quantity: 50,
        pnl: (exitPrice - entryPrice) * 50,
        duration: `${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m`
      };
    });
    
    setBacktestResults(results);
    setTrades(tradeList);
    setIsRunning(false);
  };

  const stopBacktest = () => {
    setIsRunning(false);
    setProgress(0);
  };

  const resetBacktest = () => {
    setBacktestResults(null);
    setTrades([]);
    setProgress(0);
  };

  return (
    <div className="bg-white border rounded-lg h-full">
      <div className="flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Strategy Tester
          </h3>
          <Badge variant="outline" className="text-blue-600">
            {selectedStrategy}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button 
            variant="default" 
            size="sm" 
            onClick={runBacktest} 
            disabled={isRunning}
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4 mr-2" />
                Running...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Run Backtest
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={stopBacktest} disabled={!isRunning}>
            <Pause className="h-4 w-4 mr-2" />
            Stop
          </Button>
          <Button variant="outline" size="sm" onClick={resetBacktest}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      {isRunning && (
        <div className="p-4 border-b bg-blue-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Running backtest...</span>
            <span className="text-sm text-gray-600">{progress}%</span>
          </div>
          <Progress value={progress} className="w-full" />
        </div>
      )}

      <div className="flex h-[450px]">
        {/* Left Panel - Configuration */}
        <div className="w-64 border-r bg-gray-50 p-4">
          <h4 className="font-medium mb-4">Backtest Settings</h4>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Time Period</label>
              <select 
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full mt-1 p-2 border rounded text-sm"
              >
                <option value="1M">1 Month</option>
                <option value="3M">3 Months</option>
                <option value="6M">6 Months</option>
                <option value="1Y">1 Year</option>
                <option value="2Y">2 Years</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Initial Capital</label>
              <input 
                type="text" 
                defaultValue="₹1,00,000"
                className="w-full mt-1 p-2 border rounded text-sm"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Commission</label>
              <input 
                type="text" 
                defaultValue="₹20 per trade"
                className="w-full mt-1 p-2 border rounded text-sm"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Slippage</label>
              <input 
                type="text" 
                defaultValue="0.1%"
                className="w-full mt-1 p-2 border rounded text-sm"
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {backtestResults ? (
            <Tabs defaultValue="overview" className="h-full">
              <TabsList className="grid w-full grid-cols-4 m-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="trades">Trades</TabsTrigger>
                <TabsTrigger value="ratios">Risk/Ratios</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="p-4">
                <div className="grid grid-cols-4 gap-4 mb-6">
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Return</p>
                        <p className="text-2xl font-bold text-green-600">+{backtestResults.totalReturn}%</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-green-600" />
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Win Rate</p>
                        <p className="text-2xl font-bold text-blue-600">{backtestResults.winRate}%</p>
                      </div>
                      <Target className="h-8 w-8 text-blue-600" />
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Trades</p>
                        <p className="text-2xl font-bold text-gray-900">{backtestResults.totalTrades}</p>
                      </div>
                      <Activity className="h-8 w-8 text-gray-600" />
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Max Drawdown</p>
                        <p className="text-2xl font-bold text-red-600">{backtestResults.maxDrawdown}%</p>
                      </div>
                      <TrendingDown className="h-8 w-8 text-red-600" />
                    </div>
                  </Card>
                </div>

                {/* Equity Curve Placeholder */}
                <Card className="p-6">
                  <h4 className="font-semibold mb-4">Equity Curve</h4>
                  <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                      <p className="text-gray-600">Equity curve visualization</p>
                      <p className="text-sm text-gray-500">Shows portfolio value over time</p>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="performance" className="p-4">
                <div className="grid grid-cols-2 gap-6">
                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Performance Metrics</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Profit Factor</span>
                        <span className="font-medium">{backtestResults.profitFactor}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sharpe Ratio</span>
                        <span className="font-medium">{backtestResults.sharpeRatio}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Average Trade</span>
                        <span className="font-medium">₹{backtestResults.avgTrade}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Average Win</span>
                        <span className="font-medium text-green-600">₹{backtestResults.avgWin}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Average Loss</span>
                        <span className="font-medium text-red-600">₹{backtestResults.avgLoss}</span>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Trade Distribution</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Winning Trades</span>
                        <span className="font-medium text-green-600">{backtestResults.winningTrades}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Losing Trades</span>
                        <span className="font-medium text-red-600">{backtestResults.losingTrades}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Largest Win</span>
                        <span className="font-medium text-green-600">₹{backtestResults.largestWin}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Largest Loss</span>
                        <span className="font-medium text-red-600">₹{backtestResults.largestLoss}</span>
                      </div>
                    </div>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="trades" className="p-4">
                <Card>
                  <div className="p-4 border-b">
                    <h4 className="font-semibold">Trade List</h4>
                  </div>
                  <ScrollArea className="h-96">
                    <div className="p-4">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2">Entry Time</th>
                            <th className="text-left p-2">Symbol</th>
                            <th className="text-left p-2">Side</th>
                            <th className="text-right p-2">Entry Price</th>
                            <th className="text-right p-2">Exit Price</th>
                            <th className="text-right p-2">P&L</th>
                            <th className="text-right p-2">Duration</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trades.map((trade) => (
                            <tr key={trade.id} className="border-b hover:bg-gray-50">
                              <td className="p-2">{new Date(trade.entryTime).toLocaleDateString()}</td>
                              <td className="p-2">{trade.symbol}</td>
                              <td className="p-2">
                                <Badge variant={trade.side === 'Long' ? 'default' : 'secondary'}>
                                  {trade.side}
                                </Badge>
                              </td>
                              <td className="text-right p-2">₹{trade.entryPrice.toFixed(2)}</td>
                              <td className="text-right p-2">₹{trade.exitPrice.toFixed(2)}</td>
                              <td className={`text-right p-2 ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                ₹{trade.pnl.toFixed(2)}
                              </td>
                              <td className="text-right p-2">{trade.duration}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </ScrollArea>
                </Card>
              </TabsContent>

              <TabsContent value="ratios" className="p-4">
                <div className="grid grid-cols-3 gap-6">
                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Risk Metrics</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Volatility</span>
                        <span className="font-medium">18.5%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">VaR (95%)</span>
                        <span className="font-medium">-2.1%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Beta</span>
                        <span className="font-medium">0.85</span>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Return Ratios</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Calmar Ratio</span>
                        <span className="font-medium">2.69</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sortino Ratio</span>
                        <span className="font-medium">1.87</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Treynor Ratio</span>
                        <span className="font-medium">0.28</span>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Other Metrics</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Recovery Factor</span>
                        <span className="font-medium">2.7</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ulcer Index</span>
                        <span className="font-medium">3.2</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">K-Ratio</span>
                        <span className="font-medium">0.15</span>
                      </div>
                    </div>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">Strategy Backtesting</h4>
                <p className="text-gray-600 mb-4">Test your trading strategies on historical data</p>
                <Button onClick={runBacktest}>
                  <Play className="h-4 w-4 mr-2" />
                  Start Backtest
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StrategyTester;