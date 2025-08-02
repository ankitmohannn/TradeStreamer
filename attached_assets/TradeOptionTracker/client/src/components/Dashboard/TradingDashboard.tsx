import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import RealTimeMarketData from "@/components/RealTimeMarketData";
import FOTab from "./FOTab";
import StockDetailView from "@/components/StockDetailView";
import { UniversalSearch } from "@/components/UniversalSearch";
import { RealTimeDashboardData } from "@/components/RealTimeDashboardData";
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Star, 
  Bell, 
  Wallet,
  BarChart3,
  Globe,
  Coins,
  Zap,
  Plus,
  RefreshCw
} from "lucide-react";

interface MarketOverviewProps {
  title: string;
  change: number;
  value: string;
  icon: React.ReactNode;
}

const MarketOverviewCard = ({ title, change, value, icon }: MarketOverviewProps) => (
  <Card className="p-4 border border-gray-200 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-blue-50 rounded-lg">
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">{title}</p>
          <p className="text-lg font-bold text-gray-900">{value}</p>
        </div>
      </div>
      <div className={`flex items-center space-x-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
        {change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
        <span className="text-sm font-medium">
          {Math.abs(change).toFixed(2)}%
        </span>
      </div>
    </div>
  </Card>
);

interface StockCardProps {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
}

const StockCard = ({ symbol, name, price, change, changePercent, volume, onClick }: StockCardProps & { onClick?: () => void }) => {
  // Add null checks to prevent slice error
  if (!symbol || !name || price === undefined || change === undefined || changePercent === undefined) {
    return null;
  }

  return (
    <Card className="p-4 border border-gray-200 hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-xs font-bold text-blue-600">{symbol.slice(0, 2)}</span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{symbol}</p>
            <p className="text-xs text-gray-500 truncate max-w-24">{name}</p>
          </div>
        </div>
      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
        <Star className="h-4 w-4" />
      </Button>
    </div>
    
    <div className="flex items-center justify-between">
      <div>
        <p className="text-lg font-bold text-gray-900">₹{price.toFixed(2)}</p>
        {volume && (
          <p className="text-xs text-gray-500">Vol: {(volume / 1000).toFixed(0)}K</p>
        )}
      </div>
      <div className={`text-right ${changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
        <p className="text-sm font-medium">
          {changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%
        </p>
        <p className="text-xs">
          {change >= 0 ? '+' : ''}₹{change.toFixed(2)}
        </p>
      </div>
    </div>
  </Card>
  );
};

const QuickActions = () => (
  <div className="bg-white rounded-lg border border-gray-200 p-4">
    <h3 className="text-sm font-medium text-gray-900 mb-3">Quick Actions</h3>
    <div className="grid grid-cols-2 gap-3">
      <Button variant="outline" className="flex items-center space-x-2 h-12">
        <Zap className="h-4 w-4" />
        <span>Quick Buy</span>
      </Button>
      <Button variant="outline" className="flex items-center space-x-2 h-12">
        <Plus className="h-4 w-4" />
        <span>Add Alert</span>
      </Button>
      <Button variant="outline" className="flex items-center space-x-2 h-12">
        <BarChart3 className="h-4 w-4" />
        <span>SIP</span>
      </Button>
      <Button variant="outline" className="flex items-center space-x-2 h-12">
        <RefreshCw className="h-4 w-4" />
        <span>Rebalance</span>
      </Button>
    </div>
  </div>
);

export default function TradingDashboard() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const [showStockDetail, setShowStockDetail] = useState(false);

  // Fetch real portfolio data
  const { data: portfolioData } = useQuery<{
    totalValue: string;
    todayPnL: string;
    todayPnLPercent: string;
    invested: string;
    availableFunds: string;
  }>({
    queryKey: ["/api/portfolio"],
    enabled: !!user,
  });

  // Fetch live market data
  const { data: marketData } = useQuery<{
    overview: Array<{ title: string; value: string; change: string; changePercent: string; isPositive: boolean }>;
    stocks: Array<{ symbol: string; name: string; price: number; change: number; changePercent: number; isPositive: boolean; volume?: number }>;
    forex: Array<{ pair: string; rate: string; change: string; changePercent: string; isPositive: boolean }>;
    commodities: Array<{ commodity: string; price: string; unit: string; change: string; changePercent: string; isPositive: boolean }>;
  }>({
    queryKey: ["/api/market/overview"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Default data structure for display
  const portfolio = portfolioData || {
    totalValue: "₹0",
    todayPnL: "₹0",
    todayPnLPercent: "0%",
    invested: "₹0",
    availableFunds: "₹0"
  };

  const marketOverview = marketData?.overview || [];

  const topStocks = marketData?.stocks || [];
  const forexPairs = marketData?.forex || [];
  const commodities = marketData?.commodities || [];

  const handleStockClick = (symbol: string) => {
    setSelectedStock(symbol);
    setShowStockDetail(true);
  };

  const handleBackToStocks = () => {
    setShowStockDetail(false);
    setSelectedStock(null);
  };

  // Show stock detail view if a stock is selected
  if (showStockDetail && selectedStock) {
    return <StockDetailView symbol={selectedStock} onBack={handleBackToStocks} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-gray-900">Trade2Optionss</h1>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Pro
              </Badge>
            </div>
            
            <div className="flex-1 max-w-lg mx-4">
              <UniversalSearch
                placeholder="Search stocks, forex, commodities, F&O..."
                onSelectInstrument={(instrument) => {
                  setSelectedStock(instrument.symbol);
                  setShowStockDetail(true);
                }}
                className="w-full"
              />
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm">
                <Wallet className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-blue-100 text-sm">Total Portfolio Value</p>
              <p className="text-2xl font-bold">{portfolio.totalValue}</p>
            </div>
            <div>
              <p className="text-blue-100 text-sm">Today's P&L</p>
              <p className="text-xl font-semibold text-green-300">
                {portfolio.todayPnL} ({portfolio.todayPnLPercent})
              </p>
            </div>
            <div>
              <p className="text-blue-100 text-sm">Total Invested</p>
              <p className="text-xl font-semibold">{portfolio.invested}</p>
            </div>
            <div>
              <p className="text-blue-100 text-sm">Available Funds</p>
              <p className="text-xl font-semibold">{portfolio.availableFunds}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Market Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {marketOverview.map((item, index) => (
            <MarketOverviewCard 
              key={index} 
              title={item.title}
              value={item.value}
              change={parseFloat(item.changePercent)}
              icon={<BarChart3 className="h-5 w-5 text-blue-600" />}
            />
          ))}
        </div>

        {/* Main Trading Tabs */}
        <Tabs defaultValue="stocks" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="stocks" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Stocks</span>
            </TabsTrigger>
            <TabsTrigger value="forex" className="flex items-center space-x-2">
              <Globe className="h-4 w-4" />
              <span>Forex</span>
            </TabsTrigger>
            <TabsTrigger value="commodities" className="flex items-center space-x-2">
              <Coins className="h-4 w-4" />
              <span>Commodities</span>
            </TabsTrigger>
            <TabsTrigger value="futures" className="flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>F&O</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="futures" className="mt-0">
            <FOTab />
          </TabsContent>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <TabsContent value="stocks" className="mt-0">
                <div className="space-y-6">
                  <RealTimeMarketData 
                    symbols={['RELIANCE', 'TCS', 'INFY', 'HDFCBANK']}
                    showIndicators={true}
                    onStockClick={handleStockClick}
                  />
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>Top Stocks</span>
                        <Button variant="ghost" size="sm">View All</Button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {topStocks.length > 0 ? (
                          topStocks.map((stock: any, index) => (
                            <StockCard 
                              key={index} 
                              {...stock} 
                              onClick={() => handleStockClick(stock.symbol)}
                            />
                          ))
                        ) : (
                          <div className="col-span-2 text-center py-8">
                            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-500">Loading market data...</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="forex" className="mt-0">
                <div className="space-y-6">
                  <RealTimeMarketData 
                    symbols={['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD']}
                    showIndicators={true}
                  />
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Major Currency Pairs</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {forexPairs.length > 0 ? (
                          forexPairs.map((pair, index) => (
                            <StockCard 
                              key={index} 
                              symbol={pair.pair} 
                              name={pair.pair}
                              price={parseFloat(pair.rate)}
                              change={parseFloat(pair.change)}
                              changePercent={parseFloat(pair.changePercent)}
                            />
                          ))
                        ) : (
                          <div className="col-span-2 text-center py-8">
                            <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-500">Loading forex data...</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="commodities" className="mt-0">
                <div className="space-y-6">
                  <RealTimeMarketData 
                    symbols={['XAUUSD', 'XAGUSD', 'USOIL', 'BRENTOIL']}
                    showIndicators={true}
                  />
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Commodity Prices</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {commodities.length > 0 ? (
                          commodities.map((commodity, index) => (
                            <StockCard 
                              key={index} 
                              symbol={commodity.commodity} 
                              name={commodity.commodity}
                              price={parseFloat(commodity.price)}
                              change={parseFloat(commodity.change)}
                              changePercent={parseFloat(commodity.changePercent)}
                            />
                          ))
                        ) : (
                          <div className="col-span-2 text-center py-8">
                            <Coins className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-500">Loading commodity data...</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>


            </div>

            <div className="lg:col-span-1">
              <div className="space-y-6">
                <QuickActions />
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">My Watchlist</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Button variant="ghost" size="sm" className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Add to Watchlist
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Market News</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="text-sm">
                        <p className="font-medium">Market updates available</p>
                        <p className="text-gray-500 text-xs">Real-time news coming soon</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </Tabs>
      </div>
    </div>
  );
}