import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, BarChart3, Code, History, Settings, Zap, Shield, Target } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const typedUser = user as User | undefined;

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <a href="/" className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <h1 className="ml-2 text-xl font-bold text-slate-900">Trade2Options</h1>
            </a>
            <div className="hidden md:flex items-center space-x-6">
              <nav className="flex space-x-6">
                <a href="/" className="text-slate-900 font-medium border-b-2 border-green-500 pb-2">Home</a>
                <a href="/dashboard" className="text-slate-600 hover:text-slate-900 pb-2 transition duration-200">Trade Section</a>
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

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Welcome back, {typedUser?.firstName || typedUser?.email?.split('@')[0] || 'Trader'}!
          </h1>
          <p className="text-slate-600">
            Your algorithmic trading dashboard is ready. Choose where you'd like to start.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Portfolio Value</p>
                  <p className="text-2xl font-bold text-slate-900">₹2,45,680</p>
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
                  <p className="text-sm font-medium text-slate-600">Today's P&L</p>
                  <p className="text-2xl font-bold text-green-600">+₹3,450</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Target className="h-6 w-6 text-green-600" />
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
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/dashboard" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Trade Section</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Live trading dashboard with charts, positions, and trade execution
                </p>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                  Start Trading
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/strategies" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Strategy Lab</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Create and manage Pine Script strategies for automated trading
                </p>
                <Button variant="outline" className="w-full">
                  Manage Strategies
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/analytics" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Analytics</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Performance analytics, reports, and trading insights
                </p>
                <Button variant="outline" className="w-full">
                  View Analytics
                </Button>
              </CardContent>
            </a>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <a href="/trade-history" className="block">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <History className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Trade History</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Complete history of all executed trades with detailed records
                </p>
                <Button variant="outline" className="w-full">
                  View History
                </Button>
              </CardContent>
            </a>
          </Card>
        </div>

        {/* Features Overview */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Platform Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <Zap className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Automated Execution</h3>
                </div>
                <p className="text-slate-600">
                  Connect Pine Script strategies with real brokers for automated trade execution with webhooks.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <Shield className="h-5 w-5 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Secure Trading</h3>
                </div>
                <p className="text-slate-600">
                  Bank-grade security with encrypted API connections to trusted brokers like Dhan.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Real-time Analytics</h3>
                </div>
                <p className="text-slate-600">
                  Advanced charts, technical indicators, and comprehensive performance tracking.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}