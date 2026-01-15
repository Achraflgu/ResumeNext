import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRoute from "@/components/AdminRoute";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import BuilderPage from "@/pages/builder";
import PortfolioPreview from "@/pages/portfolio-preview";
import AdminPanel from "@/pages/admin/index";
import ProfilePage from "@/pages/profile";
import MyResumes from "@/pages/my-resumes";
import SettingsPage from "@/pages/settings";
import HelpCenterPage from "@/pages/help-center";
import PublicPortfolio from "@/pages/public-portfolio";
import SecretPortfolio from "@/pages/secret-portfolio";
import ExplorePage from "@/pages/explore";
import ContactsPage from "@/pages/contacts";
import PortfolioAnalytics from "@/pages/portfolio-analytics";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import VerifyEmailPage from "@/pages/verify-email";
import AuthCallback from "@/pages/auth-callback";
import Splash from "@/components/splash";
import { useState, useEffect } from "react";

function Router() {
  const [location] = useLocation();

  // Show splash screen only when navigating to dashboard from auth or direct load
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    if (location === "/dashboard" && !sessionStorage.getItem("hasSeenSplash")) {
      setShowSplash(true);

      const timer = setTimeout(() => {
        setShowSplash(false);
        sessionStorage.setItem("hasSeenSplash", "true");
      }, 2500); // Match splash duration + some buffer

      return () => clearTimeout(timer);
    } else {
      setShowSplash(false);
    }
  }, [location]);

  return (
    <>
      {showSplash && <Splash />}
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/auth">
          {() => {
            window.location.replace("/?login=true");
            return null;
          }}
        </Route>
        <Route path="/forgot-password" component={ForgotPasswordPage} />
        <Route path="/reset-password" component={ResetPasswordPage} />
        <Route path="/verify-email" component={VerifyEmailPage} />
        <Route path="/auth/callback" component={AuthCallback} />
        <Route path="/explore" component={ExplorePage} />
        <Route path="/s/:token" component={SecretPortfolio} />
        <Route path="/p/:username/:resumeId" component={PublicPortfolio} />
        <Route path="/p/:username" component={PublicPortfolio} />
        <Route path="/dashboard">
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        </Route>
        <Route path="/resumes">
          <ProtectedRoute>
            <MyResumes />
          </ProtectedRoute>
        </Route>
        <Route path="/builder/:id">
          <ProtectedRoute>
            <BuilderPage />
          </ProtectedRoute>
        </Route>
        <Route path="/portfolio">
          <ProtectedRoute>
            <PortfolioPreview />
          </ProtectedRoute>
        </Route>
        <Route path="/contacts">
          <ProtectedRoute>
            <ContactsPage />
          </ProtectedRoute>
        </Route>
        <Route path="/admin">
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        </Route>
        <Route path="/admin/users">
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        </Route>
        <Route path="/admin/portfolios">
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        </Route>
        <Route path="/admin/templates">
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        </Route>
        <Route path="/admin/analytics">
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        </Route>
        <Route path="/admin/support">
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        </Route>
        <Route path="/admin/activity">
          <AdminRoute>
            <AdminPanel />
          </AdminRoute>
        </Route>
        <Route path="/profile">
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        </Route>
        <Route path="/settings">
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        </Route>
        <Route path="/help">
          <ProtectedRoute>
            <HelpCenterPage />
          </ProtectedRoute>
        </Route>
        <Route path="/portfolios">
          <ProtectedRoute>
            <PortfolioAnalytics />
          </ProtectedRoute>
        </Route>
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
