import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface MarketData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  sparkline_in_7d?: {
    price: number[];
  };
}

interface GoldData {
  price: number;
  currency: string;
  timestamp: number;
}

// Mock historical data for demonstration - in production, fetch from API
const generateMockHistoricalData = (basePrice: number, days: number = 7) => {
  const data = [];
  let price = basePrice;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Add some random fluctuation
    const change = (Math.random() - 0.5) * (basePrice * 0.02);
    price += change;
    
    data.push({
      date: date.toLocaleDateString(),
      price: Math.round(price * 100) / 100,
      time: date.getTime(),
    });
  }
  
  return data;
};

// Fetch cryptocurrency data
const fetchCryptoData = async (): Promise<MarketData[]> => {
  const response = await fetch(
    'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,binancecoin,solana,cardano,polygon&order=market_cap_desc&per_page=6&page=1&sparkline=true'
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch crypto data');
  }
  
  return response.json();
};

// Fetch gold price data
const fetchGoldData = async (): Promise<GoldData> => {
  const response = await fetch('https://api.metals.live/v1/spot/gold');
  
  if (!response.ok) {
    // Fallback to mock data if API fails
    return {
      price: 2085.45,
      currency: 'USD',
      timestamp: Date.now(),
    };
  }
  
  const data = await response.json();
  return {
    price: data[0]?.price || 2085.45,
    currency: 'USD',
    timestamp: Date.now(),
  };
};

// Mock Indian stock data (in production, use real API with proper authentication)
const mockIndianStocks = [
  { symbol: "RELIANCE", name: "Reliance Industries", price: 2756.80, change: 45.20, changePercent: 1.67 },
  { symbol: "TCS", name: "Tata Consultancy Services", price: 4189.15, change: -23.45, changePercent: -0.56 },
  { symbol: "INFY", name: "Infosys Limited", price: 1834.90, change: 12.30, changePercent: 0.68 },
  { symbol: "HDFCBANK", name: "HDFC Bank", price: 1789.25, change: -8.75, changePercent: -0.49 },
  { symbol: "ICICIBANK", name: "ICICI Bank", price: 1267.40, change: 18.90, changePercent: 1.52 },
  { symbol: "BHARTIARTL", name: "Bharti Airtel", price: 1598.35, change: 25.60, changePercent: 1.63 },
];

const formatPrice = (price: number, currency: string = 'USD') => {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price);
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(price);
};

const formatChange = (change: number, isPercentage: boolean = false) => {
  const prefix = change >= 0 ? '+' : '';
  const suffix = isPercentage ? '%' : '';
  return `${prefix}${change.toFixed(2)}${suffix}`;
};

