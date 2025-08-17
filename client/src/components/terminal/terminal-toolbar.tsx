import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  Sun, 
  Moon, 
  TrendingUp, 
  BarChart3, 
  Activity,
  Target,
  Waves
} from "lucide-react";
import { useTerminalStore } from './terminal-store';

interface TerminalToolbarProps {
  onAddIndicator?: (indicator: string) => void;
}

export default function TerminalToolbar({ onAddIndicator }: TerminalToolbarProps) {
  const { 
    timeframe, 
    setTimeframe, 
    theme, 
    setTheme, 
    indicators, 
    addIndicator, 
    removeIndicator 
  } = useTerminalStore();

  const timeframes = [
    { value: '1m', label: '1m' },
    { value: '5m', label: '5m' },
    { value: '15m', label: '15m' },
    { value: '1h', label: '1h' },
    { value: '1d', label: '1d' },
  ];

  const availableIndicators = [
    { id: 'sma', name: 'SMA', icon: TrendingUp },
    { id: 'ema', name: 'EMA', icon: BarChart3 },
    { id: 'rsi', name: 'RSI', icon: Activity },
    { id: 'macd', name: 'MACD', icon: Target },
    { id: 'bb', name: 'Bollinger Bands', icon: Waves },
  ];

  const handleIndicatorToggle = (indicatorId: string) => {
    if (indicators.includes(indicatorId)) {
      removeIndicator(indicatorId);
    } else {
      addIndicator(indicatorId);
      onAddIndicator?.(indicatorId);
    }
  };

  return (
    <div className="flex items-center justify-between p-3 border-b border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-700">
      {/* Left side - Timeframes */}
      <div className="flex items-center space-x-2">
        <Clock className="h-4 w-4 text-slate-500" />
        <Select value={timeframe} onValueChange={(value: any) => setTimeframe(value)}>
          <SelectTrigger className="w-20 h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {timeframes.map(tf => (
              <SelectItem key={tf.value} value={tf.value}>
                {tf.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Middle - Technical Indicators */}
      <div className="flex items-center space-x-2">
        <span className="text-sm text-slate-600 dark:text-slate-400">Indicators:</span>
        {availableIndicators.map(indicator => {
          const Icon = indicator.icon;
          const isActive = indicators.includes(indicator.id);
          
          return (
            <Button
              key={indicator.id}
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => handleIndicatorToggle(indicator.id)}
              className="h-8 px-2"
              data-testid={`button-indicator-${indicator.id}`}
            >
              <Icon className="h-3 w-3 mr-1" />
              {indicator.name}
            </Button>
          );
        })}
      </div>

      {/* Right side - Theme toggle and active indicators */}
      <div className="flex items-center space-x-2">
        {indicators.length > 0 && (
          <div className="flex items-center space-x-1">
            {indicators.map(ind => (
              <Badge key={ind} variant="secondary" className="text-xs">
                {ind.toUpperCase()}
              </Badge>
            ))}
          </div>
        )}
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="h-8 w-8 p-0"
          data-testid="button-theme-toggle"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}