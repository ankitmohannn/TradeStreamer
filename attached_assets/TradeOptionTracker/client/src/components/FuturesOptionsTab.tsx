import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import InteractiveTradingViewChart from './InteractiveTradingViewChart';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Filter,
  Calendar,
  Target,
  Zap,
  Activity
} from 'lucide-react';

interface FuturesOptionsTabProps {
  onTradeClick?: (symbol: string, type: 'FUTURES' | 'CALL' | 'PUT') => void;
}

const FuturesOptionsTab = ({ onTradeClick }: FuturesOptionsTabProps) => {
  const [selectedSymbol, setSelectedSymbol] = useState('NIFTY');
  const [selectedExpiry, setSelectedExpiry] = useState('25-JUL-2024');
  const [selectedStrike, setSelectedStrike] = useState('18500');
  const [searchTerm, setSearchTerm] = useState('');

  // Sample F&O data
  const futuresData = [
    { symbol: 'NIFTY', expiry: '25-JUL-2024', ltp: 18547.30, change: 87.45, changePercent: 0.47, volume: 2456789, oi: 8934567 },
    { symbol: 'BANKNIFTY', expiry: '25-JUL-2024', ltp: 43256.80, change: -124.30, changePercent: -0.29, volume: 1234567, oi: 4567890 },
    { symbol: 'FINNIFTY', expiry: '25-JUL-2024', ltp: 19876.45, change: 45.67, changePercent: 0.23, volume: 876543, oi: 2345678 },
    { symbol: 'RELIANCE', expiry: '25-JUL-2024', ltp: 2456.70, change: 12.30, changePercent: 0.50, volume: 567890, oi: 1234567 },
    { symbol: 'TCS', expiry: '25-JUL-2024', ltp: 3678.90, change: -23.45, changePercent: -0.63, volume: 345678, oi: 987654 },
  ];

  const optionsData = {
    strikes: ['18400', '18450', '18500', '18550', '18600'],
    calls: [
      { strike: '18400', ltp: 189.45, change: 12.30, iv: 18.45, volume: 123456, oi: 567890 },
      { strike: '18450', ltp: 145.80, change: 8.90, iv: 17.89, volume: 98765, oi: 432109 },
      { strike: '18500', ltp: 105.60, change: 5.45, iv: 17.23, volume: 234567, oi: 876543 },
      { strike: '18550', ltp: 72.30, change: 2.10, iv: 16.78, volume: 156789, oi: 345678 },
      { strike: '18600', ltp: 46.90, change: -1.20, iv: 16.45, volume: 87654, oi: 234567 },
    ],
    puts: [
      { strike: '18400', ltp: 42.15, change: -2.30, iv: 16.23, volume: 67890, oi: 123456 },
      { strike: '18450', ltp: 58.90, change: -1.80, iv: 16.67, volume: 89012, oi: 234567 },
      { strike: '18500', ltp: 78.45, change: -0.90, iv: 17.12, volume: 123456, oi: 456789 },
      { strike: '18550', ltp: 102.80, change: 1.45, iv: 17.56, volume: 98765, oi: 567890 },
      { strike: '18600', ltp: 132.60, change: 3.20, iv: 18.01, volume: 76543, oi: 345678 },
    ]
  };

  const expiryDates = [
    '25-JUL-2024',
    '01-AUG-2024', 
    '08-AUG-2024',
    '15-AUG-2024',
    '29-AUG-2024'
  ];

  const underlyingSymbols = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK'];

  const formatNumber = (num: number) => {
    if (num >= 10000000) return `${(num / 10000000).toFixed(1)}Cr`;
    if (num >= 100000) return `${(num / 100000).toFixed(1)}L`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="space-y-6">
      {/* F&O Controls */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <CardTitle className="flex items-center">
              <Zap className="h-5 w-5 mr-2 text-orange-600" />
              Futures & Options
            </CardTitle>
            
            <div className="flex items-center space-x-3">
              <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {underlyingSymbols.map(symbol => (
                    <SelectItem key={symbol} value={symbol}>{symbol}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedExpiry} onValueChange={setSelectedExpiry}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {expiryDates.map(date => (
                    <SelectItem key={date} value={date}>{date}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search instruments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-48"
                />
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Interactive TradingView Chart */}
      <InteractiveTradingViewChart 
        symbol={selectedSymbol} 
        height={500}
        showControls={true}
      />

      {/* F&O Data Tabs */}
      <Tabs defaultValue="options" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="options">Options Chain</TabsTrigger>
          <TabsTrigger value="futures">Futures</TabsTrigger>
        </TabsList>

        <TabsContent value="options">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Options Chain - {selectedSymbol}</CardTitle>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Expiry: {selectedExpiry}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Calls */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-green-600 flex items-center">
                      <TrendingUp className="h-4 w-4 mr-2" />
                      CALLS
                    </h3>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="grid grid-cols-6 gap-2 text-xs font-medium text-gray-500 border-b pb-2">
                      <div>Strike</div>
                      <div>LTP</div>
                      <div>Change</div>
                      <div>IV</div>
                      <div>Volume</div>
                      <div>OI</div>
                    </div>
                    
                    {optionsData.calls.map((call, index) => (
                      <div
                        key={call.strike}
                        className={`grid grid-cols-6 gap-2 text-sm p-2 rounded hover:bg-gray-50 cursor-pointer ${
                          call.strike === selectedStrike ? 'bg-blue-50 border border-blue-200' : ''
                        }`}
                        onClick={() => setSelectedStrike(call.strike)}
                      >
                        <div className="font-medium">{call.strike}</div>
                        <div className="font-medium">{call.ltp}</div>
                        <div className={`${call.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {call.change >= 0 ? '+' : ''}{call.change}
                        </div>
                        <div className="text-gray-600">{call.iv}%</div>
                        <div className="text-gray-600">{formatNumber(call.volume)}</div>
                        <div className="text-gray-600">{formatNumber(call.oi)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Puts */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-red-600 flex items-center">
                      <TrendingDown className="h-4 w-4 mr-2" />
                      PUTS
                    </h3>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="grid grid-cols-6 gap-2 text-xs font-medium text-gray-500 border-b pb-2">
                      <div>Strike</div>
                      <div>LTP</div>
                      <div>Change</div>
                      <div>IV</div>
                      <div>Volume</div>
                      <div>OI</div>
                    </div>
                    
                    {optionsData.puts.map((put, index) => (
                      <div
                        key={put.strike}
                        className={`grid grid-cols-6 gap-2 text-sm p-2 rounded hover:bg-gray-50 cursor-pointer ${
                          put.strike === selectedStrike ? 'bg-blue-50 border border-blue-200' : ''
                        }`}
                        onClick={() => setSelectedStrike(put.strike)}
                      >
                        <div className="font-medium">{put.strike}</div>
                        <div className="font-medium">{put.ltp}</div>
                        <div className={`${put.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {put.change >= 0 ? '+' : ''}{put.change}
                        </div>
                        <div className="text-gray-600">{put.iv}%</div>
                        <div className="text-gray-600">{formatNumber(put.volume)}</div>
                        <div className="text-gray-600">{formatNumber(put.oi)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-6 flex justify-center space-x-4">
                <Button 
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => onTradeClick?.(selectedSymbol, 'CALL')}
                >
                  Buy Call ({selectedStrike})
                </Button>
                <Button 
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={() => onTradeClick?.(selectedSymbol, 'PUT')}
                >
                  Buy Put ({selectedStrike})
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="futures">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Futures Contracts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="grid grid-cols-7 gap-4 text-sm font-medium text-gray-500 border-b pb-2">
                  <div>Symbol</div>
                  <div>Expiry</div>
                  <div>LTP</div>
                  <div>Change</div>
                  <div>Change %</div>
                  <div>Volume</div>
                  <div>Open Interest</div>
                </div>
                
                {futuresData.map((future, index) => (
                  <div 
                    key={`${future.symbol}-${future.expiry}`}
                    className="grid grid-cols-7 gap-4 text-sm p-3 rounded hover:bg-gray-50 cursor-pointer border-l-4 border-transparent hover:border-blue-400"
                    onClick={() => onTradeClick?.(future.symbol, 'FUTURES')}
                  >
                    <div className="font-medium text-blue-600">{future.symbol}</div>
                    <div className="text-gray-600">{future.expiry}</div>
                    <div className="font-medium">₹{future.ltp.toLocaleString()}</div>
                    <div className={`${future.change >= 0 ? 'text-green-600' : 'text-red-600'} flex items-center`}>
                      {future.change >= 0 ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {future.change >= 0 ? '+' : ''}₹{future.change}
                    </div>
                    <div className={`${future.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {future.changePercent >= 0 ? '+' : ''}{future.changePercent}%
                    </div>
                    <div className="text-gray-600">{formatNumber(future.volume)}</div>
                    <div className="text-gray-600">{formatNumber(future.oi)}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-center">
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => onTradeClick?.(selectedSymbol, 'FUTURES')}
                >
                  Trade {selectedSymbol} Futures
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FuturesOptionsTab;