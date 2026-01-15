
import { Link, useLocation } from "wouter";
import { LayoutDashboard, FileText, User, Settings, LogOut, Plus, Menu, ChevronDown, Shield, Users, Crown, Mail, Eye, Globe, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme } = useTheme();

  // Fetch new contacts count
  const { data: contactsCount } = useQuery({
    queryKey: ["/api/contacts/count", user?.id],
    queryFn: async () => {
      const response = await fetch("/api/contacts/count", {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (!response.ok) return { count: 0 };
      return response.json();
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const newContactsCount = contactsCount?.count || 0;

  let navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: FileText, label: "My Resumes", href: "/resumes" },
    { icon: Globe, label: "Public Portfolios", href: "/portfolios" },
    { icon: Search, label: "Explore", href: "/explore" },
    { icon: Mail, label: "Contacts", href: "/contacts", badge: newContactsCount },
  ];

  // Show Admin Nav ONLY when on admin pages
  if (location.startsWith("/admin")) {
    navItems = [
      { icon: LayoutDashboard, label: "Overview", href: "/admin" },
      { icon: Users, label: "Users", href: "/admin/users" },
      { icon: FileText, label: "Templates", href: "/admin/templates" },
      { icon: Shield, label: "Analytics", href: "/admin/analytics" },
      { icon: Settings, label: "Settings", href: "/admin/settings" },
    ];
  }

  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = user?.name || user?.username || "User";
  const initials = getInitials(displayName);
  const isPro = user?.plan === "pro";

  // Home link should go to the current context (admin panel if on admin pages, otherwise dashboard)
  const homeLink = location.startsWith("/admin") ? "/admin" : "/dashboard";

  return (
    <div className={cn(
      "min-h-screen relative overflow-hidden transition-colors duration-500",
      theme === "dark"
        ? "bg-slate-950 text-slate-100"
        : "bg-slate-50 text-slate-900"
    )}>
      {/* Premium Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className={cn(
          "absolute -top-24 -right-24 w-96 h-96 rounded-full blur-[120px]",
          theme === "dark" ? "bg-indigo-500/10" : "bg-indigo-500/5"
        )} />
        <div className={cn(
          "absolute -bottom-24 -left-24 w-96 h-96 rounded-full blur-[120px]",
          theme === "dark" ? "bg-purple-500/10" : "bg-purple-500/5"
        )} />
      </div>

      {/* Top Navbar */}
      <header className={cn(
        "fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b h-20 px-4 transition-all duration-300",
        theme === "dark"
          ? "bg-slate-950/80 border-white/5"
          : "bg-white/80 border-slate-200"
      )}>
        <div className="container mx-auto px-4 h-full flex items-center justify-between">
          {/* Logo */}
          <Link href={homeLink} className="flex items-center gap-3 cursor-pointer group">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-indigo-600/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
              <FileText className="w-6 h-6" />
            </div>
            <span className={cn(
              "text-xl font-black tracking-tight uppercase font-outfit",
              theme === "dark" ? "text-white" : "text-slate-900"
            )}>
              Resume<span className="text-indigo-600">Next</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer relative group overflow-hidden",
                    isActive
                      ? "text-indigo-600 dark:text-indigo-400"
                      : theme === "dark"
                        ? "text-slate-400 hover:text-white"
                        : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  <item.icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", isActive && "text-indigo-600 dark:text-indigo-400")} />
                  {item.label}
                  {isActive && (
                    <div className="absolute inset-0 bg-indigo-600/5 dark:bg-indigo-400/5 -z-10" />
                  )}
                  {(item as any).badge > 0 && (
                    <span className="w-5 h-5 bg-indigo-600 text-white text-[10px] rounded-full flex items-center justify-center font-black shadow-lg shadow-indigo-600/40 border-2 border-slate-950">
                      {(item as any).badge > 9 ? "9+" : (item as any).badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-6">
            {/* User Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className={cn(
                  "relative h-12 flex items-center gap-3 rounded-2xl pl-2 pr-5 transition-all outline-none border",
                  theme === "dark"
                    ? "bg-white/5 border-white/5 hover:bg-white/10"
                    : "bg-slate-100/50 border-slate-200/50 hover:bg-slate-100"
                )}>
                  <Avatar className="h-9 w-9 border-2 border-indigo-600/20">
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-indigo-700 text-white font-black text-sm">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start">
                    <div className="flex items-center gap-1.5">
                      <span className={cn("text-sm font-black tracking-tight", theme === "dark" ? "text-white" : "text-slate-900")}>
                        {displayName}
                      </span>
                      {isPro && <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                    </div>
                    <span className={cn("text-[10px] font-bold uppercase tracking-widest leading-none", theme === "dark" ? "text-slate-500" : "text-slate-400")}>
                      {user?.role || "user"}
                    </span>
                  </div>
                  <ChevronDown className={cn("w-4 h-4 transition-transform group-data-[state=open]:rotate-180", theme === "dark" ? "text-slate-600" : "text-slate-400")} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={cn(
                "w-64 p-2 rounded-2xl mt-2 backdrop-blur-xl",
                theme === "dark" ? "bg-slate-900 border-white/10" : "bg-white/95 border-slate-200"
              )}>
                <DropdownMenuLabel className={cn("px-4 py-3 text-xs font-black uppercase tracking-widest", theme === "dark" ? "text-slate-500" : "text-slate-400")}>My Workspace</DropdownMenuLabel>
                <DropdownMenuSeparator className={theme === "dark" ? "bg-white/5" : "bg-slate-100"} />

                {/* Admin Panel Link */}
                {user?.role === "admin" && (
                  <>
                    <Link href="/admin">
                      <DropdownMenuItem className={cn("cursor-pointer rounded-xl h-12 flex items-center gap-3 font-bold", theme === "dark" ? "text-slate-200 focus:bg-white/5 focus:text-white" : "text-slate-900 focus:bg-slate-50 focus:text-slate-900")}>
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600">
                          <Shield className="h-4 w-4" />
                        </div>
                        Admin Hub
                      </DropdownMenuItem>
                    </Link>
                  </>
                )}

                <Link href="/profile">
                  <DropdownMenuItem className={cn("cursor-pointer rounded-xl h-12 flex items-center gap-3 font-bold mt-1", theme === "dark" ? "text-slate-200 focus:bg-white/5 focus:text-white" : "text-slate-900 focus:bg-slate-50 focus:text-slate-900")}>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                    Personal Profile
                  </DropdownMenuItem>
                </Link>
                <Link href="/settings">
                  <DropdownMenuItem className={cn("cursor-pointer rounded-xl h-12 flex items-center gap-3 font-bold mt-1", theme === "dark" ? "text-slate-200 focus:bg-white/5 focus:text-white" : "text-slate-900 focus:bg-slate-50 focus:text-slate-900")}>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400">
                      <Settings className="h-4 w-4" />
                    </div>
                    Account Settings
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator className={theme === "dark" ? "bg-white/5" : "bg-slate-100"} />
                <DropdownMenuItem onClick={logout} className={cn("cursor-pointer rounded-xl h-12 flex items-center gap-3 font-bold text-red-500 focus:bg-red-500/10 focus:text-red-500")}>
                  <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                    <LogOut className="h-4 w-4" />
                  </div>
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu */}
            <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden rounded-xl h-11 w-11 hover:bg-white/5">
                  <Menu className={cn("h-6 w-6", theme === "dark" ? "text-white" : "text-slate-900")} />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className={cn("w-[300px] border-none", theme === "dark" ? "bg-slate-950/95" : "bg-white/95")}>
                <div className="flex flex-col gap-2 mt-12 px-2">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-black uppercase tracking-wider transition-all",
                        location === item.href
                          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                          : theme === "dark"
                            ? "text-slate-400 hover:bg-white/5 hover:text-white"
                            : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  ))}
                  <div className={cn("h-px my-6 opacity-10", theme === "dark" ? "bg-white" : "bg-slate-900")} />
                  <button
                    onClick={() => {
                      logout();
                      setIsMobileOpen(false);
                    }}
                    className="flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-black uppercase tracking-wider text-red-500 hover:bg-red-500/10 transition-all cursor-pointer"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-28 pb-12 relative z-10">
        <div className="container mx-auto px-4 max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
