import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/providers/theme-provider";
import { useAuth } from "@/hooks/useAuth";
import { useSebiCompliance } from "@/hooks/useSebiCompliance";
import SebiComplianceModal from "@/components/sebi-compliance-modal";
import { Suspense, lazy } from "react";

// Lazy load all page components to prevent 404 errors
const NotFound = lazy(() => import("@/pages/not-found"));
const Landing = lazy(() => import("@/pages/landing"));
const Home = lazy(() => import("@/pages/home"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Strategies = lazy(() => import("@/pages/strategies"));
const Analytics = lazy(() => import("@/pages/analytics"));
const TradeHistory = lazy(() => import("@/pages/trade-history"));
const BrokerIntegration = lazy(() => import("@/pages/broker-integration"));
const PaperTrading = lazy(() => import("@/pages/paper-trading"));
const News = lazy(() => import("@/pages/news"));
const Subscription = lazy(() => import("@/pages/subscription"));
const Terms = lazy(() => import("@/pages/terms"));
const Privacy = lazy(() => import("@/pages/privacy"));

// Loading component for lazy-loaded pages
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading page...</p>
      </div>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const { showModal, handleSebiAcceptance } = useSebiCompliance();

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          {isLoading || !isAuthenticated ? (
            <Route path="/" component={Landing} />
          ) : (
            <>
              <Route path="/" component={Home} />
              <Route path="/dashboard" component={Dashboard} />
              <Route path="/strategies" component={Strategies} />
              <Route path="/paper-trading" component={PaperTrading} />
              <Route path="/analytics" component={Analytics} />
              <Route path="/trade-history" component={TradeHistory} />
              <Route path="/broker-integration" component={BrokerIntegration} />
              <Route path="/news" component={News} />
              <Route path="/subscription" component={Subscription} />
              <Route path="/terms" component={Terms} />
              <Route path="/privacy" component={Privacy} />
            </>
          )}
          <Route component={NotFound} />
        </Switch>
      </Suspense>
      
      {/* SEBI Compliance Modal - Shows once after login */}
      <SebiComplianceModal 
        open={showModal} 
        onAccept={handleSebiAcceptance} 
      />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="trade2options-ui-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
