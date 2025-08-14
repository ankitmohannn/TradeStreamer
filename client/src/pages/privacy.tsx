import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/header";
import { Lock, Eye, Database, UserCheck, Shield, Globe, Cookie, Mail } from "lucide-react";

export default function Privacy() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header currentPage="privacy" />
        <div className="flex items-center justify-center h-[80vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Header currentPage="privacy" />
        <div className="flex items-center justify-center h-[80vh]">
          <Card className="modern-card max-w-md">
            <CardContent className="p-8 text-center">
              <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
              <p className="text-muted-foreground mb-6">Please sign in to view privacy policy</p>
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
      <Header currentPage="privacy" />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Lock className="h-4 w-4" />
            <span>Privacy Policy</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Your Privacy Matters
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comprehensive details about how we collect, use, and protect your personal information
          </p>
        </div>

        {/* Privacy Content */}
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Data Collection */}
          <Card className="modern-card bg-gradient-to-r from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-200/50 dark:border-emerald-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-emerald-100 dark:bg-emerald-900/30 rounded-lg p-3 flex-shrink-0">
                  <Database className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Information We Collect</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We collect only essential information necessary to provide our educational trading platform services. 
                    Our data collection practices follow strict minimization principles.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-emerald-800 dark:text-emerald-300 mb-3">Personal Information:</h4>
                      <ul className="space-y-2 text-sm text-emerald-700 dark:text-emerald-400">
                        <li className="flex items-start space-x-2">
                          <Mail className="h-3 w-3 mt-1 flex-shrink-0" />
                          <span>Email address for account management and communication</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <UserCheck className="h-3 w-3 mt-1 flex-shrink-0" />
                          <span>Optional profile preferences and display settings</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <Database className="h-3 w-3 mt-1 flex-shrink-0" />
                          <span>User-created strategies and trading configurations</span>
                        </li>
                      </ul>
                    </div>
                    <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-emerald-800 dark:text-emerald-300 mb-3">Usage Analytics:</h4>
                      <ul className="space-y-2 text-sm text-emerald-700 dark:text-emerald-400">
                        <li className="flex items-start space-x-2">
                          <Eye className="h-3 w-3 mt-1 flex-shrink-0" />
                          <span>Platform usage patterns for service improvement</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <Globe className="h-3 w-3 mt-1 flex-shrink-0" />
                          <span>Anonymous performance metrics and feature adoption</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <Shield className="h-3 w-3 mt-1 flex-shrink-0" />
                          <span>Security logs for fraud prevention and system protection</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security Standards */}
          <Card className="modern-card bg-gradient-to-r from-blue-50/50 to-cyan-50/50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200/50 dark:border-blue-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-3 flex-shrink-0">
                  <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Data Protection & Security</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We implement industry-leading security measures to protect your personal information and 
                    ensure the integrity of your trading data and strategies.
                  </p>
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">Encryption Standards:</h4>
                      <p className="text-sm text-blue-700 dark:text-blue-400 mb-2">
                        All data is protected using AES-256 encryption at rest and TLS 1.3 encryption in transit. 
                        Your API keys remain under your complete control and are encrypted using separate key management systems.
                      </p>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">What We Never Store:</h4>
                      <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                        <li>• Broker login credentials or passwords</li>
                        <li>• Credit card numbers or financial account details</li>
                        <li>• Personal identification numbers or social security information</li>
                        <li>• Private keys or sensitive authentication tokens</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Third-Party Policy */}
          <Card className="modern-card bg-gradient-to-r from-red-50/50 to-pink-50/50 dark:from-red-950/20 dark:to-pink-950/20 border-red-200/50 dark:border-red-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-red-100 dark:bg-red-900/30 rounded-lg p-3 flex-shrink-0">
                  <Eye className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Third-Party Data Protection</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We maintain a strict no-data-sale policy and operate under comprehensive data minimization principles 
                    to ensure your information remains private and secure.
                  </p>
                  <div className="space-y-4">
                    <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-red-800 dark:text-red-300 mb-2">Absolute Guarantees:</h4>
                      <ul className="text-sm text-red-700 dark:text-red-400 space-y-2">
                        <li className="flex items-start space-x-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                          <span>Your personal and trading data is never sold to third parties</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                          <span>No sharing of user information for marketing or monetization purposes</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                          <span>Complete transparency about any data processing activities</span>
                        </li>
                      </ul>
                    </div>
                    <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-red-800 dark:text-red-300 mb-2">Limited Exceptions:</h4>
                      <p className="text-sm text-red-700 dark:text-red-400">
                        Data may only be shared when legally required by court order, regulatory compliance, 
                        or to prevent fraud and protect system security. Users are notified when legally permissible.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User Rights */}
          <Card className="modern-card bg-gradient-to-r from-purple-50/50 to-indigo-50/50 dark:from-purple-950/20 dark:to-indigo-950/20 border-purple-200/50 dark:border-purple-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-3 flex-shrink-0">
                  <UserCheck className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Your Data Rights & Control</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    You maintain complete control over your personal information with comprehensive rights 
                    to access, modify, and delete your data at any time.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-purple-800 dark:text-purple-300 mb-3">Your Rights Include:</h4>
                      <ul className="space-y-2 text-sm text-purple-700 dark:text-purple-400">
                        <li>• Request complete data export in machine-readable format</li>
                        <li>• Permanent account deletion with full data removal</li>
                        <li>• Modification of any collected personal information</li>
                        <li>• Opt-out of analytics and usage tracking</li>
                        <li>• Access detailed logs of data processing activities</li>
                      </ul>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-purple-800 dark:text-purple-300 mb-3">Exercise Your Rights:</h4>
                      <p className="text-sm text-purple-700 dark:text-purple-400 mb-2">
                        Contact our privacy team to exercise any of these rights. We respond to all requests 
                        within 30 days and provide confirmation of completed actions.
                      </p>
                      <p className="text-xs text-purple-600 dark:text-purple-500">
                        Email: privacy@trade2options.com<br />
                        Response time: 1-3 business days
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cookie Policy */}
          <Card className="modern-card bg-gradient-to-r from-amber-50/50 to-yellow-50/50 dark:from-amber-950/20 dark:to-yellow-950/20 border-amber-200/50 dark:border-amber-800/50">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="bg-amber-100 dark:bg-amber-900/30 rounded-lg p-3 flex-shrink-0">
                  <Cookie className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Cookie Usage & Tracking</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We use cookies exclusively for essential platform functionality and anonymous analytics. 
                    No tracking cookies are used for advertising or cross-site monitoring.
                  </p>
                  <div className="space-y-4">
                    <div className="bg-amber-50 dark:bg-amber-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-amber-800 dark:text-amber-300 mb-2">Essential Cookies:</h4>
                      <ul className="text-sm text-amber-700 dark:text-amber-400 space-y-1">
                        <li>• Session management and user authentication</li>
                        <li>• Platform preferences and display settings</li>
                        <li>• Security tokens and CSRF protection</li>
                        <li>• Local storage for strategy drafts and configurations</li>
                      </ul>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-950/30 rounded-lg p-4">
                      <h4 className="font-medium text-amber-800 dark:text-amber-300 mb-2">Analytics Cookies (Optional):</h4>
                      <p className="text-sm text-amber-700 dark:text-amber-400">
                        Anonymous usage statistics to improve platform performance and user experience. 
                        These can be disabled in your account settings without affecting platform functionality.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Regulatory Compliance */}
          <Card className="modern-card bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-900 dark:to-gray-900 border-slate-200 dark:border-slate-800">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-foreground mb-3">Regulatory Compliance</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Our privacy practices comply with international data protection regulations 
                  including GDPR, CCPA, and other applicable privacy laws.
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                  <h4 className="font-medium text-slate-800 dark:text-slate-300 mb-2">GDPR Compliance (EU):</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-400">
                    Data processing occurs only with explicit consent for legitimate business purposes. 
                    European users enjoy enhanced privacy rights including data portability and right to be forgotten.
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                  <h4 className="font-medium text-slate-800 dark:text-slate-300 mb-2">CCPA Compliance (California):</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-400">
                    California residents have additional rights to know, delete, and opt-out of the sale of personal information. 
                    We provide clear mechanisms to exercise these rights.
                  </p>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-center">
                <p className="text-sm text-muted-foreground">
                  Privacy Policy effective date: January 2025 • Last updated: January 14, 2025
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Questions about this privacy policy? Contact privacy@trade2options.com
                </p>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}