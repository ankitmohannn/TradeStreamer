import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowUp, ArrowDown, Play, Square } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Position } from "@shared/schema";

interface TradingPanelProps {
  selectedIndex: string;
  selectedBroker: string;
  autoTradeActive: boolean;
  onAutoTradeToggle: (active: boolean) => void;
}

export default function TradingPanel({ selectedIndex, selectedBroker, autoTradeActive, onAutoTradeToggle }: TradingPanelProps) {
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
        title: "Force Trade Executed",
        description: "Your manual trade has been executed successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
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

  const handleForceTrade = (side: "BUY" | "SELL") => {
    const currentPrice = 19845.50; // This would come from real-time data
    const defaultQuantity = 1; // Default quantity for force trades
    
    createTradeMutation.mutate({
      symbol: selectedIndex,
      side,
      quantity: defaultQuantity,
      entryPrice: currentPrice.toString(),
      broker: selectedBroker,
      status: "EXECUTED",
    });
  };

  const currentPosition = positions.find((p) => p.symbol === selectedIndex && p.isActive);

  return (
    <div className="space-y-6">
      {/* Auto Trade Control */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Auto Trading</h3>
              <p className="text-sm text-slate-600 mt-1">Control automatic strategy execution</p>
            </div>
            <div className="flex items-center space-x-3">
              {autoTradeActive ? (
                <Square className="h-5 w-5 text-red-600" />
              ) : (
                <Play className="h-5 w-5 text-green-600" />
              )}
              <div className="flex items-center space-x-2">
                <Label htmlFor="auto-trade" className="text-sm font-medium">
                  {autoTradeActive ? "Stop Auto Trade" : "Start Auto Trade"}
                </Label>
                <Switch
                  id="auto-trade"
                  checked={autoTradeActive}
                  onCheckedChange={onAutoTradeToggle}
                />
              </div>
            </div>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-lg">
            <p className="text-sm text-slate-700">
              {autoTradeActive 
                ? "Auto trading is ON. Strategies will automatically execute trades based on signals."
                : "Auto trading is OFF. Strategies will show signals but won't execute trades automatically."
              }
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Manual Trading Panel */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Manual Trading</h3>
            <p className="text-sm text-slate-600 mt-1">Execute trades manually regardless of strategy signals</p>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <Button
              className="bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold"
              onClick={() => handleForceTrade("BUY")}
              disabled={createTradeMutation.isPending}
            >
              <ArrowUp className="mr-2 h-5 w-5" />
              Force BUY
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold"
              onClick={() => handleForceTrade("SELL")}
              disabled={createTradeMutation.isPending}
            >
              <ArrowDown className="mr-2 h-5 w-5" />
              Force SELL
            </Button>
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
