import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { getLoginUrl } from "@/const";
import { useIsMobile } from "@/hooks/useMobile";
import {
  LayoutDashboard, LogOut, PanelLeft, Users, TrendingUp, Plus,
  BookOpen, User, ShieldCheck, FileText, Zap, ChevronRight, Mail
} from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";
import { Button } from "./ui/button";
import { trpc } from "@/lib/trpc";

const partnerMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Plus, label: "Submit Referral", path: "/submit-referral" },
  { icon: TrendingUp, label: "My Referrals", path: "/my-referrals" },
  { icon: BookOpen, label: "Resources", path: "/resources" },
  { icon: User, label: "Profile", path: "/profile" },
];

const adminMenuItems = [
  { icon: LayoutDashboard, label: "Overview", path: "/admin" },
  { icon: FileText, label: "Applications", path: "/admin/applications" },
  { icon: Users, label: "Partners", path: "/admin/partners" },
  { icon: TrendingUp, label: "Referrals", path: "/admin/referrals" },
  { icon: Mail, label: "Email Settings", path: "/admin/email-settings" },
];

const SIDEBAR_WIDTH_KEY = "sidebar-width";
const DEFAULT_WIDTH = 260;
const MIN_WIDTH = 200;
const MAX_WIDTH = 400;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) return <DashboardLayoutSkeleton />;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: "var(--color-background)" }}>
        <div className="flex flex-col items-center gap-6 p-8 max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-xl flex items-center justify-center spark-gradient mb-2">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>Partner Portal Login</h1>
            <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>
              Sign in with your Spark Interactive partner account to access your dashboard.
            </p>
          </div>
          <Button
            onClick={() => { window.location.href = getLoginUrl(); }}
            size="lg"
            className="w-full spark-gradient text-white hover:opacity-90 h-12 font-semibold"
          >
            Sign In to Partner Portal
          </Button>
          <p className="text-xs" style={{ color: "var(--color-muted)" }}>
            Not a partner yet?{" "}
            <a href="/apply" className="underline" style={{ color: "var(--color-spark-orange)" }}>Apply here</a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}>
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

function DashboardLayoutContent({
  children,
  setSidebarWidth,
}: {
  children: React.ReactNode;
  setSidebarWidth: (w: number) => void;
}) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const isAdmin = user?.role === "admin";
  const menuItems = isAdmin ? adminMenuItems : partnerMenuItems;
  const activeMenuItem = menuItems.find((item) => item.path === location);

  useEffect(() => {
    if (isCollapsed) setIsResizing(false);
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  return (
    <>
      <div className="relative" ref={sidebarRef}>
        <Sidebar collapsible="icon" className="border-r-0" disableTransition={isResizing}>
          {/* Sidebar Header */}
          <SidebarHeader className="h-16 justify-center" style={{ borderBottom: "1px solid var(--color-border)" }}>
            <div className="flex items-center gap-3 px-2 w-full">
              <button
                onClick={toggleSidebar}
                className="h-8 w-8 flex items-center justify-center rounded-lg transition-colors focus:outline-none shrink-0"
                style={{ background: "var(--color-surface-2)" }}
                aria-label="Toggle navigation"
              >
                <PanelLeft className="h-4 w-4" style={{ color: "var(--color-muted-foreground)" }} />
              </button>
              {!isCollapsed && (
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src="/manus-storage/SparkLogo-white-Color-125_47d18bed.png"
                    alt="Spark Interactive"
                    className="h-7 w-auto object-contain shrink-0"
                  />
                  <p className="text-xs truncate" style={{ color: "var(--color-muted)" }}>
                    {isAdmin ? "Admin Portal" : "Partner Portal"}
                  </p>
                </div>
              )}
            </div>
          </SidebarHeader>

          {/* Role Badge */}
          {!isCollapsed && isAdmin && (
            <div className="px-3 py-2">
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium" style={{ background: "oklch(0.68 0.19 42 / 0.12)", color: "var(--color-spark-orange)", border: "1px solid oklch(0.68 0.19 42 / 0.2)" }}>
                <ShieldCheck className="w-3 h-3" /> Admin Access
              </div>
            </div>
          )}

          {/* Navigation */}
          <SidebarContent className="gap-0 pt-1">
            <SidebarMenu className="px-2 py-1">
              {menuItems.map((item) => {
                const isActive = location === item.path || (item.path !== "/admin" && location.startsWith(item.path));
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => setLocation(item.path)}
                      tooltip={item.label}
                      className="h-10 transition-all font-normal"
                      style={isActive ? {
                        background: "oklch(0.68 0.19 42 / 0.12)",
                        color: "var(--color-spark-orange)",
                      } : {}}
                    >
                      <item.icon className="h-4 w-4" style={isActive ? { color: "var(--color-spark-orange)" } : {}} />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>

          {/* Footer */}
          <SidebarFooter className="p-3" style={{ borderTop: "1px solid var(--color-border)" }}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-accent/50 transition-colors w-full text-left focus:outline-none">
                  <Avatar className="h-8 w-8 shrink-0" style={{ border: "1px solid var(--color-border)" }}>
                    <AvatarFallback className="text-xs font-bold" style={{ background: "oklch(0.68 0.19 42 / 0.15)", color: "var(--color-spark-orange)" }}>
                      {user?.name?.charAt(0).toUpperCase() || "?"}
                    </AvatarFallback>
                  </Avatar>
                  {!isCollapsed && (
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate leading-none">{user?.name || "Partner"}</p>
                      <p className="text-xs truncate mt-1" style={{ color: "var(--color-muted)" }}>{user?.email || ""}</p>
                    </div>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => setLocation("/profile")} className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" /> Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>

        {/* Resize Handle */}
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize transition-colors ${isCollapsed ? "hidden" : ""}`}
          onMouseDown={() => { if (!isCollapsed) setIsResizing(true); }}
          style={{ zIndex: 50 }}
        />
      </div>

      <SidebarInset style={{ background: "var(--color-background)" }}>
        {isMobile && (
          <div className="flex h-14 items-center justify-between px-4 sticky top-0 z-40" style={{ background: "oklch(0.08 0.01 250 / 0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--color-border)" }}>
            <div className="flex items-center gap-3">
              <SidebarTrigger className="h-8 w-8 rounded-lg" />
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
                <span className="font-medium text-sm" style={{ fontFamily: "var(--font-display)" }}>{activeMenuItem?.label ?? "Portal"}</span>
              </div>
            </div>
          </div>
        )}
        <main className="flex-1">{children}</main>
      </SidebarInset>
    </>
  );
}
