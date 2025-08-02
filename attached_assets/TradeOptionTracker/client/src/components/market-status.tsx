import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function MarketStatus() {
  const marketData = [
    { symbol: "EUR/USD", price: "1.0892", change: "+0.0012", isPositive: true, category: "Forex" },
    { symbol: "RELIANCE", price: "₹2,756.80", change: "+45.20", isPositive: true, category: "Indian" },
    { symbol: "BTCUSD", price: "$107,392", change: "-1,250", isPositive: false, category: "Crypto" },
    { symbol: "Gold/USD", price: "$2,085.45", change: "+12.30", isPositive: true, category: "Commodities" },
    { symbol: "AAPL", price: "$195.89", change: "+2.45", isPositive: true, category: "US Stock" },
    { symbol: "USDINR", price: "84.32", change: "+0.15", isPositive: true, category: "Forex" },
  ];

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">Market Overview</CardTitle>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-500">Live</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {marketData.map((item) => (
          <div key={item.symbol} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{item.symbol}</span>
                <Badge variant="secondary" className="text-xs w-fit">
                  {item.category}
                </Badge>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">{item.price}</div>
                <div className={`text-xs flex items-center ${
                  item.isPositive ? "text-trading-green" : "text-trading-red"
                }`}>
                  {item.isPositive ? (
                    <TrendingUp className="mr-1 h-3 w-3" />
                  ) : (
                    <TrendingDown className="mr-1 h-3 w-3" />
                  )}
                  {item.change}
                </div>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
