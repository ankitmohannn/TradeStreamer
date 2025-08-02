import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Webhook, Play, Copy, CheckCircle, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";

interface WebhookDemoProps {
  onWebhookReceived: (message: string, type?: "success" | "error") => void;
}

export default function WebhookDemo({ onWebhookReceived }: WebhookDemoProps) {
  const [isCopied, setIsCopied] = useState(false);
  const queryClient = useQueryClient();

  // Sample webhook payload for demonstration
  const sampleWebhookPayload = {
    symbol: "BTCUSD",
    side: "BUY",
    lotSize: 0.1,
    takeProfit: 108000,
    stopLoss: 105000,
    entryPrice: 107000
  };

  const webhookUrl = `${window.location.origin}/api/webhook`;

  const webhookMutation = useMutation({
    mutationFn: async (payload: any) => {
      const response = await apiRequest("POST", "/api/webhook", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      onWebhookReceived("Webhook alert received successfully! Trade has been executed automatically.");
    },
    onError: (error: any) => {
      onWebhookReceived(error.message || "Failed to process webhook", "error");
    },
  });

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  };

  const handleTestWebhook = () => {
    webhookMutation.mutate(sampleWebhookPayload);
  };

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
        <div>
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
            <Webhook className="mr-2 h-5 w-5 text-blue-600" />
            TradingView Webhook
          </CardTitle>
          <p className="text-sm text-gray-500 mt-1">
            Receive automated trading signals from TradingView alerts
          </p>
        </div>
        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
          Integration Ready
        </Badge>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Webhook URL Section */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Webhook URL</h4>
          <div className="flex items-center space-x-2">
            <div className="flex-1 p-3 bg-gray-50 rounded-lg border">
              <code className="text-sm text-gray-700 font-mono break-all">
                {webhookUrl}
              </code>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyUrl}
              className="flex items-center space-x-1"
            >
              {isCopied ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{isCopied ? "Copied!" : "Copy"}</span>
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Use this URL in your TradingView alert webhook configuration
          </p>
        </div>

        {/* Webhook Payload Example */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Expected JSON Payload</h4>
          <Textarea
            readOnly
            value={JSON.stringify(sampleWebhookPayload, null, 2)}
            className="font-mono text-sm bg-gray-50 min-h-[120px]"
          />
        </div>

        {/* Test Webhook */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Test Integration</h4>
          <Button
            onClick={handleTestWebhook}
            disabled={webhookMutation.isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Play className="mr-2 h-4 w-4" />
            {webhookMutation.isPending ? "Sending Test Alert..." : "Send Test Webhook"}
          </Button>
          <p className="text-xs text-gray-500 mt-2">
            This will simulate a TradingView alert and create a test trade
          </p>
        </div>

        {/* Instructions */}
        <Alert className="bg-blue-50 border-blue-200">
          <AlertDescription className="text-sm text-blue-800">
            <strong>Setup Instructions:</strong>
            <ol className="list-decimal list-inside mt-2 space-y-1">
              <li>Copy the webhook URL above</li>
              <li>Go to TradingView and create a new alert</li>
              <li>In the alert settings, enable "Webhook URL"</li>
              <li>Paste the webhook URL and configure the JSON payload</li>
              <li>Save the alert - trades will be executed automatically!</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* Documentation Links */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">Documentation & Guides</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => window.open('/WEBHOOK_DOCUMENTATION.md', '_blank')}
            >
              <FileText className="mr-2 h-4 w-4" />
              User Guide
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => window.open('/TECHNICAL_INTEGRATION.md', '_blank')}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Technical Docs
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => window.open('/API_REFERENCE.md', '_blank')}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              API Reference
            </Button>
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <p>• Complete TradingView integration setup</p>
            <p>• 40+ supported trading symbols with examples</p>
            <p>• Security features and best practices</p>
            <p>• Technical implementation details</p>
          </div>
        </div>

        <Separator />

        {/* Supported Fields */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Supported Fields</h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <Badge variant="outline" className="text-green-700 border-green-300">Required</Badge>
              <ul className="text-gray-600 space-y-1 ml-2">
                <li>• symbol (e.g., "BTCUSD")</li>
                <li>• side ("BUY" or "SELL")</li>
                <li>• lotSize (e.g., 0.01)</li>
                <li>• takeProfit (number)</li>
                <li>• stopLoss (number)</li>
              </ul>
            </div>
            <div className="space-y-1">
              <Badge variant="outline" className="text-blue-700 border-blue-300">Optional</Badge>
              <ul className="text-gray-600 space-y-1 ml-2">
                <li>• entryPrice (market if omitted)</li>
                <li>• Custom fields for tracking</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}