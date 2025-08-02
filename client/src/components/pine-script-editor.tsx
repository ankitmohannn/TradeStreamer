import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { PineScript } from "@shared/schema";

interface PineScriptEditorProps {
  isOpen: boolean;
  onClose: () => void;
}

const defaultScript = `//@version=5
strategy("My Strategy", overlay=true)

// Strategy logic here...
sma20 = ta.sma(close, 20)
sma50 = ta.sma(close, 50)

longCondition = ta.crossover(sma20, sma50)
shortCondition = ta.crossunder(sma20, sma50)

if (longCondition)
    strategy.entry("Long", strategy.long)

if (shortCondition)
    strategy.entry("Short", strategy.short)`;

export default function PineScriptEditor({ isOpen, onClose }: PineScriptEditorProps) {
  const [name, setName] = useState("");
  const [assignedIndex, setAssignedIndex] = useState("");
  const [timeframe, setTimeframe] = useState("15m");
  const [broker, setBroker] = useState("dhan");
  const [autoExecute, setAutoExecute] = useState(false);
  const [code, setCode] = useState(defaultScript);
  const [selectedScript, setSelectedScript] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch saved scripts
  const { data: pineScripts = [] } = useQuery<PineScript[]>({
    queryKey: ["/api/pine-scripts"],
    enabled: isOpen,
  });

  // Save script mutation
  const saveMutation = useMutation({
    mutationFn: async (scriptData: any) => {
      const response = await apiRequest("POST", "/api/pine-scripts", scriptData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Script Saved",
        description: "Your Pine Script strategy has been saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/pine-scripts"] });
      handleReset();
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
        title: "Save Failed",
        description: "Failed to save Pine Script. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!name.trim()) {
      toast({
        title: "Strategy Name Required",
        description: "Please enter a name for your strategy",
        variant: "destructive",
      });
      return;
    }

    if (!code.trim()) {
      toast({
        title: "Code Required",
        description: "Please enter your Pine Script code",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate({
      name: name.trim(),
      code: code.trim(),
      assignedIndex: assignedIndex === "none" ? null : assignedIndex,
      isActive: false,
    });
  };

  const handleLoadScript = (scriptId: string) => {
    const script = pineScripts.find((s) => s.id === scriptId);
    if (script) {
      setName(script.name);
      setCode(script.code);
      setAssignedIndex(script.assignedIndex || "none");
    }
  };

  const handleReset = () => {
    setName("");
    setAssignedIndex("none");
    setTimeframe("15m");
    setBroker("dhan");
    setAutoExecute(false);
    setCode(defaultScript);
    setSelectedScript("");
  };

  const getWebhookUrl = () => {
    const domains = import.meta.env.VITE_REPLIT_DOMAINS || window.location.hostname;
    const domain = domains.split(',')[0];
    return `https://${domain}/api/webhook`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Pine Script Editor</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto">
          <div className="space-y-4">
            {/* Controls */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-48">
                <Label htmlFor="strategyName">Strategy Name</Label>
                <Input
                  id="strategyName"
                  placeholder="Strategy Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="flex-1 min-w-48">
                <Label htmlFor="assignedIndex">Assign to Index</Label>
                <Select value={assignedIndex} onValueChange={setAssignedIndex}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select Index" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="NIFTY50">NIFTY 50</SelectItem>
                    <SelectItem value="BANKNIFTY">BANKNIFTY</SelectItem>
                    <SelectItem value="SENSEX">SENSEX</SelectItem>
                    <SelectItem value="GOLD">GOLD</SelectItem>
                    <SelectItem value="BITCOIN">BITCOIN</SelectItem>
                    <SelectItem value="CRUDEOIL">CRUDE OIL</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 min-w-36">
                <Label htmlFor="timeframe">Timeframe</Label>
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1m">1m</SelectItem>
                    <SelectItem value="5m">5m</SelectItem>
                    <SelectItem value="15m">15m</SelectItem>
                    <SelectItem value="1h">1h</SelectItem>
                    <SelectItem value="4h">4h</SelectItem>
                    <SelectItem value="1d">1d</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 min-w-36">
                <Label htmlFor="broker">Broker</Label>
                <Select value={broker} onValueChange={setBroker}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dhan">Dhan</SelectItem>
                    <SelectItem value="groww">Groww</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Select value={selectedScript} onValueChange={(value) => {
                  setSelectedScript(value);
                  if (value) handleLoadScript(value);
                }}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Load Saved" />
                  </SelectTrigger>
                  <SelectContent>
                    {pineScripts.map((script) => (
                      <SelectItem key={script.id} value={script.id}>
                        {script.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                  className="bg-green-500 hover:bg-green-600"
                >
                  Save Strategy
                </Button>
              </div>
            </div>
            
            {/* Code Editor */}
            <div>
              <Label htmlFor="codeEditor">Pine Script Code</Label>
              <Textarea
                id="codeEditor"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="h-96 font-mono text-sm mt-1"
                placeholder="Enter your Pine Script code here..."
              />
            </div>
            
            {/* Strategy Configuration */}
            <div className="bg-slate-50 p-4 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-slate-900">Strategy Configuration</h4>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="autoExecute"
                    checked={autoExecute}
                    onChange={(e) => setAutoExecute(e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="autoExecute" className="text-sm text-slate-600">
                    Auto Execute Trades
                  </label>
                </div>
              </div>
              
              <div className="text-sm text-slate-600">
                <strong>Webhook URL:</strong>
                <code className="bg-slate-200 px-2 py-1 rounded text-xs mt-1 block break-all">
                  {getWebhookUrl()}
                </code>
              </div>
              
              <div className="text-xs text-slate-500 bg-blue-50 p-3 rounded">
                <strong>Sample Webhook Payload:</strong>
                <pre className="mt-1 text-xs overflow-x-auto">
{`{
  "symbol": "${assignedIndex !== "none" ? assignedIndex : "NIFTY50"}",
  "side": "BUY",
  "quantity": 1,
  "entryPrice": {{close}},
  "takeProfit": {{close}} * 1.02,
  "stopLoss": {{close}} * 0.98,
  "broker": "${broker}",
  "autoExecute": ${autoExecute}
}`}
                </pre>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between pt-4 border-t">
              <Button variant="outline" onClick={handleReset}>
                Reset
              </Button>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
