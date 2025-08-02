import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/sidebar";
import ChartArea from "@/components/chart-area";
import TradingPanel from "@/components/trading-panel";
import TradesTable from "@/components/trades-table";
import SignalNotification from "@/components/signal-notification";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { TrendingUp, Settings, BarChart3, Percent, Menu, Code, Play, Square } from "lucide-react";
import { useState } from "react";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const typedUser = user as User | undefined;
  const [selectedIndex, setSelectedIndex] = useState("NIFTY50");
  const [selectedBroker, setSelectedBroker] = useState("dhan");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [signals, setSignals] = useState<any[]>([]);
  const [autoTradeStates, setAutoTradeStates] = useState<Record<string, boolean>>({});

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <a href="/" className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <h1 className="ml-2 text-xl font-bold text-slate-900">Trade2Options</h1>
            </a>
            <div className="hidden md:flex items-center space-x-6">
              <nav className="flex space-x-6">
                <a href="/" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Home</a>
                <a href="/dashboard" className="text-slate-900 font-medium border-b-2 border-green-500 pb-2">Trade Section</a>
                <a href="/strategies" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Strategies</a>
                <a href="/analytics" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Analytics</a>
                <a href="/trade-history" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Trade History</a>
              </nav>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-slate-100 rounded-lg px-3 py-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700">Live</span>
            </div>
            <div className="flex items-center space-x-3">
              {typedUser?.profileImageUrl ? (
                <img 
                  src={typedUser.profileImageUrl} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
                  <span className="text-slate-600 text-sm font-medium">
                    {typedUser?.firstName?.[0] || typedUser?.email?.[0] || 'U'}
                  </span>
                </div>
              )}
              <span className="text-sm font-medium text-slate-700">
                {typedUser?.firstName || typedUser?.email?.split('@')[0] || 'User'}
              </span>
              <button 
                onClick={handleLogout}
                className="text-slate-600 hover:text-slate-900 transition duration-200 p-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <Sidebar 
          selectedIndex={selectedIndex}
          onIndexSelect={setSelectedIndex}
          selectedBroker={selectedBroker}
          onBrokerSelect={setSelectedBroker}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <main className={`flex-1 p-6 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : ''}`}>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Total P&L</p>
                    <p className="text-2xl font-bold text-green-600">+₹25,480</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Active Strategies</p>
                    <p className="text-2xl font-bold text-slate-900">8</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Settings className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Today's Trades</p>
                    <p className="text-2xl font-bold text-slate-900">24</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Win Rate</p>
                    <p className="text-2xl font-bold text-slate-900">73.5%</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <Percent className="h-6 w-6 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chart and Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
            <div className="lg:col-span-3">
              <ChartArea selectedIndex={selectedIndex} />
            </div>
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">Quick Actions</h3>
                      <p className="text-sm text-slate-600 mt-1">Manage strategies and analytics</p>
                    </div>
                    <div className="space-y-2">
                      <a 
                        href="/strategies"
                        className="w-full inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <Code className="mr-2 h-4 w-4" />
                        Strategy Lab
                      </a>
                      <a 
                        href="/analytics"
                        className="w-full inline-flex items-center justify-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Analytics
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Auto Trade Section */}
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">Auto Trading</h3>
                        <p className="text-sm text-slate-600 mt-1">Control automatic strategy execution for {selectedIndex}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        {autoTradeStates[selectedIndex] ? (
                          <Square className="h-5 w-5 text-red-600" />
                        ) : (
                          <Play className="h-5 w-5 text-green-600" />
                        )}
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="auto-trade" className="text-sm font-medium">
                            {autoTradeStates[selectedIndex] ? "Stop Auto Trade" : "Start Auto Trade"}
                          </Label>
                          <Switch
                            id="auto-trade"
                            checked={autoTradeStates[selectedIndex] || false}
                            onCheckedChange={(active) => 
                              setAutoTradeStates(prev => ({ ...prev, [selectedIndex]: active }))
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-700">
                        {autoTradeStates[selectedIndex]
                          ? "Auto trading is ON. Strategies will automatically execute trades based on signals."
                          : "Auto trading is OFF. Strategies will show signals but won't execute trades automatically."
                        }
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Manual Trading and Active Trades */}
          <TradingPanel 
            selectedIndex={selectedIndex}
            selectedBroker={selectedBroker}
            autoTradeActive={autoTradeStates[selectedIndex] || false}
            onAutoTradeToggle={(active) => 
              setAutoTradeStates(prev => ({ ...prev, [selectedIndex]: active }))
            }
          />

          {/* Trades Table */}
          <TradesTable />
        </main>
      </div>


      {/* Signal Notifications */}
      <SignalNotification 
        signals={signals}
        onSignalDismiss={(id) => setSignals(prev => prev.filter(s => s.id !== id))}
        selectedBroker={selectedBroker}
        autoTradeActive={autoTradeStates[selectedIndex] || false}
      />
    </div>
  );
}
