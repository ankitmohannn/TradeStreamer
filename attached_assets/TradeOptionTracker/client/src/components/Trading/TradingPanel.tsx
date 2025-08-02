import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target, 
  Shield, 
  Zap,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  Calculator
} from 'lucide-react';

interface Position {
  id: string;
  symbol: string;
  side: 'Long' | 'Short';
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  marginUsed: number;
}

interface Order {
  id: string;
  symbol: string;
  side: 'Buy' | 'Sell';
  type: 'Market' | 'Limit' | 'Stop' | 'Stop-Limit';
  quantity: number;
  price?: number;
  stopPrice?: number;
  status: 'Pending' | 'Filled' | 'Cancelled' | 'Rejected';
  timestamp: string;
}

interface TradingPanelProps {
  symbol: string;
  currentPrice: number;
  onTrade?: (order: any) => void;
}

const TradingPanel: React.FC<TradingPanelProps> = ({ 
  symbol = 'NIFTY25FEB50700CE', 
  currentPrice = 156.40,
  onTrade 
}) => {
  const [orderSide, setOrderSide] = useState<'Buy' | 'Sell'>('Buy');
  const [orderType, setOrderType] = useState<'Market' | 'Limit' | 'Stop' | 'Stop-Limit'>('Market');
  const [quantity, setQuantity] = useState<number>(50);
  const [limitPrice, setLimitPrice] = useState<number>(currentPrice);
  const [stopPrice, setStopPrice] = useState<number>(currentPrice * 0.95);
  const [takeProfit, setTakeProfit] = useState<number>(currentPrice * 1.05);
  const [stopLoss, setStopLoss] = useState<number>(currentPrice * 0.95);
  
  const [positions, setPositions] = useState<Position[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [accountBalance, setAccountBalance] = useState(100000);
  const [marginUsed, setMarginUsed] = useState(25000);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    // Generate sample positions
    setPositions([
      {
        id: '1',
        symbol: 'NIFTY25FEB24500CE',
        side: 'Long',
        quantity: 100,
        entryPrice: 145.00,
        currentPrice: 156.40,
        pnl: 1140.00,
        pnlPercent: 7.86,
        marginUsed: 15000
      },
      {
        id: '2',
        symbol: 'BANKNIFTY25FEB48000PE',
        side: 'Short',
        quantity: 25,
        entryPrice: 280.50,
        currentPrice: 265.20,
        pnl: 382.50,
        pnlPercent: 5.45,
        marginUsed: 8000
      }
    ]);

    // Generate sample orders
    setOrders([
      {
        id: '1',
        symbol: 'NIFTY25FEB24600CE',
        side: 'Buy',
        type: 'Limit',
        quantity: 50,
        price: 125.00,
        status: 'Pending',
        timestamp: new Date().toISOString()
      }
    ]);
  }, []);

  const calculateOrderValue = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
    }, 500);

    const price = orderType === 'Market' ? currentPrice : limitPrice;
    return price * quantity;
  };

  const calculateMarginRequired = () => {
    // Simplified margin calculation
    const price = orderType === 'Market' ? currentPrice : limitPrice;
    return (price * quantity * 0.20); // 20% margin requirement
  };

  const placeOrder = () => {
    const newOrder: Order = {
      id: Date.now().toString(),
      symbol,
      side: orderSide,
      type: orderType,
      quantity,
      price: orderType !== 'Market' ? limitPrice : undefined,
      stopPrice: orderType === 'Stop' || orderType === 'Stop-Limit' ? stopPrice : undefined,
      status: orderType === 'Market' ? 'Filled' : 'Pending',
      timestamp: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);
    
    if (onTrade) {
      onTrade(newOrder);
    }

    // If market order, immediately create position
    if (orderType === 'Market') {
      const newPosition: Position = {
        id: Date.now().toString(),
        symbol,
        side: orderSide === 'Buy' ? 'Long' : 'Short',
        quantity,
        entryPrice: currentPrice,
        currentPrice,
        pnl: 0,
        pnlPercent: 0,
        marginUsed: calculateMarginRequired()
      };
      
      setPositions(prev => [newPosition, ...prev]);
      setMarginUsed(prev => prev + calculateMarginRequired());
    }
  };

  const closePosition = (positionId: string) => {
    setPositions(prev => prev.filter(p => p.id !== positionId));
  };

  const cancelOrder = (orderId: string) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, status: 'Cancelled' as const } : order
    ));
  };

  const totalPnL = positions.reduce((sum, pos) => sum + pos.pnl, 0);
  const availableBalance = accountBalance - marginUsed;

  return (
    <div className="bg-white border rounded-lg h-full">
      <div className="p-4 border-b bg-gray-50">
        <h3 className="text-lg font-semibold flex items-center">
          <Zap className="h-5 w-5 mr-2" />
          Trading Panel - {symbol}
        </h3>
        <p className="text-sm text-gray-600">Current Price: ₹{currentPrice.toFixed(2)}</p>
      </div>

      <Tabs defaultValue="order" className="h-full">
        <TabsList className="grid w-full grid-cols-4 m-4">
          <TabsTrigger value="order">Order</TabsTrigger>
          <TabsTrigger value="positions">Positions</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
        </TabsList>

        <TabsContent value="order" className="p-4 space-y-4">
          {/* Order Type Selection */}
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant={orderSide === 'Buy' ? 'default' : 'outline'}
              className={orderSide === 'Buy' ? 'bg-green-600 hover:bg-green-700' : 'border-green-600 text-green-600'}
              onClick={() => setOrderSide('Buy')}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Buy
            </Button>
            <Button 
              variant={orderSide === 'Sell' ? 'default' : 'outline'}
              className={orderSide === 'Sell' ? 'bg-red-600 hover:bg-red-700' : 'border-red-600 text-red-600'}
              onClick={() => setOrderSide('Sell')}
            >
              <TrendingDown className="h-4 w-4 mr-2" />
              Sell
            </Button>
          </div>

          {/* Order Type */}
          <div>
            <label className="text-sm font-medium mb-2 block">Order Type</label>
            <select 
              value={orderType}
              onChange={(e) => setOrderType(e.target.value as any)}
              className="w-full p-2 border rounded"
            >
              <option value="Market">Market</option>
              <option value="Limit">Limit</option>
              <option value="Stop">Stop</option>
              <option value="Stop-Limit">Stop-Limit</option>
            </select>
          </div>

          {/* Quantity */}
          <div>
            <label className="text-sm font-medium mb-2 block">Quantity</label>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              placeholder="50"
            />
          </div>

          {/* Price Fields */}
          {orderType !== 'Market' && (
            <div>
              <label className="text-sm font-medium mb-2 block">Limit Price</label>
              <Input
                type="number"
                value={limitPrice}
                onChange={(e) => setLimitPrice(Number(e.target.value))}
                step="0.05"
              />
            </div>
          )}

          {(orderType === 'Stop' || orderType === 'Stop-Limit') && (
            <div>
              <label className="text-sm font-medium mb-2 block">Stop Price</label>
              <Input
                type="number"
                value={stopPrice}
                onChange={(e) => setStopPrice(Number(e.target.value))}
                step="0.05"
              />
            </div>
          )}

          {/* Risk Management */}
          <div className="border rounded-lg p-3 bg-gray-50">
            <h4 className="text-sm font-medium mb-3 flex items-center">
              <Shield className="h-4 w-4 mr-2" />
              Risk Management
            </h4>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-600">Take Profit</label>
                <Input
                  type="number"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(Number(e.target.value))}
                  step="0.05"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-600">Stop Loss</label>
                <Input
                  type="number"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(Number(e.target.value))}
                  step="0.05"
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="border rounded-lg p-3">
            <h4 className="text-sm font-medium mb-3 flex items-center">
              <Calculator className="h-4 w-4 mr-2" />
              Order Summary
            </h4>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Order Value</span>
                <span className="font-medium">₹{calculateOrderValue().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Margin Required</span>
                <span className="font-medium">₹{calculateMarginRequired().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Brokerage</span>
                <span className="font-medium">₹20</span>
              </div>
              <div className="flex justify-between pt-2 border-t">
                <span className="text-gray-600">Total Cost</span>
                <span className="font-bold">₹{(calculateMarginRequired() + 20).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Place Order Button */}
          <Button 
            onClick={placeOrder}
            className={`w-full ${orderSide === 'Buy' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
            disabled={availableBalance < calculateMarginRequired()}
          >
            {availableBalance < calculateMarginRequired() ? 'Insufficient Margin' : `Place ${orderSide} Order`}
          </Button>
        </TabsContent>

        <TabsContent value="positions" className="p-4">
          <div className="space-y-4">
            {positions.length > 0 ? (
              positions.map((position) => (
                <Card key={position.id} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <Badge variant={position.side === 'Long' ? 'default' : 'secondary'}>
                        {position.side}
                      </Badge>
                      <span className="font-medium">{position.symbol}</span>
                      <span className="text-sm text-gray-600">{position.quantity} qty</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => closePosition(position.id)}>
                      Close
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Entry Price</span>
                      <p className="font-medium">₹{position.entryPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Current Price</span>
                      <p className="font-medium">₹{position.currentPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">P&L</span>
                      <p className={`font-medium ${position.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{position.pnl.toFixed(2)} ({position.pnlPercent.toFixed(2)}%)
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Margin Used</span>
                      <p className="font-medium">₹{position.marginUsed.toFixed(2)}</p>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-8">
                <Target className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">No open positions</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="p-4">
          <ScrollArea className="h-96">
            <div className="space-y-3">
              {orders.length > 0 ? (
                orders.map((order) => (
                  <Card key={order.id} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <Badge 
                          variant={order.status === 'Filled' ? 'default' : order.status === 'Pending' ? 'secondary' : 'destructive'}
                        >
                          {order.status === 'Filled' ? <CheckCircle className="h-3 w-3 mr-1" /> : 
                           order.status === 'Pending' ? <Clock className="h-3 w-3 mr-1" /> :
                           <XCircle className="h-3 w-3 mr-1" />}
                          {order.status}
                        </Badge>
                        <span className="font-medium">{order.symbol}</span>
                      </div>
                      {order.status === 'Pending' && (
                        <Button variant="outline" size="sm" onClick={() => cancelOrder(order.id)}>
                          Cancel
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Side</span>
                        <p className="font-medium">{order.side} {order.quantity}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Type</span>
                        <p className="font-medium">{order.type}</p>
                      </div>
                      {order.price && (
                        <div>
                          <span className="text-gray-600">Price</span>
                          <p className="font-medium">₹{order.price.toFixed(2)}</p>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-600">Time</span>
                        <p className="font-medium">{new Date(order.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">No orders</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="account" className="p-4">
          <div className="space-y-4">
            <Card className="p-4">
              <h4 className="font-medium mb-4 flex items-center">
                <DollarSign className="h-4 w-4 mr-2" />
                Account Overview
              </h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Total Balance</span>
                  <p className="text-lg font-bold">₹{accountBalance.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Available Margin</span>
                  <p className="text-lg font-bold">₹{availableBalance.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Used Margin</span>
                  <p className="text-lg font-bold">₹{marginUsed.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Total P&L</span>
                  <p className={`text-lg font-bold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ₹{totalPnL.toFixed(2)}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <h4 className="font-medium mb-4">Risk Metrics</h4>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Margin Utilization</span>
                  <span className="font-medium">{((marginUsed / accountBalance) * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Open Positions</span>
                  <span className="font-medium">{positions.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pending Orders</span>
                  <span className="font-medium">{orders.filter(o => o.status === 'Pending').length}</span>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TradingPanel;