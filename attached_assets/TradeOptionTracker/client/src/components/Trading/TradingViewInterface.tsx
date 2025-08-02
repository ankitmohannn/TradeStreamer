import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Code, 
  BarChart3, 
  RotateCcw, 
  Zap,
  TrendingUp,
  Maximize2,
  Settings
} from 'lucide-react';

import PineEditor from './PineEditor';
import StrategyTester from './StrategyTester';
import ReplayTrading from './ReplayTrading';
import TradingPanel from './TradingPanel';

interface TradingViewInterfaceProps {
  symbol?: string;
  currentPrice?: number;
}

const TradingViewInterface: React.FC<TradingViewInterfaceProps> = ({ 
  symbol = 'NIFTY25FEB50700CE', 
  currentPrice = 156.40 
}) => {
  const [activeTab, setActiveTab] = useState('chart');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTradingPanel, setShowTradingPanel] = useState(true);

  return (
    <div className={`bg-white border rounded-lg ${isFullscreen ? 'fixed inset-4 z-50' : 'h-full'}`}>
      <div className="flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Advanced Trading Interface
          </h3>
          <Badge variant="outline" className="text-blue-600">
            {symbol} - ₹{currentPrice}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowTradingPanel(!showTradingPanel)}
          >
            <Zap className="h-4 w-4 mr-2" />
            {showTradingPanel ? 'Hide Panel' : 'Show Panel'}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            <Maximize2 className="h-4 w-4 mr-2" />
            {isFullscreen ? 'Exit' : 'Fullscreen'}
          </Button>
        </div>
      </div>

      <div className="flex h-full">
        {/* Main Content Area */}
        <div className={`${showTradingPanel ? 'flex-1' : 'w-full'} border-r`}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsList className="grid w-full grid-cols-4 m-4">
              <TabsTrigger value="chart" className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Chart & Trading</span>
              </TabsTrigger>
              <TabsTrigger value="pine" className="flex items-center space-x-2">
                <Code className="h-4 w-4" />
                <span>Pine Editor</span>
              </TabsTrigger>
              <TabsTrigger value="strategy" className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Strategy Tester</span>
              </TabsTrigger>
              <TabsTrigger value="replay" className="flex items-center space-x-2">
                <RotateCcw className="h-4 w-4" />
                <span>Replay Trading</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="chart" className="mt-0 h-full p-4">
              <div className="space-y-4">
                {/* Chart Section */}
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold">{symbol} Chart</h4>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">1D</Button>
                      <Button variant="outline" size="sm">5D</Button>
                      <Button variant="outline" size="sm">1M</Button>
                      <Button variant="default" size="sm">3M</Button>
                      <Button variant="outline" size="sm">6M</Button>
                      <Button variant="outline" size="sm">1Y</Button>
                    </div>
                  </div>
                  
                  <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                      <p className="text-gray-600 font-medium">Real-time Chart Interface</p>
                      <p className="text-sm text-gray-500">Advanced charting with indicators and drawing tools</p>
                      <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                        <div className="bg-white p-3 rounded">
                          <p className="text-gray-500">Last Price</p>
                          <p className="font-bold text-lg">₹{currentPrice}</p>
                        </div>
                        <div className="bg-white p-3 rounded">
                          <p className="text-gray-500">Change</p>
                          <p className="font-bold text-lg text-green-600">+8.65%</p>
                        </div>
                        <div className="bg-white p-3 rounded">
                          <p className="text-gray-500">Volume</p>
                          <p className="font-bold text-lg">125K</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chart Controls */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4 mr-2" />
                        Indicators
                      </Button>
                      <Button variant="outline" size="sm">Drawing Tools</Button>
                      <Button variant="outline" size="sm">Templates</Button>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">Save Layout</Button>
                      <Button variant="outline" size="sm">Share</Button>
                    </div>
                  </div>
                </Card>

                {/* Market Data Strip */}
                <Card className="p-4">
                  <div className="grid grid-cols-6 gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-500">Open</p>
                      <p className="font-medium">₹148.20</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">High</p>
                      <p className="font-medium">₹159.85</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Low</p>
                      <p className="font-medium">₹145.30</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Volume</p>
                      <p className="font-medium">125,650</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">OI</p>
                      <p className="font-medium">2,85,000</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">IV</p>
                      <p className="font-medium">18.45%</p>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="pine" className="mt-0 h-full">
              <PineEditor />
            </TabsContent>

            <TabsContent value="strategy" className="mt-0 h-full">
              <StrategyTester />
            </TabsContent>

            <TabsContent value="replay" className="mt-0 h-full">
              <ReplayTrading />
            </TabsContent>
          </Tabs>
        </div>

        {/* Trading Panel - Right Side */}
        {showTradingPanel && (
          <div className="w-80">
            <TradingPanel 
              symbol={symbol} 
              currentPrice={currentPrice}
              onTrade={(order) => {
                console.log('Order placed:', order);
                // Handle trade execution
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingViewInterface;