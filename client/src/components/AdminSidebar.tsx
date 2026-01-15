import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Users,
    FileText,
    Settings,
    ChevronLeft,
    Shield,
    Globe,
    LogOut,
    Palette,
    BarChart,
    MessageCircle,
    Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

const adminNavItems = [
    { title: "Overview", href: "/admin", icon: LayoutDashboard },
    { title: "Users", href: "/admin/users", icon: Users },
    { title: "Portfolios", href: "/admin/portfolios", icon: Globe },
    { title: "Templates", href: "/admin/templates", icon: FileText },
    { title: "Activity", href: "/admin/activity", icon: Activity },
    { title: "Analytics", href: "/admin/analytics", icon: BarChart },
    { title: "Support", href: "/admin/support", icon: MessageCircle },
];

export default function AdminSidebar() {
    const [location] = useLocation();
    const { user } = useAuth();

    return (
        <div className="flex h-screen w-64 flex-col bg-slate-950 text-white relative border-r border-white/5 shadow-2xl overflow-hidden">
            {/* Background Aesthetics */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[80px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-500/10 blur-[80px]" />
            </div>

            {/* Logo */}
            <div className="flex items-center gap-3 px-6 py-8 relative z-10">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 transform rotate-3 transition-transform hover:rotate-6">
                    <Shield className="w-5 h-5 text-white" />
                </div>
                <div className="flex flex-col">
                    <span className="font-black text-lg tracking-tight leading-none uppercase italic">Admin</span>
                    <span className="text-[10px] font-black text-indigo-400 mt-1 tracking-widest uppercase">Control</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-4 relative z-10 space-y-6">
                <div>
                    <h3 className="px-3 mb-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Management</h3>
                    <div className="space-y-1.5">
                        {adminNavItems.map((item) => {
                            const isActive = location === item.href;
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition-all duration-300 relative group",
                                        isActive
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 font-bold"
                                            : "text-slate-400 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeTab"
                                            className="absolute left-1.5 w-1 h-5 bg-white rounded-full"
                                        />
                                    )}
                                    <Icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-slate-500 group-hover:text-indigo-400")} />
                                    <span>{item.title}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </nav>

            {/* User Info & Footer */}
            <div className="p-4 relative z-10 space-y-3">
                <div className="px-4 py-4 rounded-[1.5rem] bg-white/5 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Session</span>
                    </div>
                    <p className="text-xs font-bold text-slate-300 truncate">{user?.email}</p>
                </div>

                <Link
                    href="/dashboard"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-indigo-600/20 border border-white/5 hover:border-indigo-500/30 rounded-2xl transition-all duration-300 group"
                >
                    <ChevronLeft className="w-3 h-3 transition-transform group-hover:-translate-x-1" />
                    <span>Back to App</span>
                </Link>
            </div>
        </div>
    );
}
