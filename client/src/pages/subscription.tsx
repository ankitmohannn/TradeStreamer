import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/header";
import { Check, Crown, Star, Zap, Shield, Calendar, Users, TrendingUp, AlertCircle, BookOpen, RefreshCw, Lock, Eye, Database, UserCheck } from "lucide-react";

export default function Subscription() {
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header currentPage="subscription" />
        <div className="flex items-center justify-center h-[80vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header currentPage="subscription" />
        <div className="flex items-center justify-center h-[80vh]">
          <Card className="modern-card max-w-md">
            <CardContent className="p-8 text-center">
              <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
              <p className="text-muted-foreground mb-6">Please sign in to view subscription plans</p>
              <Button asChild className="w-full">
                <a href="/api/login">Sign In</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const plans = [
    {
      id: "monthly",
      name: "Monthly Plan",
      price: 4999,
      originalPrice: 4999,
      savings: 0,
      duration: "1 month",
      icon: Calendar,
      color: "bg-blue-500",
      badge: null,
      features: [
        "Real-time market data",
        "Pine Script editor",
        "Strategy backtesting",
        "Portfolio tracking",
        "Basic analytics",
        "Email support"
      ]
    },
    {
      id: "six-month",
      name: "6-Month Plan",
      price: Math.round(6 * 4999 * 0.9), // 10% discount
      originalPrice: 6 * 4999,
      savings: Math.round(6 * 4999 * 0.1),
      duration: "6 months",
      icon: TrendingUp,
      color: "bg-green-500",
      badge: "Save 10%",
      features: [
        "Everything in Monthly",
        "Advanced charting tools",
        "Risk management alerts",
        "Custom indicators",
        "Priority support",
        "Weekly market insights"
      ]
    },
    {
      id: "yearly",
      name: "Annual Plan",
      price: Math.round(12 * 4999 * 0.85), // 15% discount
      originalPrice: 12 * 4999,
      savings: Math.round(12 * 4999 * 0.15),
      duration: "12 months",
      icon: Crown,
      color: "bg-purple-500",
      badge: "Best Value",
      features: [
        "Everything in 6-Month",
        "AI-powered insights",
        "Multi-broker integration",
        "Advanced backtesting",
        "White-label solutions",
        "24/7 priority support",
        "Exclusive webinars",
        "API access"
      ]
    }
  ];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header currentPage="subscription" />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Star className="h-4 w-4" />
            <span>Choose Your Trading Plan</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Supercharge Your Trading Journey
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Unlock powerful trading tools, advanced analytics, and real-time market insights 
            to maximize your trading potential.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-12">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isPopular = plan.id === "yearly";
            const isSelected = selectedPlan === plan.id;
            
            return (
              <Card 
                key={plan.id}
                className={`modern-card relative cursor-pointer transition-all duration-300 hover:scale-105 ${
                  isPopular ? 'ring-2 ring-primary shadow-xl' : ''
                } ${
                  isSelected ? 'ring-2 ring-blue-500 shadow-lg' : ''
                }`}
                onClick={() => setSelectedPlan(plan.id)}
                data-testid={`card-plan-${plan.id}`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className={`${plan.color} text-white px-3 py-1`}>
                      {plan.badge}
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className={`inline-flex items-center justify-center w-12 h-12 ${plan.color} text-white rounded-lg mb-4 mx-auto`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <div className="flex items-center justify-center space-x-2">
                      <span className="text-3xl font-bold text-foreground">
                        {formatPrice(plan.price)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        / {plan.duration}
                      </span>
                    </div>
                    {plan.savings > 0 && (
                      <div className="mt-2">
                        <span className="text-sm text-muted-foreground line-through">
                          {formatPrice(plan.originalPrice)}
                        </span>
                        <span className="text-sm text-green-600 font-medium ml-2">
                          Save {formatPrice(plan.savings)}
                        </span>
                      </div>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <Button 
                    className={`w-full mb-6 ${
                      isSelected ? 'bg-primary' : isPopular ? 'bg-primary' : 'bg-secondary'
                    }`}
                    variant={isSelected || isPopular ? "default" : "outline"}
                    data-testid={`button-select-${plan.id}`}
                  >
                    {isSelected ? "Selected" : "Choose Plan"}
                  </Button>
                  
                  <div className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="text-sm text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Features Comparison */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="modern-card">
            <CardHeader>
              <CardTitle className="text-center text-2xl font-bold">
                Compare Plans
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Features</th>
                      <th className="text-center py-3 px-4 font-medium">Monthly</th>
                      <th className="text-center py-3 px-4 font-medium">6-Month</th>
                      <th className="text-center py-3 px-4 font-medium">Annual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { feature: "Real-time data", monthly: true, sixMonth: true, yearly: true },
                      { feature: "Strategy backtesting", monthly: true, sixMonth: true, yearly: true },
                      { feature: "Advanced analytics", monthly: false, sixMonth: true, yearly: true },
                      { feature: "Multi-broker support", monthly: false, sixMonth: false, yearly: true },
                      { feature: "AI insights", monthly: false, sixMonth: false, yearly: true },
                      { feature: "API access", monthly: false, sixMonth: false, yearly: true },
                      { feature: "Priority support", monthly: false, sixMonth: true, yearly: true },
                    ].map((row, index) => (
                      <tr key={index} className="border-b">
                        <td className="py-3 px-4 text-sm">{row.feature}</td>
                        <td className="text-center py-3 px-4">
                          {row.monthly ? (
                            <Check className="h-4 w-4 text-green-500 mx-auto" />
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="text-center py-3 px-4">
                          {row.sixMonth ? (
                            <Check className="h-4 w-4 text-green-500 mx-auto" />
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="text-center py-3 px-4">
                          {row.yearly ? (
                            <Check className="h-4 w-4 text-green-500 mx-auto" />
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <Card className="modern-card">
            <CardHeader>
              <CardTitle className="text-center text-2xl font-bold mb-4">
                Frequently Asked Questions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-semibold mb-2">Can I change my plan anytime?</h4>
                <p className="text-muted-foreground text-sm">
                  Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected 
                  in your next billing cycle.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">What payment methods do you accept?</h4>
                <p className="text-muted-foreground text-sm">
                  We accept all major credit cards, debit cards, and UPI payments for Indian customers.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Is there a free trial?</h4>
                <p className="text-muted-foreground text-sm">
                  Yes, we offer a 7-day free trial for all new users to explore our platform 
                  with limited features.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Can I cancel my subscription?</h4>
                <p className="text-muted-foreground text-sm">
                  Yes, you can cancel your subscription at any time. You'll continue to have access 
                  until the end of your current billing period.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Important Information Section */}
        <div className="max-w-4xl mx-auto mb-8">
          <Card className="modern-card bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200/50 dark:border-blue-800/50">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="inline-flex items-center space-x-2 text-blue-600 dark:text-blue-400 mb-2">
                  <AlertCircle className="h-5 w-5" />
                  <span className="font-semibold">Important Information</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Please read these important points about our service
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Educational Purpose */}
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-2 flex-shrink-0">
                    <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">Educational Platform</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      All strategies and tools are designed for educational and research purposes. 
                      Results shown are simulated unless specifically marked as LIVE trading data.
                    </p>
                  </div>
                </div>

                {/* Platform Access */}
                <div className="flex items-start space-x-3">
                  <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-2 flex-shrink-0">
                    <Shield className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">Platform Access</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Your subscription provides access to platform features, tools, and educational content. 
                      Trading decisions and market performance are your responsibility.
                    </p>
                  </div>
                </div>

                {/* Service Guarantee */}
                <div className="flex items-start space-x-3">
                  <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-2 flex-shrink-0">
                    <Zap className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">Service Guarantee</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      We're committed to platform reliability. Refunds are available only for complete 
                      service inaccessibility or unresolved technical issues lasting 7+ days.
                    </p>
                  </div>
                </div>

                {/* No Market Guarantee */}
                <div className="flex items-start space-x-3">
                  <div className="bg-amber-100 dark:bg-amber-900/30 rounded-lg p-2 flex-shrink-0">
                    <RefreshCw className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">Market Risk Disclaimer</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Market performance and trading outcomes are inherent risks of investing. 
                      Past results don't guarantee future performance or subscription refunds.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-blue-200/50 dark:border-blue-800/50">
                <p className="text-center text-xs text-muted-foreground">
                  By subscribing, you acknowledge understanding these terms. 
                  <span className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer ml-1">
                    View full terms & conditions
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Privacy Policy Section */}
        <div className="max-w-4xl mx-auto mb-8">
          <Card className="modern-card bg-gradient-to-r from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-200/50 dark:border-emerald-800/50">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="inline-flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 mb-2">
                  <Lock className="h-5 w-5" />
                  <span className="font-semibold">Privacy & Security</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your data security and privacy are our highest priorities
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Data Collection */}
                <div className="flex items-start space-x-3">
                  <div className="bg-emerald-100 dark:bg-emerald-900/30 rounded-lg p-2 flex-shrink-0">
                    <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">Data Collection</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      We collect only essential information: email address for account management, 
                      usage analytics for service improvement, and optional user preferences. 
                      All data collection is transparent and purpose-limited.
                    </p>
                  </div>
                </div>

                {/* Security Measures */}
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-2 flex-shrink-0">
                    <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">Security Standards</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      We never store broker credentials or sensitive financial data. 
                      API keys remain under your complete control and are encrypted using 
                      industry-standard AES-256 encryption at rest and in transit.
                    </p>
                  </div>
                </div>

                {/* Third-Party Policy */}
                <div className="flex items-start space-x-3">
                  <div className="bg-red-100 dark:bg-red-900/30 rounded-lg p-2 flex-shrink-0">
                    <Eye className="h-4 w-4 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">No Data Sale Policy</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Your personal and trading data is never sold, shared, or monetized 
                      with third parties. We operate under strict data minimization 
                      principles and maintain complete transparency about data usage.
                    </p>
                  </div>
                </div>

                {/* User Rights */}
                <div className="flex items-start space-x-3">
                  <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-2 flex-shrink-0">
                    <UserCheck className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">Your Data Rights</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      You maintain full control: request complete data export, 
                      permanent account deletion, or modification of collected information. 
                      Cookies are used exclusively for session management and anonymous analytics.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-emerald-200/50 dark:border-emerald-800/50">
                <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-4">
                  <h4 className="font-medium text-sm text-emerald-800 dark:text-emerald-300 mb-2">
                    GDPR & CCPA Compliance
                  </h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
                    We comply with international privacy regulations including GDPR and CCPA. 
                    Data processing occurs only with explicit consent for legitimate business purposes. 
                    Contact our privacy team for data requests, concerns, or to exercise your rights.
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-center text-xs text-muted-foreground">
                  Privacy policy effective date: January 2025. 
                  <span className="text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer ml-1">
                    View detailed privacy policy
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom CTA */}
        {selectedPlan && (
          <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 shadow-lg">
            <div className="container mx-auto flex items-center justify-between">
              <div>
                <h3 className="font-semibold">
                  {plans.find(p => p.id === selectedPlan)?.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {formatPrice(plans.find(p => p.id === selectedPlan)?.price || 0)} / 
                  {plans.find(p => p.id === selectedPlan)?.duration}
                </p>
              </div>
              <Button size="lg" className="px-8" data-testid="button-proceed-payment">
                <Zap className="h-4 w-4 mr-2" />
                Proceed to Payment
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}