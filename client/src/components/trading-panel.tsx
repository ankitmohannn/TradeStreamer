import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowUp, ArrowDown } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Position } from "@shared/schema";

interface TradingPanelProps {
  selectedIndex: string;
  selectedBroker: string;
}

export default function TradingPanel({ selectedIndex, selectedBroker }: TradingPanelProps) {
  const [tradeType, setTradeType] = useState("futures");
  const [quantity, setQuantity] = useState("");
  const [orderType, setOrderType] = useState("market");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch active positions
  const { data: positions = [] } = useQuery<Position[]>({
    queryKey: ["/api/positions"],
  });

  // Create trade mutation
  const createTradeMutation = useMutation({
    mutationFn: async (tradeData: any) => {
      const response = await apiRequest("POST", "/api/trades", tradeData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Trade Placed",
        description: "Your trade has been executed successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
      setQuantity("");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Trade Failed",
        description: "Failed to place trade. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePlaceTrade = (side: "BUY" | "SELL") => {
    if (!quantity || parseInt(quantity) <= 0) {
      toast({
        title: "Invalid Quantity",
        description: "Please enter a valid quantity",
        variant: "destructive",
      });
      return;
    }

    const currentPrice = 19845.50; // This would come from real-time data
    
    createTradeMutation.mutate({
      symbol: selectedIndex,
      side,
      quantity: parseInt(quantity),
      entryPrice: currentPrice.toString(),
      broker: selectedBroker,
      status: "EXECUTED",
    });
  };

  const currentPosition = positions.find((p) => p.symbol === selectedIndex && p.isActive);

  return (
    <div className="space-y-6">
      {/* Trading Panel */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Trade Panel</h3>
            <div className="flex rounded-lg border border-slate-300 overflow-hidden">
              <Button
                variant={tradeType === "futures" ? "default" : "ghost"}
                size="sm"
                className={tradeType === "futures" ? "bg-green-500 hover:bg-green-600" : ""}
                onClick={() => setTradeType("futures")}
              >
                Futures
              </Button>
              <Button
                variant={tradeType === "options" ? "default" : "ghost"}
                size="sm"
                className={tradeType === "options" ? "bg-green-500 hover:bg-green-600" : ""}
                onClick={() => setTradeType("options")}
              >
                Options
              </Button>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="quantity" className="text-sm font-medium text-slate-700">
                Quantity
              </Label>
              <Input
                id="quantity"
                type="number"
                placeholder="Enter quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="orderType" className="text-sm font-medium text-slate-700">
                Order Type
              </Label>
              <Select value={orderType} onValueChange={setOrderType}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="market">Market</SelectItem>
                  <SelectItem value="limit">Limit</SelectItem>
                  <SelectItem value="stop-loss">Stop Loss</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <Button
                className="bg-green-600 hover:bg-green-700 text-white py-3"
                onClick={() => handlePlaceTrade("BUY")}
                disabled={createTradeMutation.isPending}
              >
                <ArrowUp className="mr-2 h-4 w-4" />
                BUY
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 text-white py-3"
                onClick={() => handlePlaceTrade("SELL")}
                disabled={createTradeMutation.isPending}
              >
                <ArrowDown className="mr-2 h-4 w-4" />
                SELL
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Position */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Current Position</h3>
          {currentPosition ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Position</span>
                <span className={`text-sm font-medium ${
                  currentPosition.side === 'LONG' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {currentPosition.side}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Quantity</span>
                <span className="text-sm font-medium text-slate-900">
                  {currentPosition.quantity.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Avg Price</span>
                <span className="text-sm font-medium text-slate-900">
                  ₹{parseFloat(currentPosition.avgPrice).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Current P&L</span>
                <span className={`text-sm font-medium ${
                  currentPosition.unrealizedPnl && parseFloat(currentPosition.unrealizedPnl) >= 0
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}>
                  {currentPosition.unrealizedPnl 
                    ? `₹${parseFloat(currentPosition.unrealizedPnl).toLocaleString()}`
                    : '₹0'
                  }
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-500 py-4">
              <p>No active position for {selectedIndex}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
