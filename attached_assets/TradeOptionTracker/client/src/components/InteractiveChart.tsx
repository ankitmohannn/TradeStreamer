import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  BarChart3,
  Minus,
  Plus,
  Target,
  Layers,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';

interface IndicatorConfig {
  id: string;
  name: string;
  visible: boolean;
  color: string;
  period?: number;
}

interface DrawingTool {
  id: string;
  name: string;
  icon: React.ReactNode;
  active: boolean;
}

interface InteractiveChartProps {
  symbol: string;
  data?: any[];
  height?: number;
}

const InteractiveChart = ({ symbol, data = [], height = 400 }: InteractiveChartProps) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D');
  const [indicators, setIndicators] = useState<IndicatorConfig[]>([
    { id: 'sma20', name: 'SMA 20', visible: false, color: '#FF6B6B', period: 20 },
    { id: 'sma50', name: 'SMA 50', visible: false, color: '#4ECDC4', period: 50 },
    { id: 'ema20', name: 'EMA 20', visible: false, color: '#45B7D1', period: 20 },
    { id: 'bb', name: 'Bollinger Bands', visible: false, color: '#96CEB4' },
    { id: 'rsi', name: 'RSI', visible: false, color: '#FFEAA7' },
    { id: 'macd', name: 'MACD', visible: false, color: '#DDA0DD' }
  ]);
  
  const [drawingTools, setDrawingTools] = useState<DrawingTool[]>([
    { id: 'line', name: 'Trend Line', icon: <Minus className="h-4 w-4" />, active: false },
    { id: 'horizontal', name: 'Horizontal Line', icon: <Minus className="h-4 w-4 rotate-90" />, active: false },
    { id: 'fibonacci', name: 'Fibonacci', icon: <Activity className="h-4 w-4" />, active: false },
    { id: 'support', name: 'Support/Resistance', icon: <Target className="h-4 w-4" />, active: false }
  ]);

  const timeframes = ['1m', '5m', '15m', '30m', '1H', '4H', '1D', '1W', '1M'];

  // Generate sample F&O data
  const generateSampleData = () => {
    const basePrice = 18500; // NIFTY base price
    const data = [];
    
    for (let i = 50; i >= 0; i--) {
      const date = new Date();
      date.setHours(date.getHours() - i);
      
      const random = Math.random() - 0.5;
      const price = basePrice + (random * 200) + (Math.sin(i / 10) * 100);
      const volume = 100000 + Math.random() * 500000;
      
      data.push({
        time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        price: Number(price.toFixed(2)),
        volume: Math.round(volume),
        sma20: price + (Math.random() - 0.5) * 50,
        sma50: price + (Math.random() - 0.5) * 100,
        ema20: price + (Math.random() - 0.5) * 30
      });
    }
    return data;
  };

  const chartData = generateSampleData();

  const toggleIndicator = (indicatorId: string) => {
    setIndicators(prev => prev.map(ind => ({
      ...ind,
      visible: ind.id === indicatorId ? !ind.visible : ind.visible
    })));
  };

  const toggleDrawingTool = (toolId: string) => {
    setDrawingTools(prev => prev.map(tool => ({
      ...tool,
      active: tool.id === toolId ? !tool.active : false
    })));
  };

  return (
    <div className="space-y-4">
      {/* Chart Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <span className="font-semibold text-gray-900">{symbol}</span>
            <span className="text-green-600 font-medium">₹18,547.30</span>
            <span className="text-green-600 text-sm">+1.24%</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeframes.map(tf => (
                <SelectItem key={tf} value={tf}>{tf}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Separator orientation="vertical" className="h-6" />
          
          <div className="flex items-center space-x-1">
            {drawingTools.map(tool => (
              <Button
                key={tool.id}
                variant={tool.active ? "default" : "outline"}
                size="sm"
                onClick={() => toggleDrawingTool(tool.id)}
                className="p-2"
              >
                {tool.icon}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Chart */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-4">
              <div style={{ height: height }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="time" 
                      stroke="#666"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="#666"
                      fontSize={12}
                      domain={['dataMin - 50', 'dataMax + 50']}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #ccc',
                        borderRadius: '8px'
                      }}
                    />
                    
                    {/* Main price line */}
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={false}
                      name="Price"
                    />
                    
                    {/* Technical Indicators */}
                    {indicators.filter(ind => ind.visible).map(indicator => (
                      <Line
                        key={indicator.id}
                        type="monotone"
                        dataKey={indicator.id}
                        stroke={indicator.color}
                        strokeWidth={1}
                        dot={false}
                        name={indicator.name}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              {/* Volume Chart */}
              <div style={{ height: 100 }} className="mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <XAxis dataKey="time" hide />
                    <YAxis hide />
                    <Area
                      type="monotone"
                      dataKey="volume"
                      stroke="#8884d8"
                      fill="#8884d8"
                      fillOpacity={0.3}
                    />
                    <Tooltip 
                      labelFormatter={() => 'Volume'}
                      formatter={(value: any) => [Number(value).toLocaleString(), 'Volume']}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Indicators Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center">
                <Layers className="h-4 w-4 mr-2" />
                Technical Indicators
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {indicators.map(indicator => (
                <div key={indicator.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: indicator.color }}
                    />
                    <span className="text-sm font-medium">{indicator.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleIndicator(indicator.id)}
                    className="p-1"
                  >
                    {indicator.visible ? (
                      <Eye className="h-4 w-4 text-blue-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center">
                <Settings className="h-4 w-4 mr-2" />
                Drawing Tools
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {drawingTools.map(tool => (
                <Button
                  key={tool.id}
                  variant={tool.active ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleDrawingTool(tool.id)}
                  className="w-full justify-start"
                >
                  {tool.icon}
                  <span className="ml-2">{tool.name}</span>
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Market Depth</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-green-600 font-medium">BUY</div>
                    <div className="space-y-1 mt-1">
                      <div className="flex justify-between">
                        <span>18547</span>
                        <span className="text-gray-500">245</span>
                      </div>
                      <div className="flex justify-between">
                        <span>18546</span>
                        <span className="text-gray-500">156</span>
                      </div>
                      <div className="flex justify-between">
                        <span>18545</span>
                        <span className="text-gray-500">98</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-red-600 font-medium">SELL</div>
                    <div className="space-y-1 mt-1">
                      <div className="flex justify-between">
                        <span>18548</span>
                        <span className="text-gray-500">189</span>
                      </div>
                      <div className="flex justify-between">
                        <span>18549</span>
                        <span className="text-gray-500">267</span>
                      </div>
                      <div className="flex justify-between">
                        <span>18550</span>
                        <span className="text-gray-500">134</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InteractiveChart;