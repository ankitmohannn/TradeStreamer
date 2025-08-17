import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { useTerminalStore } from './terminal-store';

interface OrderIntent {
  type: 'BUY' | 'SELL';
  orderType: 'MKT' | 'LMT';
  quantity: number;
  price?: number;
  symbol: string;
  timestamp: number;
}

interface TerminalTradePanelProps {
  currentPrice?: number;
  onOrderIntent?: (order: OrderIntent) => void;
}

export default function TerminalTradePanel({ currentPrice, onOrderIntent }: TerminalTradePanelProps) {
  const { symbol, lastPrice } = useTerminalStore();
  const [quantity, setQuantity] = useState<number>(1);
  const [orderType, setOrderType] = useState<'MKT' | 'LMT'>('MKT');
  const [limitPrice, setLimitPrice] = useState<string>('');
  
  const displayPrice = currentPrice || lastPrice || 0;

  const handleOrder = (type: 'BUY' | 'SELL') => {
    const order: OrderIntent = {
      type,
      orderType,
      quantity,
      symbol,
      timestamp: Date.now(),
      ...(orderType === 'LMT' && { price: parseFloat(limitPrice) || displayPrice }),
    };

    onOrderIntent?.(order);
  };

  const calculateTotal = () => {
    const price = orderType === 'LMT' ? parseFloat(limitPrice) || displayPrice : displayPrice;
    return (price * quantity).toFixed(2);
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>Trade Panel</span>
          <Badge variant="outline" className="text-xs">
            {symbol}
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Current Price Display */}
        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-4 w-4 text-slate-500" />
            <span className="text-sm text-slate-600 dark:text-slate-400">Current Price</span>
          </div>
          <span className="font-bold text-lg">
            {displayPrice.toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </span>
        </div>

        {/* Order Type Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Order Type
          </label>
          <Select value={orderType} onValueChange={(value: 'MKT' | 'LMT') => setOrderType(value)}>
            <SelectTrigger data-testid="select-order-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MKT">Market (MKT)</SelectItem>
              <SelectItem value="LMT">Limit (LMT)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Limit Price (only for LMT orders) */}
        {orderType === 'LMT' && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Limit Price
            </label>
            <Input
              type="number"
              placeholder="Enter limit price"
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              data-testid="input-limit-price"
            />
          </div>
        )}

        {/* Quantity */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Quantity
          </label>
          <Input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
            data-testid="input-quantity"
          />
        </div>

        {/* Total Value */}
        <div className="flex items-center justify-between p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <span className="text-sm text-blue-700 dark:text-blue-300">Total Value</span>
          <span className="font-bold text-blue-800 dark:text-blue-200">
            ₹{calculateTotal()}
          </span>
        </div>

        {/* Order Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={() => handleOrder('BUY')}
            className="bg-green-600 hover:bg-green-700 text-white"
            data-testid="button-buy"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            BUY
          </Button>
          
          <Button
            onClick={() => handleOrder('SELL')}
            className="bg-red-600 hover:bg-red-700 text-white"
            data-testid="button-sell"
          >
            <TrendingDown className="h-4 w-4 mr-2" />
            SELL
          </Button>
        </div>

        {/* Quick Quantity Buttons */}
        <div className="flex space-x-2">
          <span className="text-sm text-slate-600 dark:text-slate-400 leading-8">Quick:</span>
          {[1, 5, 10, 25].map(qty => (
            <Button
              key={qty}
              variant="outline"
              size="sm"
              onClick={() => setQuantity(qty)}
              className="h-8 px-2 text-xs"
              data-testid={`button-qty-${qty}`}
            >
              {qty}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}