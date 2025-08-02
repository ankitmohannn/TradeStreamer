import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Webhook, Send, Code, AlertCircle } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

// Supported symbols as per integration guide
const SUPPORTED_SYMBOLS = [
  // Forex Pairs
  'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
  'EURJPY', 'EURGBP', 'GBPJPY', 'AUDCAD', 'CADJPY',
  // Cryptocurrencies
  'BTCUSD', 'ETHUSD', 'ADAUSD', 'SOLUSD', 'DOTUSD', 'LINKUSD', 'LTCUSD',
  // Commodities
  'XAUUSD', 'XAGUSD', 'USOIL', 'UKOIL',
  // Indian Stocks
  'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ITC', 'SBIN', 'HINDUNILVR', 'BHARTIARTL',
  // Indian Indices
  'NIFTY50', 'BANKNIFTY', 'SENSEX', 'GOLD', 'BITCOIN', 'CRUDEOIL'
];

export default function WebhookDemo() {
  const [symbol, setSymbol] = useState("EURUSD");
  const [side, setSide] = useState("BUY");
  const [lotSize, setLotSize] = useState("1.0");
  const [entryPrice, setEntryPrice] = useState("1.0950");
  const [takeProfit, setTakeProfit] = useState("1.1000");
  const [stopLoss, setStopLoss] = useState("1.0900");
  const [customJson, setCustomJson] = useState("");
  const [useCustomJson, setUseCustomJson] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const webhookMutation = useMutation({
    mutationFn: async (payload: any) => {
      const response = await apiRequest("POST", "/api/webhook", payload);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Webhook Test Successful",
        description: `Trade created: ${data.trade.side} ${data.trade.lotSize} ${data.trade.symbol}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Webhook Test Failed",
        description: error.message || "Failed to process webhook",
        variant: "destructive",
      });
    },
  });

  const handleSendTestWebhook = () => {
    let payload;
    
    if (useCustomJson) {
      try {
        payload = JSON.parse(customJson);
      } catch (error) {
        toast({
          title: "Invalid JSON",
          description: "Please enter valid JSON format",
          variant: "destructive",
        });
        return;
      }
    } else {
      payload = {
        symbol,
        side,
        lotSize: parseFloat(lotSize),
        entryPrice: parseFloat(entryPrice),
        takeProfit: parseFloat(takeProfit),
        stopLoss: parseFloat(stopLoss),
      };
    }

    webhookMutation.mutate(payload);
  };

  const generateSampleJson = () => {
    const samplePayload = {
      symbol,
      side,
      lotSize: parseFloat(lotSize),
      entryPrice: parseFloat(entryPrice),
      takeProfit: parseFloat(takeProfit),
      stopLoss: parseFloat(stopLoss),
    };
    setCustomJson(JSON.stringify(samplePayload, null, 2));
  };

  const getWebhookUrl = () => {
    const domains = import.meta.env.VITE_REPLIT_DOMAINS || window.location.hostname;
    const domain = domains.split(',')[0];
    return `https://${domain}/api/webhook`;
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Webhook className="h-5 w-5" />
          <span>Webhook Demo</span>
        </CardTitle>
        <p className="text-sm text-slate-600">
          Test webhook integration for automated trading signals
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Webhook URL */}
        <div className="bg-slate-50 p-4 rounded-lg">
          <Label className="text-sm font-medium text-slate-700">Webhook URL</Label>
          <div className="mt-1 p-2 bg-white border rounded text-sm font-mono break-all">
            {getWebhookUrl()}
          </div>
        </div>

        {/* Test Mode Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Label className="text-sm font-medium">Test Mode:</Label>
            <Button
              variant={!useCustomJson ? "default" : "outline"}
              size="sm"
              onClick={() => setUseCustomJson(false)}
            >
              Form Input
            </Button>
            <Button
              variant={useCustomJson ? "default" : "outline"}
              size="sm"
              onClick={() => setUseCustomJson(true)}
            >
              Custom JSON
            </Button>
          </div>
        </div>

        {!useCustomJson ? (
          /* Form Input Mode */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="symbol">Symbol</Label>
              <Select value={symbol} onValueChange={setSymbol}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  <SelectItem value="" disabled>Select a symbol</SelectItem>
                  {SUPPORTED_SYMBOLS.map((sym) => (
                    <SelectItem key={sym} value={sym}>
                      {sym}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="side">Side</Label>
              <Select value={side} onValueChange={setSide}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BUY">BUY</SelectItem>
                  <SelectItem value="SELL">SELL</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="lotSize">Lot Size</Label>
              <Input
                id="lotSize"
                type="number"
                step="0.1"
                value={lotSize}
                onChange={(e) => setLotSize(e.target.value)}
                placeholder="1.0"
              />
            </div>

            <div>
              <Label htmlFor="entryPrice">Entry Price</Label>
              <Input
                id="entryPrice"
                type="number"
                step="0.0001"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                placeholder="1.0950"
              />
            </div>

            <div>
              <Label htmlFor="takeProfit">Take Profit</Label>
              <Input
                id="takeProfit"
                type="number"
                step="0.0001"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                placeholder="1.1000"
              />
            </div>

            <div>
              <Label htmlFor="stopLoss">Stop Loss</Label>
              <Input
                id="stopLoss"
                type="number"
                step="0.0001"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                placeholder="1.0900"
              />
            </div>
          </div>
        ) : (
          /* Custom JSON Mode */
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label>Custom JSON Payload</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={generateSampleJson}
                className="flex items-center space-x-1"
              >
                <Code className="h-3 w-3" />
                <span>Generate Sample</span>
              </Button>
            </div>
            <Textarea
              value={customJson}
              onChange={(e) => setCustomJson(e.target.value)}
              className="h-48 font-mono text-sm"
              placeholder={`{
  "symbol": "EURUSD",
  "side": "BUY",
  "lotSize": 1.0,
  "entryPrice": 1.0950,
  "takeProfit": 1.1000,
  "stopLoss": 1.0900
}`}
            />
          </div>
        )}

        {/* TradingView Example */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">TradingView Integration</h4>
              <p className="text-sm text-blue-700 mt-1">
                In TradingView alerts, use this JSON format in the webhook message:
              </p>
              <pre className="text-xs bg-white p-2 rounded mt-2 overflow-x-auto">
{`{
  "symbol": "{{ticker}}",
  "side": "BUY",
  "lotSize": 1.0,
  "entryPrice": {{close}},
  "takeProfit": {{close}} * 1.02,
  "stopLoss": {{close}} * 0.98
}`}
              </pre>
            </div>
          </div>
        </div>

        {/* Send Button */}
        <Button
          onClick={handleSendTestWebhook}
          disabled={webhookMutation.isPending}
          className="w-full"
        >
          <Send className="mr-2 h-4 w-4" />
          {webhookMutation.isPending ? "Sending..." : "Send Test Webhook"}
        </Button>
      </CardContent>
    </Card>
  );
}