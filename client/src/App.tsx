import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import BuilderPage from "@/pages/builder";
import PortfolioPreview from "@/pages/portfolio-preview";
import AdminPanel from "@/pages/admin";
import ProfilePage from "@/pages/profile";
import Splash from "@/components/splash";
import { useState, useEffect } from "react";

function Router() {
  const [location] = useLocation();
  
  // Show splash screen only when navigating to dashboard from auth or direct load
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    if (location === "/dashboard" && !sessionStorage.getItem("hasSeenSplash")) {
      setShowSplash(true);
      sessionStorage.setItem("hasSeenSplash", "true");
    } else {
      setShowSplash(false);
    }
  }, [location]);

  return (
    <>
      {showSplash && <Splash />}
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/resumes" component={Dashboard} />
        <Route path="/builder/:id" component={BuilderPage} />
        <Route path="/portfolio" component={PortfolioPreview} />
        <Route path="/admin" component={AdminPanel} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/settings" component={ProfilePage} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