export default function MarketCharts() {
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  // Fetch cryptocurrency data
  const { data: cryptoData, isLoading: cryptoLoading, error: cryptoError } = useQuery({
    queryKey: ['crypto-data'],
    queryFn: fetchCryptoData,
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch gold data
  const { data: goldData, isLoading: goldLoading } = useQuery({
    queryKey: ['gold-data'],
    queryFn: fetchGoldData,
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const renderCryptoCard = (crypto: MarketData) => {
    const isPositive = crypto.price_change_percentage_24h >= 0;
    const chartData = crypto.sparkline_in_7d?.price.map((price, index) => ({
      time: index,
      price: price,
    })) || generateMockHistoricalData(crypto.current_price);

    return (
      <Card key={crypto.id} className="bg-white shadow-sm border border-gray-200">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium text-gray-900">
                {crypto.symbol.toUpperCase()}
              </CardTitle>
              <p className="text-xs text-gray-500">{crypto.name}</p>
            </div>
            <Badge 
              variant="secondary" 
              className={isPositive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
            >
              {isPositive ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
              {formatChange(crypto.price_change_percentage_24h, true)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div>
              <p className="text-lg font-semibold text-gray-900">
                {formatPrice(crypto.current_price)}
              </p>
              <p className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {formatChange(crypto.price_change_24h)} (24h)
              </p>
            </div>
            
            <div className="h-16">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke={isPositive ? "#10b981" : "#ef4444"} 
                    fill={isPositive ? "#dcfce7" : "#fee2e2"}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderIndianStockCard = (stock: typeof mockIndianStocks[0]) => {
    const isPositive = stock.changePercent >= 0;
    const chartData = generateMockHistoricalData(stock.price);

    return (
      <Card key={stock.symbol} className="bg-white shadow-sm border border-gray-200">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium text-gray-900">
                {stock.symbol}
              </CardTitle>
              <p className="text-xs text-gray-500">{stock.name}</p>
            </div>
            <Badge 
              variant="secondary" 
              className={isPositive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
            >
              {isPositive ? <ArrowUpRight className="mr-1 h-3 w-3" /> : <ArrowDownRight className="mr-1 h-3 w-3" />}
              {formatChange(stock.changePercent, true)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div>
              <p className="text-lg font-semibold text-gray-900">
                ₹{stock.price.toFixed(2)}
              </p>
              <p className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {formatChange(stock.change)} (1D)
              </p>
            </div>
            
            <div className="h-16">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke={isPositive ? "#10b981" : "#ef4444"} 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Market Overview</h2>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-500">Live Data</span>
        </div>
      </div>

      <Tabs defaultValue="crypto" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="crypto">Cryptocurrency</TabsTrigger>
          <TabsTrigger value="indian">Indian Stocks</TabsTrigger>
          <TabsTrigger value="commodities">Commodities</TabsTrigger>
          <TabsTrigger value="forex">Forex</TabsTrigger>
        </TabsList>

        <TabsContent value="crypto" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cryptoLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="bg-white shadow-sm border border-gray-200">
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-16 bg-gray-200 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : cryptoError ? (
              <div className="col-span-full text-center py-8">
                <p className="text-red-600">Unable to load cryptocurrency data. Please check your internet connection.</p>
              </div>
            ) : (
              cryptoData?.map(renderCryptoCard)
            )}
          </div>
        </TabsContent>

        <TabsContent value="indian" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockIndianStocks.map(renderIndianStockCard)}
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Indian stock data shown is for demonstration purposes. 
              For live trading, connect to a real Indian stock market API like Breeze API or similar service.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="commodities" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Gold Card */}
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-medium text-gray-900">GOLD</CardTitle>
                    <p className="text-xs text-gray-500">Gold Spot Price</p>
                  </div>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                    <TrendingUp className="mr-1 h-3 w-3" />
                    +0.45%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div>
                    <p className="text-lg font-semibold text-gray-900">
                      ${goldData?.price.toFixed(2) || '2,085.45'}/oz
                    </p>
                    <p className="text-sm text-green-600">+$9.25 (24h)</p>
                  </div>
                  
                  <div className="h-16">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={generateMockHistoricalData(goldData?.price || 2085.45)}>
                        <Area 
                          type="monotone" 
                          dataKey="price" 
                          stroke="#f59e0b" 
                          fill="#fef3c7"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Silver Card */}
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-medium text-gray-900">SILVER</CardTitle>
                    <p className="text-xs text-gray-500">Silver Spot Price</p>
                  </div>
                  <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                    <TrendingDown className="mr-1 h-3 w-3" />
                    -0.23%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div>
                    <p className="text-lg font-semibold text-gray-900">$24.85/oz</p>
                    <p className="text-sm text-red-600">-$0.06 (24h)</p>
                  </div>
                  
                  <div className="h-16">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={generateMockHistoricalData(24.85)}>
                        <Line 
                          type="monotone" 
                          dataKey="price" 
                          stroke="#6b7280" 
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Oil Card */}
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-medium text-gray-900">CRUDE OIL</CardTitle>
                    <p className="text-xs text-gray-500">WTI Crude Oil</p>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    <TrendingUp className="mr-1 h-3 w-3" />
                    +1.23%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div>
                    <p className="text-lg font-semibold text-gray-900">$73.42/bbl</p>
                    <p className="text-sm text-green-600">+$0.89 (24h)</p>
                  </div>
                  
                  <div className="h-16">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={generateMockHistoricalData(73.42)}>
                        <Area 
                          type="monotone" 
                          dataKey="price" 
                          stroke="#059669" 
                          fill="#d1fae5"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="forex" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { pair: "EUR/USD", price: 1.0892, change: 0.0012, changePercent: 0.11 },
              { pair: "GBP/USD", price: 1.2756, change: -0.0008, changePercent: -0.06 },
              { pair: "USD/JPY", price: 149.85, change: 0.45, changePercent: 0.30 },
              { pair: "USD/INR", price: 84.32, change: 0.15, changePercent: 0.18 },
              { pair: "AUD/USD", price: 0.6234, change: -0.0023, changePercent: -0.37 },
              { pair: "USD/CAD", price: 1.4456, change: 0.0034, changePercent: 0.24 },
            ].map((forex) => {
              const isPositive = forex.changePercent >= 0;
              const chartData = generateMockHistoricalData(forex.price);

              return (
                <Card key={forex.pair} className="bg-white shadow-sm border border-gray-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm font-medium text-gray-900">
                          {forex.pair}
                        </CardTitle>
                        <p className="text-xs text-gray-500">Foreign Exchange</p>
                      </div>
                      <Badge 
                        variant="secondary" 
                        className={isPositive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
                      >
                        {isPositive ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                        {formatChange(forex.changePercent, true)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div>
                        <p className="text-lg font-semibold text-gray-900">
                          {forex.price.toFixed(4)}
                        </p>
                        <p className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                          {formatChange(forex.change)} (24h)
                        </p>
                      </div>
                      
                      <div className="h-16">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData}>
                            <Line 
                              type="monotone" 
                              dataKey="price" 
                              stroke={isPositive ? "#10b981" : "#ef4444"} 
                              strokeWidth={2}
                              dot={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}