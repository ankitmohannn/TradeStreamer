import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { validateBrokerConfig, formatValidationErrors, type BrokerConfig as BrokerValidationConfig } from "@/lib/broker-validation";
import Header from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Key, CheckCircle, AlertCircle, Settings, RefreshCw } from "lucide-react";

interface BrokerConfig {
  id: string;
  broker: string;
  apiKey?: string;
  apiSecret?: string;
  accessToken?: string;
  clientId?: string;
  isActive: boolean;
  status: 'connected' | 'disconnected' | 'testing';
  lastConnected?: string;
}

export default function BrokerIntegration() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const typedUser = user as User | undefined;
  const queryClient = useQueryClient();
  
  const [selectedBroker, setSelectedBroker] = useState("dhan");
  const [formData, setFormData] = useState({
    apiKey: "",
    apiSecret: "",
    accessToken: "",
    clientId: "",
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  // Fetch broker configurations
  const { data: brokerConfigs = [], isLoading: configsLoading } = useQuery<BrokerConfig[]>({
    queryKey: ["/api/broker-configs"],
    enabled: isAuthenticated,
  });

  // Save broker configuration mutation
  const saveBrokerMutation = useMutation({
    mutationFn: async (configData: any) => {
      const response = await apiRequest("POST", "/api/broker-configs", configData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Broker Configuration Saved",
        description: "Your broker settings have been saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/broker-configs"] });
      resetForm();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Save Failed",
        description: "Failed to save broker configuration. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Test broker connection mutation
  const testConnectionMutation = useMutation({
    mutationFn: async (configData: any) => {
      const response = await apiRequest("POST", "/api/broker-configs/test", configData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Connection Successful",
        description: `Successfully connected to ${selectedBroker.toUpperCase()}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to broker. Please check your credentials.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || configsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading broker integration...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const resetForm = () => {
    setFormData({
      apiKey: "",
      apiSecret: "",
      accessToken: "",
      clientId: "",
    });
  };

  const handleSave = () => {
    const configData = {
      broker: selectedBroker,
      ...formData,
    };

    const validation = validateBrokerConfig(configData);
    
    if (!validation.success) {
      const errorMessages = formatValidationErrors(validation.errors!);
      toast({
        title: "Validation Failed",
        description: errorMessages.join(", "),
        variant: "destructive",
      });
      return;
    }

    saveBrokerMutation.mutate(validation.data as any);
  };

  const handleTestConnection = () => {
    const configData = {
      broker: selectedBroker,
      ...formData,
    };

    const validation = validateBrokerConfig(configData);
    
    if (!validation.success) {
      const errorMessages = formatValidationErrors(validation.errors!);
      toast({
        title: "Validation Failed",
        description: errorMessages.join(", "),
        variant: "destructive",
      });
      return;
    }

    testConnectionMutation.mutate(validation.data as any);
  };

  const brokerOptions = [
    {
      id: "dhan",
      name: "Dhan",
      description: "Popular discount broker with API access",
      fields: ["Client ID", "API Key", "Access Token"]
    },
    {
      id: "groww",
      name: "Groww",
      description: "User-friendly trading platform",
      fields: ["Client ID", "API Key", "API Secret"]
    },
    {
      id: "zerodha",
      name: "Zerodha",
      description: "Leading discount broker in India",
      fields: ["Client ID", "API Key", "API Secret"]
    }
  ];

  const currentBrokerConfig = brokerConfigs.find(config => config.broker === selectedBroker);

  return (
    <div className="min-h-screen bg-background">
      <Header currentPage="/broker-integration" />

      {/* Main Content */}
      <main className="container mx-auto px-6 py-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Broker Integration</h1>
          <p className="text-muted-foreground">Connect your trading accounts to enable automated trade execution</p>
        </div>

        {/* Security Notice */}
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 mb-6">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Shield className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-amber-900">Security Notice</h3>
                <p className="text-sm text-amber-800 mt-1">
                  Your broker credentials are encrypted and stored securely. We never store your login passwords, 
                  only API keys and tokens required for trade execution.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Broker Selection & Configuration */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="modern-card shadow-modern hover-lift transition-smooth">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Key className="h-5 w-5" />
                  <span>Broker Configuration</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Broker Selection */}
                  <div>
                    <Label htmlFor="broker">Select Broker</Label>
                    <Select value={selectedBroker} onValueChange={setSelectedBroker}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {brokerOptions.map((broker) => (
                          <SelectItem key={broker.id} value={broker.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{broker.name}</span>
                              <span className="text-xs text-slate-500">{broker.description}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Broker-specific Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="clientId">Client ID *</Label>
                      <Input
                        id="clientId"
                        placeholder="Enter your client ID"
                        value={formData.clientId}
                        onChange={(e) => setFormData(prev => ({ ...prev, clientId: e.target.value }))}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="apiKey">API Key *</Label>
                      <Input
                        id="apiKey"
                        type="password"
                        placeholder="Enter your API key"
                        value={formData.apiKey}
                        onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
                      />
                    </div>

                    {selectedBroker === "dhan" && (
                      <div>
                        <Label htmlFor="accessToken">Access Token</Label>
                        <Input
                          id="accessToken"
                          type="password"
                          placeholder="Enter access token"
                          value={formData.accessToken}
                          onChange={(e) => setFormData(prev => ({ ...prev, accessToken: e.target.value }))}
                        />
                      </div>
                    )}

                    {(selectedBroker === "groww" || selectedBroker === "zerodha") && (
                      <div>
                        <Label htmlFor="apiSecret">API Secret</Label>
                        <Input
                          id="apiSecret"
                          type="password"
                          placeholder="Enter API secret"
                          value={formData.apiSecret}
                          onChange={(e) => setFormData(prev => ({ ...prev, apiSecret: e.target.value }))}
                        />
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <Button 
                      onClick={handleTestConnection}
                      disabled={testConnectionMutation.isPending}
                      variant="outline"
                      className="flex items-center space-x-2"
                    >
                      {testConnectionMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle className="h-4 w-4" />
                      )}
                      <span>Test Connection</span>
                    </Button>
                    
                    <Button 
                      onClick={handleSave}
                      disabled={saveBrokerMutation.isPending}
                      className="flex items-center space-x-2"
                    >
                      {saveBrokerMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Settings className="h-4 w-4" />
                      )}
                      <span>Save Configuration</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* API Setup Instructions */}
            <Card className="modern-card shadow-modern hover-lift transition-smooth">
              <CardHeader>
                <CardTitle>Setup Instructions for {brokerOptions.find(b => b.id === selectedBroker)?.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedBroker === "dhan" && (
                    <div className="prose prose-sm max-w-none">
                      <h4 className="font-medium">How to get Dhan API credentials:</h4>
                      <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600">
                        <li>Log in to your Dhan account</li>
                        <li>Go to Profile → API Management</li>
                        <li>Click "Generate API Key" and follow the verification process</li>
                        <li>Copy your Client ID and API Key</li>
                        <li>For access token, use the authentication flow in Dhan API documentation</li>
                      </ol>
                    </div>
                  )}
                  
                  {selectedBroker === "groww" && (
                    <div className="prose prose-sm max-w-none">
                      <h4 className="font-medium">How to get Groww API credentials:</h4>
                      <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600">
                        <li>Contact Groww customer support to enable API access</li>
                        <li>Once approved, log in to Groww Developer Console</li>
                        <li>Create a new app and get your API credentials</li>
                        <li>Copy Client ID, API Key, and API Secret</li>
                      </ol>
                    </div>
                  )}

                  {selectedBroker === "zerodha" && (
                    <div className="prose prose-sm max-w-none">
                      <h4 className="font-medium">How to get Zerodha (Kite) API credentials:</h4>
                      <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600">
                        <li>Visit Kite Connect developer console</li>
                        <li>Create a new app (₹2000/month subscription required)</li>
                        <li>Get your API Key and API Secret</li>
                        <li>Your Client ID is your Zerodha trading account ID</li>
                      </ol>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Connected Brokers Status */}
          <div>
            <Card className="modern-card shadow-modern hover-lift transition-smooth">
              <CardHeader>
                <CardTitle>Connected Brokers</CardTitle>
                <p className="text-sm text-slate-600">Your active broker connections</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {brokerConfigs.length > 0 ? (
                    brokerConfigs.map((config) => (
                      <div
                        key={config.id}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border"
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-sm capitalize">{config.broker}</span>
                            <Badge
                              variant={config.status === 'connected' ? 'default' : 'destructive'}
                              className={config.status === 'connected' ? 'bg-green-600' : 'bg-red-600'}
                            >
                              {config.status === 'connected' ? (
                                <CheckCircle className="h-3 w-3 mr-1" />
                              ) : (
                                <AlertCircle className="h-3 w-3 mr-1" />
                              )}
                              {config.status}
                            </Badge>
                          </div>
                          {config.lastConnected && (
                            <div className="text-xs text-slate-500 mt-1">
                              Last connected: {new Date(config.lastConnected).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-slate-500 py-4 text-sm">
                      No brokers connected yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Trading Status */}
            <Card className="border-slate-200 shadow-sm mt-6">
              <CardHeader>
                <CardTitle>Trading Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Auto Trading</span>
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      Enabled
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Paper Trading</span>
                    <Badge variant="outline" className="text-blue-600 border-blue-600">
                      Available
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Risk Management</span>
                    <Badge variant="outline" className="text-amber-600 border-amber-600">
                      Active
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}