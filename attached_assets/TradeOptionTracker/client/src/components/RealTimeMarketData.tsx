import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
  volume: number;
}

interface RealTimeMarketDataProps {
  symbols?: string[];
  showIndicators?: boolean;
  onStockClick?: (symbol: string) => void;
}

export default function RealTimeMarketData({ 
  symbols = ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK'], 
  showIndicators = false,
  onStockClick
}: RealTimeMarketDataProps) {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Fetch real-time stock data using polling
  const { data: stockData, isLoading, error } = useQuery({
    queryKey: ['/api/realtime/stocks', symbols.join(','), lastUpdate.getTime()],
    queryFn: async () => {
      const response = await fetch(`/api/realtime/stocks?symbols=${symbols.join(',')}`);
      if (!response.ok) throw new Error('Failed to fetch stock data');
      return response.json() as Promise<StockData[]>;
    },
    refetchInterval: 15000, // Refresh every 15 seconds (industry standard)
    staleTime: 10000, // Consider data fresh for 10 seconds
  });

  // Auto-refresh trigger - reduced frequency for better UX
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 15000); // Update every 15 seconds

    return () => clearInterval(interval);
  }, []);

  const formatPrice = (price: number) => {
    return `₹${price.toFixed(2)}`;
  };

  const formatPercent = (percent: number) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
  };

  if (isLoading && !stockData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Real-Time Market Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {symbols.map((symbol) => (
              <div key={symbol} className="animate-pulse">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                    <div className="h-3 bg-gray-200 rounded w-32"></div>
                  </div>
                  <div className="space-y-2 text-right">
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                    <div className="h-3 bg-gray-200 rounded w-12"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Real-Time Market Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 mx-auto mb-4 text-red-500" />
            <p className="text-red-600 font-medium">Failed to load market data</p>
            <p className="text-gray-500 text-sm mt-2">Check your connection and try again</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Real-Time Market Data</CardTitle>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm">Live</span>
            </div>
            <span className="text-sm text-gray-500">Live Updates</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {stockData && stockData.length > 0 ? (
            stockData.map((stock) => (
              <div 
                key={stock.symbol} 
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => onStockClick && onStockClick(stock.symbol)}
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{stock.symbol}</h3>
                      <p className="text-sm text-gray-600">{stock.name}</p>
                    </div>
                    <Badge 
                      variant={stock.isPositive ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {stock.isPositive ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {formatPercent(stock.changePercent)}
                    </Badge>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">
                    {formatPrice(stock.price)}
                  </p>
                  <p className={`text-sm font-medium ${stock.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                    {stock.isPositive ? '+' : ''}₹{Math.abs(stock.change).toFixed(2)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No market data available</p>
            </div>
          )}
        </div>
        
        {stockData && stockData.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>Live market data updates every 15 seconds</span>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Real-time data</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}