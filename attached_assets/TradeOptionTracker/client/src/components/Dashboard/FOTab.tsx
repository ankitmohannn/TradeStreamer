import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Clock, 
  DollarSign,
  BarChart3,
  Activity,
  Eye,
  Star,
  Filter,
  Plus,
  Minus,
  Play,
  Pause,
  Maximize2,
  Settings,
  Download,
  Share,
  Zap,
  RotateCcw
} from 'lucide-react';
import TradingViewChart from '@/components/Trading/TradingViewChart';
import PineEditor from '@/components/Trading/PineEditor';
import StrategyTester from '@/components/Trading/StrategyTester';
import ReplayTrading from '@/components/Trading/ReplayTrading';
import SimpleTradingPanel from '@/components/Trading/SimpleTradingPanel';

interface FOContract {
  symbol: string;
  underlying: string;
  contractType: 'CALL' | 'PUT' | 'FUTURE';
  strikePrice?: number;
  expiryDate: string;
  ltp: number;
  change: number;
  changePercent: number;
  volume: number;
  openInterest: number;
  impliedVolatility?: number;
  premium?: number;
  delta?: number;
  gamma?: number;
  theta?: number;
  vega?: number;
  rho?: number;
  isPositive: boolean;
}

interface MarketDepth {
  price: number;
  quantity: number;
  orders: number;
}

interface OptionChain {
  strikePrice: number;
  calls: {
    ltp: number;
    change: number;
    volume: number;
    oi: number;
    iv: number;
  };
  puts: {
    ltp: number;
    change: number;
    volume: number;
    oi: number;
    iv: number;
  };
}

