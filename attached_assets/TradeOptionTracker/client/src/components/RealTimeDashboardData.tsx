import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface MarketDataItem {
  symbol?: string;
  title?: string;
  name?: string;
  value?: string;
  price?: string;
  change: string;
  changePercent: string;
  isPositive: boolean;
  pair?: string;
  rate?: string;
  commodity?: string;
  unit?: string;
}

interface MarketData {
  overview: MarketDataItem[];
  stocks: MarketDataItem[];
  forex: MarketDataItem[];
  commodities: MarketDataItem[];
}

interface RealTimeDashboardDataProps {
  onStockClick?: (symbol: string) => void;
}

export function RealTimeDashboardData({ onStockClick }: RealTimeDashboardDataProps) {
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  // Fetch market data with automatic refresh
  const { data: marketData, isLoading, error } = useQuery<MarketData>({
    queryKey: ["/api/market/overview", lastUpdate],
    refetchInterval: 5000, // Refresh every 5 seconds for real-time data
    staleTime: 0, // Always consider data stale to ensure fresh fetches
  });

  // Update last update time to trigger re-fetch
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(Date.now());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (isLoading && !marketData) {
    return (
      <div className="space-y-6">
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200">
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            <RefreshCw className="h-8 w-8 mx-auto mb-2" />
            <p>Failed to load market data</p>
            <p className="text-sm text-gray-500">Please check your connection</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatLastUpdate = () => {
    return new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Last Update Indicator */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Market Overview</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Live • {formatLastUpdate()}</span>
        </div>
      </div>

      {/* Market Indices */}
      {marketData?.overview && marketData.overview.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Indian Indices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {marketData.overview.map((index, i) => (
                <div key={i} className="text-center p-3 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900">{index.title}</h4>
                  <p className="text-lg font-bold text-gray-900">₹{index.value}</p>
                  <div className={`flex items-center justify-center space-x-1 text-sm ${
                    index.isPositive ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {index.isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span>{index.isPositive ? '+' : ''}₹{index.change}</span>
                    <span>({index.changePercent})</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Stocks */}
      {marketData?.stocks && marketData.stocks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Top Stocks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {marketData.stocks.slice(0, 8).map((stock, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                  onClick={() => onStockClick && onStockClick(stock.symbol || '')}
                >
                  <div>
                    <h4 className="font-medium text-gray-900">{stock.symbol}</h4>
                    <p className="text-sm text-gray-600 truncate">{stock.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">₹{stock.price}</p>
                    <div className={`flex items-center space-x-1 text-sm ${
                      stock.isPositive ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stock.isPositive ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      <span>{stock.isPositive ? '+' : ''}₹{stock.change}</span>
                      <span>({stock.changePercent})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Forex Data */}
      {marketData?.forex && marketData.forex.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Currency Exchange</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {marketData.forex.map((forex, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{forex.pair}</h4>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">₹{forex.rate}</p>
                    <div className={`flex items-center space-x-1 text-sm ${
                      forex.isPositive ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {forex.isPositive ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      <span>({forex.changePercent})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Commodities */}
      {marketData?.commodities && marketData.commodities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Commodities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {marketData.commodities.map((commodity, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{commodity.commodity}</h4>
                    <p className="text-sm text-gray-600">{commodity.unit}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">₹{commodity.price}</p>
                    <div className={`flex items-center space-x-1 text-sm ${
                      commodity.isPositive ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {commodity.isPositive ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      <span>({commodity.changePercent})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}