import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { api } from "@/lib/api";
import { insertTradeSchema, TRADING_SYMBOLS, type InsertTrade } from "@shared/schema";

interface TradeFormProps {
  onTradeSubmitted: (message: string, type?: "success" | "error") => void;
}

export default function TradeForm({ onTradeSubmitted }: TradeFormProps) {
  const [selectedSide, setSelectedSide] = useState<"BUY" | "SELL">("BUY");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<InsertTrade>({
    resolver: zodResolver(insertTradeSchema),
    defaultValues: {
      symbol: "",
      side: "BUY",
      lotSize: 0.01,
      entryPrice: undefined,
      takeProfit: 0,
      stopLoss: 0,
      status: "PENDING",
      source: "MANUAL",
    },
  });

  const createTradeMutation = useMutation({
    mutationFn: api.createTrade,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      onTradeSubmitted("Your trade has been processed and is now pending execution.");
      form.reset();
      setSelectedSide("BUY");
    },
    onError: (error: any) => {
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
      onTradeSubmitted(error.message || "Failed to submit trade", "error");
    },
  });

  const onSubmit = (data: InsertTrade) => {
    createTradeMutation.mutate({
      ...data,
      side: selectedSide,
    });
  };

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
        <CardTitle className="text-lg font-semibold text-gray-900">New Trade</CardTitle>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-trading-green rounded-full"></div>
          <span className="text-xs text-gray-500">Live</span>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Symbol Selection */}
            <FormField
              control={form.control}
              name="symbol"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">Trading Symbol</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Symbol" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-80">
                      {(() => {
                        const categorizedSymbols: Record<string, Array<{value: string, label: string, category: string}>> = {};
                        
                        TRADING_SYMBOLS.forEach((symbol) => {
                          if (!categorizedSymbols[symbol.category]) {
                            categorizedSymbols[symbol.category] = [];
                          }
                          categorizedSymbols[symbol.category].push(symbol);
                        });

                        return Object.entries(categorizedSymbols).map(([category, symbols]) => (
                          <div key={category}>
                            <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                              {category}
                            </div>
                            {symbols.map((symbol) => (
                              <SelectItem key={symbol.value} value={symbol.value}>
                                <div className="flex items-center justify-between w-full">
                                  <span className="font-medium">{symbol.value}</span>
                                  <span className="text-xs text-gray-500 ml-2">{symbol.label}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </div>
                        ));
                      })()}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Trade Side Toggle */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Trade Direction</label>
              <div className="flex rounded-lg border border-gray-300 overflow-hidden">
                <Button
                  type="button"
                  onClick={() => setSelectedSide("BUY")}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    selectedSide === "BUY"
                      ? "bg-trading-green text-white hover:bg-trading-green"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                  variant="ghost"
                >
                  <ArrowUp className="mr-2 h-4 w-4" />
                  BUY
                </Button>
                <Button
                  type="button"
                  onClick={() => setSelectedSide("SELL")}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    selectedSide === "SELL"
                      ? "bg-trading-red text-white hover:bg-trading-red"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                  variant="ghost"
                >
                  <ArrowDown className="mr-2 h-4 w-4" />
                  SELL
                </Button>
              </div>
            </div>

            {/* Lot Size */}
            <FormField
              control={form.control}
              name="lotSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">Lot Size</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Entry Price */}
            <FormField
              control={form.control}
              name="entryPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Entry Price <span className="text-gray-400 text-xs">(Optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.00001"
                      placeholder="Market Price"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Take Profit */}
            <FormField
              control={form.control}
              name="takeProfit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Take Profit <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.00001"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Stop Loss */}
            <FormField
              control={form.control}
              name="stopLoss"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Stop Loss <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.00001"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-primary-blue text-white py-3 px-4 font-medium hover:bg-blue-700 focus:ring-2 focus:ring-primary-blue focus:ring-offset-2 transition-colors"
              disabled={createTradeMutation.isPending}
            >
              {createTradeMutation.isPending ? "Submitting..." : "Submit Trade"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
