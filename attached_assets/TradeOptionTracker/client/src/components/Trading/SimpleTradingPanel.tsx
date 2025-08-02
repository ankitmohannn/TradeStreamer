import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target, 
  Shield, 
  Zap,
  Clock,
  CheckCircle,
  Calculator
} from 'lucide-react';

interface SimpleTradingPanelProps {
  symbol: string;
  currentPrice: number;
  onTrade?: (order: any) => void;
}

const SimpleTradingPanel: React.FC<SimpleTradingPanelProps> = ({ 
  symbol, 
  currentPrice, 
  onTrade 
}) => {
  const [orderSide, setOrderSide] = useState<'Buy' | 'Sell'>('Buy');
  const [quantity, setQuantity] = useState<number>(50);
  const [limitPrice, setLimitPrice] = useState<number>(currentPrice);

  const calculateOrderValue = () => {
    return currentPrice * quantity;
  };

  const calculateMarginRequired = () => {
    return (currentPrice * quantity * 0.20); // 20% margin requirement
  };

  const placeOrder = () => {
    const newOrder = {
      id: Date.now().toString(),
      symbol,
      side: orderSide,
      type: 'Market',
      quantity,
      price: currentPrice,
      timestamp: new Date().toISOString()
    };

    if (onTrade) {
      onTrade(newOrder);
    }
  };

  return (
    <div className="bg-white border rounded-lg h-full">
      <div className="p-4 border-b bg-gray-50">
        <h3 className="text-lg font-semibold flex items-center">
          <Zap className="h-5 w-5 mr-2" />
          Trading Panel
        </h3>
        <p className="text-sm text-gray-600">{symbol} - ₹{currentPrice.toFixed(2)}</p>
      </div>

      <Tabs defaultValue="order" className="h-full">
        <TabsList className="grid w-full grid-cols-3 m-4">
          <TabsTrigger value="order">Order</TabsTrigger>
          <TabsTrigger value="positions">Positions</TabsTrigger>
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

          {/* Limit Price */}
          <div>
            <label className="text-sm font-medium mb-2 block">Limit Price</label>
            <Input
              type="number"
              value={limitPrice}
              onChange={(e) => setLimitPrice(Number(e.target.value))}
              step="0.05"
            />
          </div>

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
                  defaultValue={(currentPrice * 1.05).toFixed(2)}
                  step="0.05"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-600">Stop Loss</label>
                <Input
                  type="number"
                  defaultValue={(currentPrice * 0.95).toFixed(2)}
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
          >
            Place {orderSide} Order
          </Button>
        </TabsContent>

        <TabsContent value="positions" className="p-4">
          <div className="space-y-4">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <Badge variant="default">Long</Badge>
                  <span className="font-medium">NIFTY25FEB24500CE</span>
                  <span className="text-sm text-gray-600">100 qty</span>
                </div>
                <Button variant="outline" size="sm">Close</Button>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Entry Price</span>
                  <p className="font-medium">₹145.00</p>
                </div>
                <div>
                  <span className="text-gray-600">Current Price</span>
                  <p className="font-medium">₹{currentPrice.toFixed(2)}</p>
                </div>
                <div>
                  <span className="text-gray-600">P&L</span>
                  <p className="font-medium text-green-600">₹1,140.00 (+7.86%)</p>
                </div>
                <div>
                  <span className="text-gray-600">Margin Used</span>
                  <p className="font-medium">₹15,000</p>
                </div>
              </div>
            </Card>
          </div>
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
                  <p className="text-lg font-bold">₹1,00,000</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Available Margin</span>
                  <p className="text-lg font-bold">₹75,000</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Used Margin</span>
                  <p className="text-lg font-bold">₹25,000</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Total P&L</span>
                  <p className="text-lg font-bold text-green-600">₹1,522.50</p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <h4 className="font-medium mb-4">Risk Metrics</h4>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Margin Utilization</span>
                  <span className="font-medium">25.0%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Open Positions</span>
                  <span className="font-medium">1</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pending Orders</span>
                  <span className="font-medium">0</span>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SimpleTradingPanel;