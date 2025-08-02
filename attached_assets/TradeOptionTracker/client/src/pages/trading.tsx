import { useState, useEffect } from "react";
import { ChartLine, Settings, LogOut, User } from "lucide-react";
import TradeForm from "@/components/trade-form";
import TradeHistory from "@/components/trade-history";
import MarketStatus from "@/components/market-status";
import MarketCharts from "@/components/market-charts";
import WebhookDemo from "@/components/webhook-demo";
import StatsCards from "@/components/stats-cards";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Trading() {
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error">("success");
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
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

  const showAlert = (message: string, type: "success" | "error" = "success") => {
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
    setTimeout(() => setAlertVisible(false), 5000);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <ChartLine className="text-primary-blue text-2xl mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">Trade2Optionss</h1>
              <Badge variant="secondary" className="ml-3 bg-green-100 text-green-800">
                Pro Account
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-2">
                <div className="w-2 h-2 bg-trading-green rounded-full"></div>
                <span className="text-sm text-gray-600">Connected</span>
              </div>
              
              {user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={(user as any).profileImageUrl || ""} alt={(user as any).email || "User"} />
                        <AvatarFallback>
                          {(user as any).firstName ? (user as any).firstName.charAt(0).toUpperCase() : 
                           (user as any).email ? (user as any).email.charAt(0).toUpperCase() : "U"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {(user as any).firstName && (user as any).lastName 
                            ? `${(user as any).firstName} ${(user as any).lastName}` 
                            : (user as any).email || "User"}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {(user as any).email || "No email"}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => window.location.href = '/api/logout'}
                      className="text-red-600 focus:text-red-600"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Alert */}
        {alertVisible && (
          <Alert className={`mb-6 ${alertType === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            <AlertDescription className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`w-2 h-2 rounded-full mr-3 ${alertType === 'success' ? 'bg-trading-green' : 'bg-red-500'}`}></div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">
                    {alertType === 'success' ? 'Trade Submitted Successfully' : 'Error'}
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">{alertMessage}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAlertVisible(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Trade Form */}
          <div className="lg:col-span-1 space-y-6">
            <TradeForm onTradeSubmitted={showAlert} />
            <MarketStatus />
            <WebhookDemo onWebhookReceived={showAlert} />
          </div>

          {/* Trade History */}
          <div className="lg:col-span-2">
            <TradeHistory />
          </div>
        </div>

        {/* Stats Cards */}
        <StatsCards />

        {/* Market Charts */}
        <div className="mt-8">
          <MarketCharts />
        </div>
      </div>
    </div>
  );
}
