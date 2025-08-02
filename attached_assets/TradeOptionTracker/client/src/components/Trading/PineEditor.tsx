import React, { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Save, 
  Upload, 
  Download, 
  Code, 
  BookOpen, 
  CheckCircle,
  XCircle,
  Maximize2,
  Minimize2,
  FileText,
  Settings
} from 'lucide-react';
import { pineScriptEngine, PineScriptCompileResult } from '@/lib/pineScript/pineScriptEngine';
import { dataFeedService } from '@/lib/pineScript/dataFeedService';

interface PineEditorProps {
  symbol?: string;
  onIndicatorsUpdate?: (indicators: any[]) => void;
  onStrategyUpdate?: (strategy: any) => void;
}

const PineEditor: React.FC<PineEditorProps> = ({ 
  symbol = 'NIFTY25FEB50700CE', 
  onIndicatorsUpdate, 
  onStrategyUpdate 
}) => {
  const codeEditorRef = useRef<HTMLTextAreaElement>(null);
  const [dataSubscription, setDataSubscription] = useState<string | null>(null);
  const [code, setCode] = useState(`//@version=5
strategy("RSI Strategy", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=20)

// Input parameters
rsi_length = input.int(14, title="RSI Length")
rsi_oversold = input.int(30, title="RSI Oversold Level")
rsi_overbought = input.int(70, title="RSI Overbought Level")

// Calculate RSI
rsi = ta.rsi(close, rsi_length)

// Strategy conditions
long_condition = ta.crossover(rsi, rsi_oversold)
short_condition = ta.crossunder(rsi, rsi_overbought)

// Execute trades
if (long_condition)
    strategy.entry("Long", strategy.long)

if (short_condition)
    strategy.entry("Short", strategy.short)

// Plot RSI levels
hline(rsi_overbought, "Overbought", color=color.red)
hline(rsi_oversold, "Oversold", color=color.green)
hline(50, "Midline", color=color.gray)

// Plot signals
plotshape(long_condition, title="Buy Signal", location=location.belowbar, color=color.green, style=shape.labelup, text="BUY")
plotshape(short_condition, title="Sell Signal", location=location.abovebar, color=color.red, style=shape.labeldown, text="SELL")
`);

  const [compileResult, setCompileResult] = useState<PineScriptCompileResult | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [priceData, setPriceData] = useState<any[]>([]);
  const [selectedInterval, setSelectedInterval] = useState<'1m' | '5m' | '15m' | '1h'>('5m');

  // Subscribe to data feed on mount
  useEffect(() => {
    const config = {
      symbol,
      interval: selectedInterval,
      from: Date.now() - 7 * 24 * 60 * 60 * 1000, // 7 days ago
      to: Date.now()
    };

    const subscriptionId = dataFeedService.subscribe(config, (data) => {
      setPriceData(data);
      pineScriptEngine.setPriceData(data);
    });

    setDataSubscription(subscriptionId);

    return () => {
      if (subscriptionId) {
        dataFeedService.unsubscribe(subscriptionId);
      }
    };
  }, [symbol, selectedInterval]);

  const compileCode = async () => {
    setIsCompiling(true);
    
    try {
      // Ensure we have price data
      if (priceData.length === 0) {
        setCompileResult({
          success: false,
          errors: ['No price data available. Please wait for data to load.'],
          warnings: [],
          indicators: [],
          executionTime: 0
        });
        return;
      }

      console.log(`Compiling Pine Script with ${priceData.length} bars of data`);
      
      // Compile Pine Script code
      const result = await pineScriptEngine.compile(code);
      setCompileResult(result);

      // Notify parent components
      if (result.success) {
        console.log(`Compilation successful: ${result.indicators.length} indicators generated`);
        if (onIndicatorsUpdate && result.indicators.length > 0) {
          onIndicatorsUpdate(result.indicators);
        }
        if (onStrategyUpdate && result.strategy) {
          onStrategyUpdate(result.strategy);
        }
      } else {
        console.error('Compilation failed:', result.errors);
      }
    } catch (error: any) {
      console.error('Pine Script compilation error:', error);
      setCompileResult({
        success: false,
        errors: [`Compilation error: ${error.message || 'Unknown error occurred'}`],
        warnings: [],
        indicators: [],
        executionTime: 0
      });
    } finally {
      setIsCompiling(false);
    }
  };

  const saveScript = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pine_script.pine';
    a.click();
  };

  const loadScript = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setCode(content);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className={`bg-white border rounded-lg ${isExpanded ? 'fixed inset-4 z-50' : 'h-full'}`}>
      <div className="flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold flex items-center">
            <Code className="h-5 w-5 mr-2" />
            Pine Script Editor
          </h3>
          <Badge variant="outline" className="text-green-600">Pine Script v5</Badge>
          <Badge variant="outline" className="text-xs">
            {priceData.length > 0 ? `${priceData.length} bars loaded` : 'Loading data...'}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          <select
            value={selectedInterval}
            onChange={(e) => setSelectedInterval(e.target.value as any)}
            className="px-3 py-1 text-sm border rounded-md"
          >
            <option value="1m">1 minute</option>
            <option value="5m">5 minutes</option>
            <option value="15m">15 minutes</option>
            <option value="1h">1 hour</option>
          </select>
          <Button variant="outline" size="sm" onClick={compileCode} disabled={isCompiling}>
            {isCompiling ? 'Compiling...' : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Compile & Run
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={saveScript}>
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <input
            type="file"
            id="pine-script-load"
            accept=".pine,.txt"
            onChange={loadScript}
            className="hidden"
          />
          <Button variant="outline" size="sm" onClick={() => document.getElementById('pine-script-load')?.click()}>
            <Upload className="h-4 w-4 mr-2" />
            Load
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div className="flex h-[480px]">
        <div className="flex-1 p-4">
          <textarea
            ref={codeEditorRef}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-full font-mono text-sm border rounded-lg p-4 resize-none"
            style={{ 
              backgroundColor: '#1e1e1e', 
              color: '#d4d4d4',
              lineHeight: '1.5'
            }}
            placeholder="// Pine Script code here..."
          />
        </div>

        <div className="w-64 border-l bg-gray-50 p-4">
          <h4 className="font-medium flex items-center mb-3">
            <BookOpen className="h-4 w-4 mr-2" />
            Documentation
          </h4>
          
          <ScrollArea className="h-64">
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-white rounded border">
                <h5 className="font-medium">Strategy Functions</h5>
                <ul className="mt-2 space-y-1 text-xs text-gray-600">
                  <li>strategy.entry()</li>
                  <li>strategy.close()</li>
                  <li>strategy.exit()</li>
                </ul>
              </div>
              
              <div className="p-3 bg-white rounded border">
                <h5 className="font-medium">Technical Analysis</h5>
                <ul className="mt-2 space-y-1 text-xs text-gray-600">
                  <li>ta.sma(source, length)</li>
                  <li>ta.ema(source, length)</li>
                  <li>ta.rsi(source, length)</li>
                  <li>ta.macd(source)</li>
                  <li>ta.bb(source, length, mult)</li>
                  <li>ta.crossover(source1, source2)</li>
                  <li>ta.crossunder(source1, source2)</li>
                </ul>
              </div>
              
              <div className="p-3 bg-white rounded border">
                <h5 className="font-medium">Plotting Functions</h5>
                <ul className="mt-2 space-y-1 text-xs text-gray-600">
                  <li>plot(series, title, color)</li>
                  <li>plotshape(condition, ...)</li>
                  <li>hline(level, title, color)</li>
                  <li>fill(series1, series2, color)</li>
                </ul>
              </div>
              
              <div className="p-3 bg-white rounded border">
                <h5 className="font-medium">Built-in Variables</h5>
                <ul className="mt-2 space-y-1 text-xs text-gray-600">
                  <li>close, open, high, low</li>
                  <li>volume</li>
                </ul>
              </div>
            </div>
          </ScrollArea>
        </div>
      </div>

      {compileResult && (
        <div className="border-t p-4 bg-gray-50">
          <div className="flex items-center space-x-2 mb-3">
            {compileResult.success ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600" />
            )}
            <h4 className="font-medium">
              {compileResult.success ? 'Compilation Successful' : 'Compilation Failed'}
            </h4>
          </div>

          {compileResult.success && compileResult.indicators.length > 0 && (
            <div>
              <h5 className="text-sm font-medium text-green-600 mb-1">Generated Indicators:</h5>
              <div className="flex flex-wrap gap-2">
                {compileResult.indicators.map((indicator, index) => (
                  <Badge key={index} variant="outline" className="text-green-600">
                    {indicator.name} ({indicator.type})
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {!compileResult.success && compileResult.errors.length > 0 && (
            <div className="mt-3">
              <h5 className="text-sm font-medium text-red-600 mb-1">Errors:</h5>
              <div className="space-y-1">
                {compileResult.errors.map((error, index) => (
                  <div key={index} className="text-sm text-red-600 bg-red-50 p-2 rounded">
                    {error}
                  </div>
                ))}
              </div>
            </div>
          )}

          {compileResult.executionTime && (
            <div className="mt-2 text-xs text-gray-500">
              Execution time: {compileResult.executionTime}ms
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PineEditor;