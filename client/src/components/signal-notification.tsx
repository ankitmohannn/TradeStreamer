import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TrendingUp, TrendingDown, X, Clock } from "lucide-react";

interface Signal {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  entryPrice: number;
  takeProfit?: number;
  stopLoss?: number;
  timestamp: Date;
  strategyName?: string;
}

interface SignalNotificationProps {
  signals: Signal[];
  onSignalDismiss: (id: string) => void;
  selectedBroker: string;
  autoTradeActive: boolean;
}

export default function SignalNotification({ 
  signals, 
  onSignalDismiss, 
  selectedBroker,
  autoTradeActive 
}: SignalNotificationProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Execute trade mutation
  const executeTradeMutation = useMutation({
    mutationFn: async (signal: Signal) => {
      const response = await apiRequest("POST", "/api/trades", {
        symbol: signal.symbol,
        side: signal.side,
        quantity: signal.quantity,
        entryPrice: signal.entryPrice.toString(),
        takeProfit: signal.takeProfit?.toString(),
        stopLoss: signal.stopLoss?.toString(),
        broker: selectedBroker,
        status: "EXECUTED",
      });
      return response.json();
    },
    onSuccess: (data, signal) => {
      toast({
        title: "Trade Executed",
        description: `${signal.side} order for ${signal.quantity} ${signal.symbol} executed successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
      onSignalDismiss(signal.id);
    },
    onError: (error, signal) => {
      toast({
        title: "Trade Failed",
        description: `Failed to execute ${signal.side} order for ${signal.symbol}`,
        variant: "destructive",
      });
    },
  });

  const handleExecuteSignal = (signal: Signal) => {
    executeTradeMutation.mutate(signal);
  };

  const handleDismissSignal = (id: string) => {
    onSignalDismiss(id);
  };

  if (signals.length === 0) return null;

  return (
    <div className="fixed top-20 right-6 z-50 space-y-3 max-w-sm">
      {signals.map((signal) => (
        <Card key={signal.id} className="border-2 border-orange-200 bg-orange-50 shadow-lg animate-in slide-in-from-right">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                {signal.side === 'BUY' ? (
                  <TrendingUp className="h-5 w-5 text-green-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-600" />
                )}
                <Badge variant={signal.side === 'BUY' ? 'default' : 'destructive'}>
                  {signal.side} SIGNAL
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDismissSignal(signal.id)}
                className="h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Symbol:</span>
                <span className="font-medium">{signal.symbol}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Quantity:</span>
                <span className="font-medium">{signal.quantity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Price:</span>
                <span className="font-medium">₹{signal.entryPrice.toLocaleString()}</span>
              </div>
              {signal.takeProfit && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Take Profit:</span>
                  <span className="font-medium text-green-600">₹{signal.takeProfit.toLocaleString()}</span>
                </div>
              )}
              {signal.stopLoss && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Stop Loss:</span>
                  <span className="font-medium text-red-600">₹{signal.stopLoss.toLocaleString()}</span>
                </div>
              )}
              <div className="flex items-center space-x-1 text-xs text-slate-500">
                <Clock className="h-3 w-3" />
                <span>{signal.timestamp.toLocaleTimeString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              {!autoTradeActive && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-xs text-yellow-800">
                    <strong>Auto Trade OFF:</strong> Signal detected but auto-execution is disabled. 
                    Use manual controls or enable Auto Trade to execute automatically.
                  </p>
                </div>
              )}
              
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  className={`flex-1 ${
                    signal.side === 'BUY' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                  onClick={() => handleExecuteSignal(signal)}
                  disabled={executeTradeMutation.isPending}
                >
                  {autoTradeActive ? 'Auto-Execute' : 'Manual Execute'} {signal.side}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDismissSignal(signal.id)}
                  className="flex-1"
                >
                  Ignore
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}