const FOTab: React.FC = () => {
  const [selectedContract, setSelectedContract] = useState<string>('NIFTY25FEB50700CE');
  const [foContracts, setFOContracts] = useState<FOContract[]>([]);
  const [optionChain, setOptionChain] = useState<OptionChain[]>([]);
  const [marketDepthBids, setMarketDepthBids] = useState<MarketDepth[]>([]);
  const [marketDepthOffers, setMarketDepthOffers] = useState<MarketDepth[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExpiry, setSelectedExpiry] = useState('2025-02-27');
  const [selectedUnderlying, setSelectedUnderlying] = useState('NIFTY');
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [pineIndicators, setPineIndicators] = useState<any[]>([]);
  const [pineStrategy, setPineStrategy] = useState<any>(null);

  useEffect(() => {
    loadFOContracts();
    loadOptionChain();
    loadMarketDepth();
    
    // Auto-refresh every 3 seconds
    const interval = setInterval(() => {
      loadFOContracts();
      loadMarketDepth();
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedUnderlying, selectedExpiry]);

  const loadFOContracts = async () => {
    try {
      const response = await fetch(`/api/fo/contracts?underlying=${selectedUnderlying}&expiry=${selectedExpiry}`);
      if (response.ok) {
        const data = await response.json();
        setFOContracts(data);
      }
    } catch (error) {
      console.error('Error loading F&O contracts:', error);
      // Fallback to simulated data
      setFOContracts(generateSimulatedFOData());
    }
  };

  const loadOptionChain = async () => {
    try {
      const response = await fetch(`/api/fo/option-chain?underlying=${selectedUnderlying}&expiry=${selectedExpiry}`);
      if (response.ok) {
        const data = await response.json();
        setOptionChain(data);
      }
    } catch (error) {
      console.error('Error loading option chain:', error);
      setOptionChain(generateOptionChainData());
    }
  };

  const loadMarketDepth = async () => {
    try {
      const response = await fetch(`/api/fo/market-depth/${selectedContract}`);
      if (response.ok) {
        const data = await response.json();
        setMarketDepthBids(data.bids || []);
        setMarketDepthOffers(data.offers || []);
      }
    } catch (error) {
      console.error('Error loading market depth:', error);
      setMarketDepthBids(generateMarketDepthData());
      setMarketDepthOffers(generateMarketDepthData());
    }
  };

  const generateSimulatedFOData = (): FOContract[] => {
    const strikes = [24000, 24100, 24200, 24300, 24400, 24500, 24600, 24700, 24800, 24900, 25000];
    const contracts: FOContract[] = [];

    // Add Future
    contracts.push({
      symbol: 'NIFTY25FEB',
      underlying: 'NIFTY',
      contractType: 'FUTURE',
      expiryDate: selectedExpiry,
      ltp: 24567.85,
      change: 156.40,
      changePercent: 0.64,
      volume: 1250000,
      openInterest: 2800000,
      isPositive: true
    });

    // Add Options
    strikes.forEach(strike => {
      // Call Options
      const callPremium = Math.max(0, 24567.85 - strike) + Math.random() * 50;
      contracts.push({
        symbol: `NIFTY25FEB${strike}CE`,
        underlying: 'NIFTY',
        contractType: 'CALL',
        strikePrice: strike,
        expiryDate: selectedExpiry,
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

      // Put Options
      const putPremium = Math.max(0, strike - 24567.85) + Math.random() * 50;
      contracts.push({
        symbol: `NIFTY25FEB${strike}PE`,
        underlying: 'NIFTY',
        contractType: 'PUT',
        strikePrice: strike,
        expiryDate: selectedExpiry,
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

    return contracts;
  };

  const generateOptionChainData = (): OptionChain[] => {
    const strikes = [24000, 24100, 24200, 24300, 24400, 24500, 24600, 24700, 24800, 24900, 25000];
    return strikes.map(strike => {
      const callPremium = Math.max(5, 24567.85 - strike + Math.random() * 50);
      const putPremium = Math.max(5, strike - 24567.85 + Math.random() * 50);
      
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
  };

  const generateMarketDepthData = (): MarketDepth[] => {
    return Array.from({ length: 5 }, (_, i) => ({
      price: 24567.85 + (Math.random() - 0.5) * 10,
      quantity: Math.floor(Math.random() * 1000) + 100,
      orders: Math.floor(Math.random() * 50) + 1
    }));
  };

  const filteredContracts = foContracts.filter(contract => 
    contract.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contract.underlying.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleWatchlist = (symbol: string) => {
    setWatchlist(prev => 
      prev.includes(symbol) 
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-lg border">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search F&O contracts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          
          <Select value={selectedUnderlying} onValueChange={setSelectedUnderlying}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NIFTY">NIFTY</SelectItem>
              <SelectItem value="BANKNIFTY">BANKNIFTY</SelectItem>
              <SelectItem value="RELIANCE">RELIANCE</SelectItem>
              <SelectItem value="TCS">TCS</SelectItem>
              <SelectItem value="INFY">INFY</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedExpiry} onValueChange={setSelectedExpiry}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2025-02-27">27 Feb 2025</SelectItem>
              <SelectItem value="2025-03-27">27 Mar 2025</SelectItem>
              <SelectItem value="2025-04-24">24 Apr 2025</SelectItem>
              <SelectItem value="2025-05-29">29 May 2025</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* TradingView-Style Interface */}
      <div className="bg-white border rounded-lg">
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-semibold flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Advanced Trading Interface - {selectedContract}
            </h3>
            <Badge variant="outline" className="text-blue-600">
              ₹156.40 (+8.65%)
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Zap className="h-4 w-4 mr-2" />
              Trading Panel
            </Button>
            <Button variant="outline" size="sm">
              <Maximize2 className="h-4 w-4 mr-2" />
              Fullscreen
            </Button>
          </div>
        </div>

        <div className="flex h-[800px]">
          {/* Main Content Area */}
          <div className="flex-1 border-r flex flex-col">
            <Tabs defaultValue="chart" className="h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-4 mx-4 mt-4 mb-2">
                <TabsTrigger value="chart" className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Chart</span>
                </TabsTrigger>
                <TabsTrigger value="pine" className="flex items-center space-x-2">
                  <Activity className="h-4 w-4" />
                  <span>Pine Editor</span>
                </TabsTrigger>
                <TabsTrigger value="strategy" className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>Strategy Tester</span>
                </TabsTrigger>
                <TabsTrigger value="replay" className="flex items-center space-x-2">
                  <RotateCcw className="h-4 w-4" />
                  <span>Replay</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="chart" className="flex-1 flex flex-col p-0 m-0">
                <div className="flex-1 px-4">
                  <TradingViewChart 
                    symbol={selectedContract}
                    currentPrice={156.40}
                    height={400}
                    onPriceUpdate={(price: number) => {
                      console.log('Price updated:', price);
                    }}
                  />
                </div>
                
                {/* Option Chain below chart */}
                <div className="px-4 pb-4">
                  <Card className="p-4">
                    <h3 className="text-lg font-semibold mb-3">Option Chain - {selectedUnderlying}</h3>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b bg-gray-50">
                            <th className="text-left py-2 px-3 text-green-600 text-xs font-medium">CALLS</th>
                            <th className="text-center py-2 px-3 text-xs font-medium">STRIKE</th>
                            <th className="text-right py-2 px-3 text-red-600 text-xs font-medium">PUTS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {optionChain.slice(0, 8).map((chain, index) => (
                            <tr key={index} className="border-b hover:bg-gray-50">
                              <td className="py-2 px-3">
                                <div className="text-right">
                                  <div className="font-medium text-sm">₹{chain.calls.ltp.toFixed(2)}</div>
                                  <div className={`text-xs ${chain.calls.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {chain.calls.change >= 0 ? '+' : ''}₹{chain.calls.change.toFixed(2)}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Vol: {(chain.calls.volume / 1000).toFixed(0)}K | OI: {(chain.calls.oi / 1000).toFixed(0)}K
                                  </div>
                                </div>
                              </td>
                              <td className="text-center py-2 px-3 font-semibold text-sm">
                                ₹{chain.strikePrice}
                              </td>
                              <td className="py-2 px-3">
                                <div className="text-left">
                                  <div className="font-medium text-sm">₹{chain.puts.ltp.toFixed(2)}</div>
                                  <div className={`text-xs ${chain.puts.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {chain.puts.change >= 0 ? '+' : ''}₹{chain.puts.change.toFixed(2)}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Vol: {(chain.puts.volume / 1000).toFixed(0)}K | OI: {(chain.puts.oi / 1000).toFixed(0)}K
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="pine" className="flex-1 p-0 m-0">
                <PineEditor 
                  symbol={selectedContract}
                  onIndicatorsUpdate={(indicators) => {
                    setPineIndicators(indicators);
                    console.log('Pine indicators updated:', indicators);
                  }}
                  onStrategyUpdate={(strategy) => {
                    setPineStrategy(strategy);
                    console.log('Pine strategy updated:', strategy);
                  }}
                />
              </TabsContent>

              <TabsContent value="strategy" className="flex-1 p-0 m-0">
                <StrategyTester />
              </TabsContent>

              <TabsContent value="replay" className="flex-1 p-0 m-0">
                <ReplayTrading />
              </TabsContent>
            </Tabs>
          </div>

          {/* Trading Panel */}
          <div className="w-80 flex-shrink-0">
            <SimpleTradingPanel 
              symbol={selectedContract}
              currentPrice={156.40}
              onTrade={(order: any) => {
                console.log('Order placed:', order);
                // Handle F&O trade execution
              }}
            />
          </div>
        </div>
      </div>


    </div>
  );
};

export default FOTab;