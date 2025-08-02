import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowUp, ArrowDown, X } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Position, Trade } from "@shared/schema";

interface TradingPanelProps {
  selectedIndex: string;
  selectedBroker: string;
  autoTradeActive?: boolean;
  onAutoTradeToggle?: (active: boolean) => void;
}

export default function TradingPanel({ selectedIndex, selectedBroker }: TradingPanelProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch active positions and trades
  const { data: positions = [] } = useQuery<Position[]>({
    queryKey: ["/api/positions"],
  });
  
  const { data: tradesResponse = { trades: [], totalCount: 0 } } = useQuery<{ trades: Trade[], totalCount: number }>({
    queryKey: ["/api/trades"],
  });
  
  const trades = tradesResponse.trades;


  // Create trade mutation
  const createTradeMutation = useMutation({
    mutationFn: async (tradeData: any) => {
      const response = await apiRequest("POST", "/api/trades", tradeData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Option Trade Executed",
        description: "Your manual option trade has been executed successfully",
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

  const handleOptionTrade = (optionType: "CALL" | "PUT") => {
    const currentPrice = 19845.50; // This would come from real-time data
    const defaultQuantity = 1; // Default quantity for option trades
    
    createTradeMutation.mutate({
      symbol: `${selectedIndex}_${optionType}`,
      side: "BUY",
      quantity: defaultQuantity,
      entryPrice: currentPrice.toString(),
      broker: selectedBroker,
      status: "EXECUTED",
      source: "MANUAL"
    });
  };

  // Exit trade mutation
  const exitTradeMutation = useMutation({
    mutationFn: async (tradeId: string) => {
      const response = await apiRequest("PATCH", `/api/trades/${tradeId}`, {
        status: "CLOSED",
        exitPrice: "19845.50" // This would come from real-time data
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Trade Exited",
        description: "Trade has been closed successfully",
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
        title: "Exit Failed",
        description: "Failed to close trade. Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentPosition = positions.find((p) => p.symbol === selectedIndex && p.isActive);
  
  // Filter only manual trades by source and status
  const manualTrades = trades.filter(trade => 
    trade.symbol.includes(selectedIndex) && 
    (trade.status === 'EXECUTED' || trade.status === 'OPEN') &&
    trade.source === 'MANUAL'
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Manual Trading Panel */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Manual Trading</h3>
            <p className="text-sm text-slate-600 mt-1">Execute option trades manually</p>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Button
              className="bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold"
              onClick={() => handleOptionTrade("CALL")}
              disabled={createTradeMutation.isPending}
            >
              <ArrowUp className="mr-2 h-5 w-5" />
              Buy CALL
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold"
              onClick={() => handleOptionTrade("PUT")}
              disabled={createTradeMutation.isPending}
            >
              <ArrowDown className="mr-2 h-5 w-5" />
              Buy PUT
            </Button>
          </div>

          {/* Active Manual Trades - Integrated */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-700">Active Manual Trades</span>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                {manualTrades.length} active
              </span>
            </div>
            
            {manualTrades.length > 0 ? (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {manualTrades.map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between p-2 bg-blue-50 rounded border">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-xs">{trade.symbol}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          trade.side === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {trade.side}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        Qty: {trade.quantity} | ₹{parseFloat(trade.entryPrice).toLocaleString()}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => exitTradeMutation.mutate(trade.id)}
                      disabled={exitTradeMutation.isPending}
                      className="h-6 w-6 p-0 hover:bg-red-50 hover:border-red-200"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-500 py-2 text-xs">
                No manual trades active
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Algo Trades */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Algo Trades</h3>
            <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
              Recent Strategy Trades
            </span>
          </div>
          
          {trades.filter(trade => trade.source === 'WEBHOOK' || trade.source === 'STRATEGY').length > 0 ? (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {trades.filter(trade => trade.source === 'WEBHOOK' || trade.source === 'STRATEGY').slice(0, 8).map((trade) => (
                <div key={trade.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-sm">{trade.symbol}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        trade.side === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {trade.side}
                      </span>
                      <span className="text-xs bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                        {trade.source}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      Qty: {trade.quantity} | Entry: ₹{parseFloat(trade.entryPrice).toLocaleString()}
                      {trade.createdAt && (
                        <span className="ml-2">• {new Date(trade.createdAt).toLocaleTimeString()}</span>
                      )}
                    </div>
                  </div>
                  <div className={`text-xs px-2 py-1 rounded ${
                    trade.status === 'EXECUTED' ? 'bg-green-100 text-green-800' :
                    trade.status === 'CLOSED' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {trade.status}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-500 py-8 text-sm">
              <div className="mb-2">No algo trades yet</div>
              <div className="text-xs text-slate-400">
                Strategy and webhook trades will appear here
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
