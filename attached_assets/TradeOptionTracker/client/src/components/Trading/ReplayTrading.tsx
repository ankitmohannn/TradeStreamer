import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  RotateCcw, 
  Calendar,
  Clock,
  Zap,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Settings
} from 'lucide-react';

interface MarketEvent {
  timestamp: number;
  price: number;
  volume: number;
  type: 'trade' | 'bid' | 'ask';
  change: number;
}

interface ReplayState {
  currentTime: number;
  startTime: number;
  endTime: number;
  speed: number;
  isPlaying: boolean;
  currentPrice: number;
  currentVolume: number;
  totalPnL: number;
  openPositions: number;
}

const ReplayTrading: React.FC = () => {
  const [replayState, setReplayState] = useState<ReplayState>({
    currentTime: Date.now() - 24 * 60 * 60 * 1000, // 24 hours ago
    startTime: Date.now() - 24 * 60 * 60 * 1000,
    endTime: Date.now(),
    speed: 1,
    isPlaying: false,
    currentPrice: 24567.85,
    currentVolume: 0,
    totalPnL: 0,
    openPositions: 0
  });

  const [marketEvents, setMarketEvents] = useState<MarketEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState('2025-01-02');
  const [replayMode, setReplayMode] = useState<'bar' | 'tick'>('bar');

  useEffect(() => {
    // Generate historical market events
    const events: MarketEvent[] = [];
    const startTime = new Date(selectedDate).getTime();
    
    for (let i = 0; i < 1000; i++) {
      const timestamp = startTime + i * 60 * 1000; // 1 minute intervals
      const basePrice = 24500 + Math.sin(i / 50) * 200;
      const volatility = Math.random() * 50 - 25;
      
      events.push({
        timestamp,
        price: basePrice + volatility,
        volume: Math.floor(Math.random() * 10000) + 1000,
        type: Math.random() > 0.7 ? 'trade' : (Math.random() > 0.5 ? 'bid' : 'ask'),
        change: volatility
      });
    }
    
    setMarketEvents(events);
    setReplayState(prev => ({
      ...prev,
      startTime: startTime,
      endTime: startTime + 24 * 60 * 60 * 1000,
      currentTime: startTime
    }));
  }, [selectedDate]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (replayState.isPlaying) {
      interval = setInterval(() => {
        setReplayState(prev => {
          const newTime = prev.currentTime + (60 * 1000 * prev.speed); // Speed multiplier
          
          if (newTime >= prev.endTime) {
            return { ...prev, isPlaying: false, currentTime: prev.endTime };
          }
          
          // Update current market data based on time
          const currentEvent = marketEvents.find(event => 
            Math.abs(event.timestamp - newTime) < 60 * 1000
          );
          
          if (currentEvent) {
            return {
              ...prev,
              currentTime: newTime,
              currentPrice: currentEvent.price,
              currentVolume: currentEvent.volume
            };
          }
          
          return { ...prev, currentTime: newTime };
        });
      }, 100); // Update every 100ms for smooth playback
    }
    
    return () => clearInterval(interval);
  }, [replayState.isPlaying, replayState.speed, marketEvents]);

  const playPause = () => {
    setReplayState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const skipForward = () => {
    setReplayState(prev => ({
      ...prev,
      currentTime: Math.min(prev.currentTime + 60 * 60 * 1000, prev.endTime) // Skip 1 hour
    }));
  };

  const skipBackward = () => {
    setReplayState(prev => ({
      ...prev,
      currentTime: Math.max(prev.currentTime - 60 * 60 * 1000, prev.startTime) // Skip back 1 hour
    }));
  };

  const reset = () => {
    setReplayState(prev => ({
      ...prev,
      currentTime: prev.startTime,
      isPlaying: false,
      totalPnL: 0,
      openPositions: 0
    }));
  };

  const setSpeed = (speed: number) => {
    setReplayState(prev => ({ ...prev, speed }));
  };

  const handleTimeSliderChange = (values: number[]) => {
    const newTime = replayState.startTime + (values[0] / 100) * (replayState.endTime - replayState.startTime);
    setReplayState(prev => ({ ...prev, currentTime: newTime }));
  };

  const progressPercent = ((replayState.currentTime - replayState.startTime) / (replayState.endTime - replayState.startTime)) * 100;

  const executeTrade = (side: 'buy' | 'sell') => {
    const quantity = 50;
    const price = replayState.currentPrice;
    
    setReplayState(prev => ({
      ...prev,
      openPositions: prev.openPositions + (side === 'buy' ? quantity : -quantity),
      totalPnL: prev.totalPnL + (side === 'buy' ? -price * quantity : price * quantity)
    }));
  };

  return (
    <div className="bg-white border rounded-lg h-full">
      <div className="flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold flex items-center">
            <RotateCcw className="h-5 w-5 mr-2" />
            Replay Trading
          </h3>
          <Badge variant="outline" className="text-purple-600">
            {selectedDate}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          <select 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1 border rounded text-sm"
          >
            <option value="2025-01-02">Jan 2, 2025</option>
            <option value="2025-01-01">Jan 1, 2025</option>
            <option value="2024-12-31">Dec 31, 2024</option>
            <option value="2024-12-30">Dec 30, 2024</option>
          </select>
          
          <select 
            value={replayMode}
            onChange={(e) => setReplayMode(e.target.value as 'bar' | 'tick')}
            className="px-3 py-1 border rounded text-sm"
          >
            <option value="bar">Bar Replay</option>
            <option value="tick">Tick Replay</option>
          </select>
        </div>
      </div>

      <div className="flex h-[450px]">
        {/* Main Chart Area */}
        <div className="flex-1 p-4">
          {/* Current Market Data */}
          <div className="grid grid-cols-4 gap-4 mb-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Current Price</p>
                  <p className="text-xl font-bold">₹{replayState.currentPrice.toFixed(2)}</p>
                </div>
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
            </Card>
            
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Volume</p>
                  <p className="text-xl font-bold">{(replayState.currentVolume / 1000).toFixed(0)}K</p>
                </div>
                <Zap className="h-6 w-6 text-orange-600" />
              </div>
            </Card>
            
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">P&L</p>
                  <p className={`text-xl font-bold ${replayState.totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{replayState.totalPnL.toFixed(2)}
                  </p>
                </div>
                {replayState.totalPnL >= 0 ? (
                  <TrendingUp className="h-6 w-6 text-green-600" />
                ) : (
                  <TrendingDown className="h-6 w-6 text-red-600" />
                )}
              </div>
            </Card>
            
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Position</p>
                  <p className="text-xl font-bold">{replayState.openPositions}</p>
                </div>
                <Settings className="h-6 w-6 text-gray-600" />
              </div>
            </Card>
          </div>

          {/* Chart Placeholder */}
          <Card className="p-6 mb-4">
            <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 font-medium">Historical Price Chart</p>
                <p className="text-sm text-gray-500">
                  Replaying {new Date(replayState.currentTime).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>

          {/* Playback Controls */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" onClick={skipBackward}>
                  <SkipBack className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={playPause}>
                  {replayState.isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="sm" onClick={skipForward}>
                  <SkipForward className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={reset}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">Speed:</span>
                <div className="flex space-x-1">
                  {[0.5, 1, 2, 5, 10].map((speed) => (
                    <Button
                      key={speed}
                      variant={replayState.speed === speed ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSpeed(speed)}
                    >
                      {speed}x
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Time Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>{new Date(replayState.startTime).toLocaleTimeString()}</span>
                <span>
                  {new Date(replayState.currentTime).toLocaleTimeString()} ({progressPercent.toFixed(1)}%)
                </span>
                <span>{new Date(replayState.endTime).toLocaleTimeString()}</span>
              </div>
              <Slider
                value={[progressPercent]}
                max={100}
                step={0.1}
                onValueChange={handleTimeSliderChange}
                className="w-full"
              />
            </div>
          </Card>
        </div>

        {/* Right Panel - Trading Controls */}
        <div className="w-64 border-l bg-gray-50">
          {/* Trading Panel */}
          <div className="p-4 border-b">
            <h4 className="font-medium mb-4">Quick Trade</h4>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Quantity</label>
                <input 
                  type="number" 
                  defaultValue="50"
                  className="w-full mt-1 p-2 border rounded text-sm"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Order Type</label>
                <select className="w-full mt-1 p-2 border rounded text-sm">
                  <option value="market">Market</option>
                  <option value="limit">Limit</option>
                  <option value="stop">Stop</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => executeTrade('buy')}
                >
                  Buy
                </Button>
                <Button 
                  variant="outline" 
                  className="border-red-600 text-red-600 hover:bg-red-50"
                  onClick={() => executeTrade('sell')}
                >
                  Sell
                </Button>
              </div>
            </div>
          </div>

          {/* Market Events */}
          <div className="p-4">
            <h4 className="font-medium mb-4">Market Events</h4>
            
            <div className="space-y-2 text-sm">
              {marketEvents
                .filter(event => Math.abs(event.timestamp - replayState.currentTime) < 5 * 60 * 1000)
                .slice(0, 10)
                .map((event, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-white rounded border">
                    <div>
                      <span className="font-medium">₹{event.price.toFixed(2)}</span>
                      <Badge variant="outline" className="ml-2 text-xs">
                        {event.type.toUpperCase()}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          {/* Strategy Performance */}
          <div className="p-4 border-t">
            <h4 className="font-medium mb-4">Session Summary</h4>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Trades</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Win Rate</span>
                <span className="font-medium">0%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Avg Trade</span>
                <span className="font-medium">₹0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Max Drawdown</span>
                <span className="font-medium">₹0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReplayTrading;