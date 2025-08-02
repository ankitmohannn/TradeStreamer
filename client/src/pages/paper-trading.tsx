import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/header";
import { 
  Zap, 
  TrendingUp, 
  Target, 
  DollarSign, 
  BarChart3,
  Clock
} from "lucide-react";

export default function PaperTrading() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header currentPage="/paper-trading" />
      
      <div className="max-w-6xl mx-auto p-6">
        {/* Coming Soon Hero */}
        <Card className="border-green-200 bg-green-50 shadow-sm mb-8">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-4">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold text-green-900 mb-2">
              Paper Trading
            </CardTitle>
            <p className="text-green-800 text-lg">
              Practice trading without real money - Coming Soon!
            </p>
          </CardHeader>
          <CardContent className="text-center">
            <div className="bg-white rounded-lg p-6 mb-6">
              <div className="flex items-center justify-center mb-4">
                <Clock className="h-12 w-12 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Currently in Development
              </h3>
              <p className="text-slate-600 max-w-2xl mx-auto">
                We're building an advanced paper trading simulator that will let you test your strategies 
                with virtual money using real market data. This feature will be available soon.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Features Preview */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Virtual Portfolio</h3>
              <p className="text-sm text-slate-600">
                Start with virtual cash and practice trading strategies without financial risk
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Real Market Data</h3>
              <p className="text-sm text-slate-600">
                Practice with live market data for realistic trading experience
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="mx-auto w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Strategy Testing</h3>
              <p className="text-sm text-slate-600">
                Test your Pine Script strategies before deploying them with real money
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <BarChart3 className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Performance Analytics</h3>
              <p className="text-sm text-slate-600">
                Track your virtual trading performance with detailed analytics
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Risk-Free Learning</h3>
              <p className="text-sm text-slate-600">
                Learn trading concepts and refine your skills without losing real money
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6 text-center">
              <div className="mx-auto w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                <Clock className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Historical Backtesting</h3>
              <p className="text-sm text-slate-600">
                Test strategies against historical data to validate performance
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-8 text-center">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              Want to be notified when Paper Trading launches?
            </h3>
            <p className="text-slate-600 mb-6 max-w-xl mx-auto">
              We're working hard to bring you the best paper trading experience. 
              In the meantime, you can continue using our live trading features with real brokers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => window.location.href = "/dashboard"}
              >
                Try Live Trading
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => window.location.href = "/strategies"}
              >
                Explore Strategies
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}