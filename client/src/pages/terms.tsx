import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/header";
import { FileText, Shield, AlertTriangle, Ban, RefreshCw, Scale } from "lucide-react";

export default function Terms() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header currentPage="terms" />
        <div className="flex items-center justify-center h-[80vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header currentPage="terms" />
        <div className="flex items-center justify-center h-[80vh]">
          <Card className="modern-card max-w-md">
            <CardContent className="p-8 text-center">
              <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
              <p className="text-muted-foreground mb-6">Please sign in to view terms and conditions</p>
              <Button asChild className="w-full">
                <a href="/api/login">Sign In</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header currentPage="terms" />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Scale className="h-4 w-4" />
            <span>Terms & Conditions</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Service Agreement
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Understanding your rights and responsibilities while using Trade2Options
          </p>
        </div>

        {/* Terms Content */}
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Platform Nature */}
          <Card className="modern-card bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200/50 dark:border-blue-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-3 flex-shrink-0">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Platform Acceptance & Nature</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    By using Trade2Options, you acknowledge and accept the non-advisory nature of our platform. 
                    We provide educational tools, market data, and strategy development capabilities - not financial advice.
                  </p>
                  <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                      <strong>Important:</strong> Your use of the platform constitutes full acceptance of these terms. 
                      All strategies, signals, and analytics are for educational purposes only.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* No Return Guarantee */}
          <Card className="modern-card bg-gradient-to-r from-amber-50/50 to-orange-50/50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200/50 dark:border-amber-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-amber-100 dark:bg-amber-900/30 rounded-lg p-3 flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">No Performance Guarantees</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Trade2Options provides no guarantee of trading returns, profit margins, or investment success. 
                    Past performance does not indicate future results, and all trading involves substantial risk of loss.
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start space-x-2">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
                      <span>All displayed results are simulated unless explicitly marked as live trading data</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
                      <span>Market conditions, slippage, and execution delays affect real-world performance</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
                      <span>Individual trading decisions remain your sole responsibility</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Software Subscription */}
          <Card className="modern-card bg-gradient-to-r from-green-50/50 to-emerald-50/50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200/50 dark:border-green-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-3 flex-shrink-0">
                  <Shield className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Software Subscription Service</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Trade2Options operates as a software subscription service providing educational trading tools. 
                    We are not a licensed broker-dealer, investment advisor, or financial services provider.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-3">
                      <h4 className="font-medium text-green-800 dark:text-green-300 mb-2">What We Provide:</h4>
                      <ul className="space-y-1 text-green-700 dark:text-green-400">
                        <li>• Educational trading strategies</li>
                        <li>• Market analysis tools</li>
                        <li>• Portfolio tracking capabilities</li>
                        <li>• Technical indicators and charts</li>
                      </ul>
                    </div>
                    <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-3">
                      <h4 className="font-medium text-green-800 dark:text-green-300 mb-2">What We Don't Provide:</h4>
                      <ul className="space-y-1 text-green-700 dark:text-green-400">
                        <li>• Financial advice or recommendations</li>
                        <li>• Trade execution services</li>
                        <li>• Investment management</li>
                        <li>• Brokerage account access</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Liability Limitation */}
          <Card className="modern-card bg-gradient-to-r from-purple-50/50 to-pink-50/50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200/50 dark:border-purple-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-3 flex-shrink-0">
                  <RefreshCw className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Liability Limitations</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Users cannot hold Trade2Options liable for trading losses, missed opportunities, 
                    or any financial damages resulting from platform usage, strategy implementation, or market decisions.
                  </p>
                  <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-4">
                    <p className="text-sm text-purple-800 dark:text-purple-300">
                      <strong>Risk Acknowledgment:</strong> Trading and investing in financial markets involves substantial 
                      risk of loss. You are solely responsible for all trading decisions and their consequences.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Violations & Enforcement */}
          <Card className="modern-card bg-gradient-to-r from-red-50/50 to-rose-50/50 dark:from-red-950/20 dark:to-rose-950/20 border-red-200/50 dark:border-red-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-red-100 dark:bg-red-900/30 rounded-lg p-3 flex-shrink-0">
                  <Ban className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Violations & Service Revocation</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Violations of these terms, including but not limited to API exploitation, system abuse, 
                    or unauthorized access attempts, may result in immediate permanent account suspension.
                  </p>
                  <div className="space-y-3">
                    <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-red-800 dark:text-red-300 mb-2">Prohibited Activities:</h4>
                      <ul className="text-sm text-red-700 dark:text-red-400 space-y-1">
                        <li>• Exploiting platform APIs for unauthorized purposes</li>
                        <li>• Attempting to reverse engineer proprietary algorithms</li>
                        <li>• Sharing account credentials or subscription access</li>
                        <li>• Using automated systems to overload our infrastructure</li>
                      </ul>
                    </div>
                    <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-4">
                      <p className="text-sm text-red-800 dark:text-red-300">
                        <strong>Enforcement Policy:</strong> Any breach of these terms can result in immediate 
                        service revocation without refund, regardless of subscription period remaining.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Legal Footer */}
          <Card className="modern-card bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-900 dark:to-gray-900 border-slate-200 dark:border-slate-800">
            <CardContent className="p-6 text-center">
              <h3 className="text-lg font-semibold text-foreground mb-3">Agreement Acceptance</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                These terms and conditions are effective as of January 2025 and govern your use of Trade2Options services. 
                By continuing to use our platform, you agree to be bound by these terms.
              </p>
              <p className="text-xs text-muted-foreground">
                Last updated: January 14, 2025 • Questions? Contact our legal team for clarification.
              </p>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}