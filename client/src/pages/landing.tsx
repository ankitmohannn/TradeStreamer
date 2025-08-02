import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Shield, Zap, BarChart3 } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center shadow-modern">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <h1 className="ml-3 text-3xl font-bold text-gradient">Trade2Options</h1>
          </div>
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Algorithmic Trading Dashboard
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Connect your Pine Script strategies with real-time trading. 
            Automate your trades with professional-grade tools and analytics.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="modern-card hover-lift transition-smooth shadow-modern">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 gradient-info rounded-full flex items-center justify-center mx-auto mb-4 shadow-modern">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Pine Script Integration</h3>
              <p className="text-muted-foreground">Connect your TradingView strategies with webhook automation for seamless trade execution.</p>
            </CardContent>
          </Card>

          <Card className="modern-card hover-lift transition-smooth shadow-modern">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 gradient-success rounded-full flex items-center justify-center mx-auto mb-4 shadow-modern">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Real-time Analytics</h3>
              <p className="text-muted-foreground">Advanced charting with technical indicators, live P&L tracking, and performance analytics.</p>
            </CardContent>
          </Card>

          <Card className="modern-card hover-lift transition-smooth shadow-modern">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-modern">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Secure Trading</h3>
              <p className="text-muted-foreground">Bank-grade security with encrypted connections to leading brokers like Dhan and Groww.</p>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Card className="max-w-md mx-auto modern-card shadow-modern hover-lift transition-smooth">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-foreground mb-4">Get Started Today</h3>
              <p className="text-muted-foreground mb-6">
                Join thousands of traders using algorithmic strategies to maximize their returns.
              </p>
              <Button 
                onClick={handleLogin}
                className="w-full gradient-primary text-white py-3 text-lg font-semibold hover-lift transition-smooth shadow-modern"
              >
                Sign In to Continue
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
