import { ChartLine, Shield, Zap, Globe, ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Landing() {
  const features = [
    {
      icon: ChartLine,
      title: "Advanced Trading Tools",
      description: "Access 40+ trading instruments including Forex, Indian stocks, cryptocurrencies, and commodities with real-time charts and market data.",
    },
    {
      icon: Zap,
      title: "TradingView Integration",
      description: "Seamlessly connect your TradingView alerts to automate trade execution with webhook integration and smart order management.",
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Bank-grade security with encrypted data storage, secure authentication, and reliable trade execution infrastructure.",
    },
    {
      icon: Globe,
      title: "Global Markets",
      description: "Trade across multiple asset classes including Indian stocks (NSE/BSE), US markets, cryptocurrencies, and precious metals.",
    },
  ];

  const tradingSymbols = [
    { symbol: "EUR/USD", change: "+0.12%", positive: true },
    { symbol: "RELIANCE", change: "+1.67%", positive: true },
    { symbol: "BTCUSD", change: "-0.85%", positive: false },
    { symbol: "GOLD", change: "+0.58%", positive: true },
    { symbol: "TCS", change: "+0.32%", positive: true },
    { symbol: "AAPL", change: "+1.24%", positive: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <ChartLine className="text-primary-blue text-2xl mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">Trade2Optionss</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Live Markets
              </Badge>
              <Button
                onClick={() => window.location.href = '/api/login'}
                className="bg-primary-blue text-white hover:bg-blue-700 font-medium px-6"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Professional Auto Trading Platform
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Trade smarter with our advanced platform supporting 40+ instruments across 
                Indian markets, cryptocurrencies, forex, and commodities. Automate your 
                trading with TradingView integration.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button
                  onClick={() => window.location.href = '/api/login'}
                  size="lg"
                  className="bg-primary-blue text-white hover:bg-blue-700 font-medium px-8 py-3"
                >
                  Start Trading Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="border-primary-blue text-primary-blue hover:bg-blue-50 font-medium px-8 py-3"
                >
                  <Play className="mr-2 h-5 w-5" />
                  Watch Demo
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary-blue">40+</div>
                  <div className="text-sm text-gray-600">Trading Instruments</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary-blue">24/7</div>
                  <div className="text-sm text-gray-600">Market Coverage</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary-blue">99.9%</div>
                  <div className="text-sm text-gray-600">Uptime</div>
                </div>
              </div>
            </div>

            <div className="lg:pl-8">
              <Card className="bg-white shadow-lg border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Live Market Data</h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-gray-500">Real-time</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {tradingSymbols.map((item) => (
                      <div key={item.symbol} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm font-medium text-gray-900">{item.symbol}</span>
                        <span className={`text-sm font-medium ${
                          item.positive ? "text-trading-green" : "text-trading-red"
                        }`}>
                          {item.change}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Ready to start?</strong> Sign in to access your personalized trading dashboard with advanced charts and automation tools.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Everything You Need to Trade Successfully
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our platform combines powerful trading tools with intuitive design to help you make informed trading decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-white shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="p-3 bg-blue-100 rounded-full mb-4">
                      <feature.icon className="h-6 w-6 text-primary-blue" />
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h4>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-blue">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-white mb-4">
            Ready to Start Your Trading Journey?
          </h3>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of traders who trust Trade2Optionss for their automated trading needs.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => window.location.href = '/api/login'}
              size="lg"
              variant="secondary"
              className="bg-white text-primary-blue hover:bg-gray-100 font-medium px-8 py-3"
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          <p className="text-sm text-blue-200 mt-4">
            Secure authentication • Real-time data • Professional tools
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <ChartLine className="text-primary-blue text-2xl mr-3" />
              <span className="text-white font-semibold">Trade2Optionss</span>
            </div>
            <div className="text-gray-400 text-sm">
              © 2025 Trade2Optionss. Professional trading platform.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}