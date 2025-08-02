import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import type { Trade } from "@shared/schema";

export default function TradesTable() {
  const { data: tradesResponse = { trades: [], totalCount: 0 }, isLoading } = useQuery<{ trades: Trade[], totalCount: number }>({
    queryKey: ["/api/trades"],
  });
  
  const trades = tradesResponse.trades;

  const getSideBadgeVariant = (side: string) => {
    return side === "BUY" ? "default" : "destructive";
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "EXECUTED":
        return "default";
      case "PENDING":
        return "secondary";
      case "CANCELLED":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const formatPnL = (pnl: string | null) => {
    if (!pnl) return "₹0";
    const value = parseFloat(pnl);
    const formatted = `₹${Math.abs(value).toLocaleString()}`;
    return value >= 0 ? `+${formatted}` : `-${formatted}`;
  };

  const getPnLColor = (pnl: string | null) => {
    if (!pnl) return "text-slate-900";
    const value = parseFloat(pnl);
    return value >= 0 ? "text-green-600" : "text-red-600";
  };

  if (isLoading) {
    return (
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-900">Recent Trades</h3>
          <Button variant="ghost" className="text-sm text-green-500 hover:text-green-600">
            View All
          </Button>
        </div>
        
        {trades.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-500">No trades found</p>
            <p className="text-sm text-slate-400 mt-1">Your trading history will appear here</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 text-sm font-medium text-slate-600">Time</th>
                  <th className="text-left py-3 text-sm font-medium text-slate-600">Symbol</th>
                  <th className="text-left py-3 text-sm font-medium text-slate-600">Side</th>
                  <th className="text-left py-3 text-sm font-medium text-slate-600">Quantity</th>
                  <th className="text-left py-3 text-sm font-medium text-slate-600">Price</th>
                  <th className="text-left py-3 text-sm font-medium text-slate-600">P&L</th>
                  <th className="text-left py-3 text-sm font-medium text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade) => (
                  <tr key={trade.id} className="border-b border-slate-100 hover:bg-slate-50 transition duration-200">
                    <td className="py-3 text-sm text-slate-900">
                      {trade.createdAt ? format(new Date(trade.createdAt), "HH:mm:ss") : "--"}
                    </td>
                    <td className="py-3 text-sm font-medium text-slate-900">
                      {trade.symbol}
                    </td>
                    <td className="py-3">
                      <Badge variant={getSideBadgeVariant(trade.side)} className="text-xs">
                        {trade.side}
                      </Badge>
                    </td>
                    <td className="py-3 text-sm text-slate-900">
                      {trade.quantity.toLocaleString()}
                    </td>
                    <td className="py-3 text-sm text-slate-900">
                      ₹{parseFloat(trade.entryPrice).toLocaleString()}
                    </td>
                    <td className={`py-3 text-sm font-medium ${getPnLColor(trade.pnl)}`}>
                      {formatPnL(trade.pnl)}
                    </td>
                    <td className="py-3">
                      <Badge variant={getStatusBadgeVariant(trade.status)} className="text-xs">
                        {trade.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
