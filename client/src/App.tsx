import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import { useAuth } from "./_core/hooks/useAuth";
import { Zap } from "lucide-react";

// Public pages
import Home from "./pages/Home";
import Apply from "./pages/Apply";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminApplications from "./pages/admin/AdminApplications";
import AdminApplicationDetail from "./pages/admin/AdminApplicationDetail";
import AdminPartners from "./pages/admin/AdminPartners";
import AdminReferrals from "./pages/admin/AdminReferrals";
import AdminEmailSettings from "./pages/admin/AdminEmailSettings";

// Partner pages
import PartnerDashboard from "./pages/partner/PartnerDashboard";
import SubmitReferral from "./pages/partner/SubmitReferral";
import MyReferrals from "./pages/partner/MyReferrals";

// Placeholder page
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="p-6 flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <Zap className="w-10 h-10 mx-auto mb-3" style={{ color: "var(--color-spark-orange)" }} />
        <h2 className="text-xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>{title}</h2>
        <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>This section is coming soon.</p>
      </div>
    </div>
  );
}

// Admin guard wrapper
function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== "admin") {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>Admin access required.</p>
        </div>
      </div>
    );
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/apply" component={Apply} />

      {/* Admin routes */}
      <Route path="/admin">
        <DashboardLayout>
          <AdminRoute component={AdminDashboard} />
        </DashboardLayout>
      </Route>
      <Route path="/admin/applications">
        <DashboardLayout>
          <AdminRoute component={AdminApplications} />
        </DashboardLayout>
      </Route>
      <Route path="/admin/applications/:id">
        <DashboardLayout>
          <AdminRoute component={AdminApplicationDetail} />
        </DashboardLayout>
      </Route>
      <Route path="/admin/partners">
        <DashboardLayout>
          <AdminRoute component={AdminPartners} />
        </DashboardLayout>
      </Route>
      <Route path="/admin/referrals">
        <DashboardLayout>
          <AdminRoute component={AdminReferrals} />
        </DashboardLayout>
      </Route>
      <Route path="/admin/email-settings">
        <DashboardLayout>
          <AdminRoute component={AdminEmailSettings} />
        </DashboardLayout>
      </Route>

      {/* Partner routes */}
      <Route path="/dashboard">
        <DashboardLayout>
          <PartnerDashboard />
        </DashboardLayout>
      </Route>
      <Route path="/submit-referral">
        <DashboardLayout>
          <SubmitReferral />
        </DashboardLayout>
      </Route>
      <Route path="/my-referrals">
        <DashboardLayout>
          <MyReferrals />
        </DashboardLayout>
      </Route>
      <Route path="/resources">
        <DashboardLayout>
          <PlaceholderPage title="Resources" />
        </DashboardLayout>
      </Route>
      <Route path="/profile">
        <DashboardLayout>
          <PlaceholderPage title="Profile" />
        </DashboardLayout>
      </Route>

      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
