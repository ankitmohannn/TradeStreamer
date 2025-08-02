import React, { memo, useCallback } from 'react';
import { useWalletBalance } from "@/hooks/useRealTimeData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Wallet, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle, 
  Link, 
  IndianRupee,
  TrendingUp,
  TrendingDown 
} from "lucide-react";

interface WalletBalance {
  success: boolean;
  connected: boolean;
  broker: string;
  balance: {
    availableMargin: number;
    usedMargin: number;
    totalBalance: number;
    currency: string;
  };
  lastUpdated: string;
}

interface WalletBalanceProps {
  broker?: string;
  onConnectBroker?: () => void;
}

const WalletBalance = memo(function WalletBalance({ broker = 'dhan', onConnectBroker }: WalletBalanceProps) {
  // Fetch wallet balance with real-time updates
  const { data: walletData, isLoading, isError, refresh } = useWalletBalance(broker);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  }, []);

  const formatCompactCurrency = useCallback((amount: number) => {
    if (amount >= 10000000) { // 1 crore
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    } else if (amount >= 100000) { // 1 lakh
      return `₹${(amount / 100000).toFixed(1)}L`;
    } else if (amount >= 1000) { // 1 thousand
      return `₹${(amount / 1000).toFixed(1)}K`;
    }
    return `₹${amount.toFixed(0)}`;
  }, []);

  const getUsagePercentage = useCallback(() => {
    if (!walletData?.balance) return 0;
    const { usedMargin, totalBalance } = walletData.balance;
    return (usedMargin / totalBalance) * 100;
  }, [walletData]);

  const getUsageColor = useCallback(() => {
    const usage = getUsagePercentage();
    if (usage >= 80) return 'text-red-600';
    if (usage >= 60) return 'text-amber-600';
    return 'text-green-600';
  }, [getUsagePercentage]);

  if (isLoading) {
    return (
      <Card className="modern-card shadow-modern hover-lift transition-smooth">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2">
            <Wallet className="h-5 w-5" />
            <span>Wallet Balance</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-24">
            <div className="flex items-center space-x-2">
              <RefreshCw className="h-4 w-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Loading balance...</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError || !walletData?.connected) {
    return (
      <Card className="border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 shadow-modern">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2">
            <Wallet className="h-5 w-5 text-amber-600" />
            <span>Wallet Balance</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-amber-900 dark:text-amber-100">Broker Not Connected</p>
              <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
                Connect your {broker.toUpperCase()} account to view wallet balance
              </p>
            </div>
            <Button 
              onClick={onConnectBroker}
              className="flex items-center space-x-2 gradient-warning hover-lift transition-smooth shadow-modern"
            >
              <Link className="h-4 w-4" />
              <span>Connect {broker.toUpperCase()}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Wallet className="h-5 w-5" />
            <span>Wallet Balance</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-green-600 border-green-600">
              <CheckCircle className="h-3 w-3 mr-1" />
              {walletData.broker.toUpperCase()}
            </Badge>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={refresh}
              className="h-8 w-8 p-0 hover-lift transition-smooth"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Main Balance Display */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-1">Total Balance</p>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency(walletData.balance.totalBalance)}
          </p>
        </div>

        <Separator />

        {/* Balance Breakdown */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center space-x-1">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <p className="text-sm font-medium text-muted-foreground">Available</p>
            </div>
            <p className="text-lg font-bold text-green-600">
              {formatCompactCurrency(walletData.balance.availableMargin)}
            </p>
          </div>
          
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center space-x-1">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <p className="text-sm font-medium text-muted-foreground">Used</p>
            </div>
            <p className="text-lg font-bold text-red-600">
              {formatCompactCurrency(walletData.balance.usedMargin)}
            </p>
          </div>
        </div>

        {/* Usage Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Margin Usage</span>
            <span className={`text-sm font-medium ${getUsageColor()}`}>
              {getUsagePercentage().toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                getUsagePercentage() >= 80 ? 'bg-red-500' :
                getUsagePercentage() >= 60 ? 'bg-amber-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(getUsagePercentage(), 100)}%` }}
            />
          </div>
        </div>

        {/* Last Updated */}
        <div className="text-center pt-2">
          <p className="text-xs text-muted-foreground">
            Last updated: {new Date(walletData.lastUpdated).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </CardContent>
    </Card>
  );
});

export default WalletBalance;