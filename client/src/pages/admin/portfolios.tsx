import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Search,
    ExternalLink,
    Eye,
    Trash2,
    Globe,
    Lock,
    Layers,
    TrendingUp,
    BarChart3,
    ShieldAlert,
    Unlock,
    MoreHorizontal,
    Activity
} from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ConfirmDialog";

export default function PortfolioManager() {
    const [portfolios, setPortfolios] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        fetchPortfolios();
    }, []);

    const fetchPortfolios = async () => {
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch("/api/admin/portfolios", {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const data = await res.json();
                setPortfolios(data.portfolios || []);
            }
        } catch (error) {
            console.error("Failed to fetch portfolios", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to load portfolios" });
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async (id: string, currentStatus: string) => {
        try {
            const token = localStorage.getItem("auth_token");
            const newStatus = currentStatus === 'active' ? 'suspended' : 'active';

            const res = await fetch(`/api/admin/portfolios/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (res.ok) {
                toast({ title: "Status Protocol Updated", description: `Portfolio identity ${newStatus === 'active' ? 'restored' : 'isolated'}` });
                fetchPortfolios();
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Protocol Breach", description: "Operation failed" });
        }
    };

    const deletePortfolio = async (id: string) => {
        // Confirmation handled by dialog
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch(`/api/resumes/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                toast({ title: "Entity Terminated", description: "Portfolio data wiped from the nexus" });
                fetchPortfolios();
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Termination Error", description: "Failed to delete portfolio" });
        }
    };

    const filteredPortfolios = portfolios.filter(
        (p) =>
            p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </AdminLayout>
        );
    }

    const portfolioStats = [
        { label: "Total Portfolios", value: portfolios.length, icon: Layers, color: "bg-indigo-600", shadow: "shadow-indigo-500/20" },
        { label: "Public Reach", value: portfolios.filter((p) => p.isPublic).length, icon: Globe, color: "bg-emerald-500", shadow: "shadow-emerald-500/20" },
        { label: "Total Views", value: portfolios.reduce((sum, p) => sum + (p.views || 0), 0), icon: TrendingUp, color: "bg-purple-600", shadow: "shadow-purple-500/20" },
        { label: "Avg Views", value: Math.round(portfolios.reduce((sum, p) => sum + (p.views || 0), 0) / portfolios.length || 0), icon: BarChart3, color: "bg-orange-500", shadow: "shadow-orange-500/20" },
    ];

    return (
        <AdminLayout>
            <div className="space-y-12 pb-20">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 font-black text-[10px] uppercase tracking-widest mb-4">
                            <Activity className="w-3 h-3 fill-indigo-600" />
                            <span>Portfolio Control</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight text-white">
                            Portfolio <span className="text-indigo-600">Control</span>
                        </h1>
                    </motion.div>

                    <div className="flex gap-4">
                        <Badge variant="outline" className="px-6 py-3 rounded-2xl border-white/10 bg-indigo-500/10 text-indigo-400 font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-500/10 backdrop-blur-md">
                            {filteredPortfolios.length} Artifacts Indexed
                        </Badge>
                    </div>
                </div>

                {/* Stats Widgets */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {portfolioStats.map((stat, idx) => (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            key={stat.label}
                            className="p-6 rounded-[2.5rem] bg-white/5 backdrop-blur-xl border border-white/10 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.5)] group hover:scale-105 transition-all duration-500"
                        >
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg transition-transform group-hover:rotate-6", stat.color, stat.shadow)}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <div className="text-3xl font-black text-white leading-none">{stat.value}</div>
                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">{stat.label}</div>
                        </motion.div>
                    ))}
                </div>

                {/* Search Bar */}
                <div className="p-4 rounded-[2.5rem] bg-white/5 backdrop-blur-xl border border-white/10">
                    <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-0 group-focus-within:opacity-20 transition duration-500" />
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            <Input
                                placeholder="Locate artifacts by user, title, or access key..."
                                className="pl-11 h-14 bg-slate-900/40 border-white/10 rounded-2xl text-white placeholder:text-slate-500 focus:border-indigo-500/50 transition-all font-medium shadow-inner"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Artifact Grid */}
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                        {filteredPortfolios.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="col-span-full py-20 text-center"
                            >
                                <Globe className="h-16 w-16 mx-auto mb-6 text-slate-200 animate-pulse" />
                                <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">No Artifacts Detected In Sector</p>
                            </motion.div>
                        ) : (
                            filteredPortfolios.map((portfolio, idx) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.5, delay: idx * 0.05 }}
                                    key={portfolio.id}
                                >
                                    <div className={cn(
                                        "group relative overflow-hidden p-6 rounded-[2.5rem] bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.5)] hover:bg-white/5 transition-all duration-500",
                                        portfolio.moderationStatus === 'suspended' && "grayscale-[0.5] opacity-80"
                                    )}>
                                        {/* Status Header */}
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-black shadow-lg transition-transform group-hover:rotate-6",
                                                    portfolio.moderationStatus === 'suspended' ? "bg-slate-700" : "bg-indigo-600 shadow-indigo-500/20"
                                                )}>
                                                    {(portfolio.name || portfolio.username)?.[0]?.toUpperCase() || "U"}
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-black text-white group-hover:text-indigo-400 transition-colors">{portfolio.name}</h3>
                                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">@{portfolio.username}</p>
                                                </div>
                                            </div>
                                            <Badge className={cn(
                                                "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border border-white/5",
                                                portfolio.isPublic ? "bg-emerald-500/10 text-emerald-400 shadow-sm" : "bg-white/5 text-slate-400"
                                            )}>
                                                {portfolio.isPublic ? "Public" : "Private"}
                                            </Badge>
                                        </div>

                                        {/* Content Area */}
                                        <div className="space-y-4 mb-8">
                                            <div className="p-4 rounded-3xl bg-white/5 border border-white/10 space-y-3 group-hover:bg-white/5 transition-colors">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-500">Title</span>
                                                    <span className="text-xs font-bold text-slate-200 line-clamp-1">{portfolio.title}</span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-500">Views</span>
                                                    <div className="flex items-center gap-1.5 text-xs font-black text-indigo-400">
                                                        <Eye className="w-3.5 h-3.5" />
                                                        {portfolio.views || 0}
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-500">Architecture</span>
                                                    <Badge variant="outline" className="px-2 py-0.5 rounded-lg text-[9px] font-black border-white/10 bg-white/5 text-slate-300 capitalize">{portfolio.template}</Badge>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-3">
                                            <Button
                                                variant="outline"
                                                className="flex-1 h-12 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 font-black text-[10px] uppercase tracking-widest transition-all"
                                                onClick={() => window.open(`/p/${portfolio.username}/${portfolio.id}`, "_blank")}
                                            >
                                                <ExternalLink className="w-4 h-4 mr-2" />
                                                Visualize
                                            </Button>

                                            <ConfirmDialog
                                                title={portfolio.moderationStatus === 'suspended' ? "Reactivate Protocol?" : "Initiate Suspension?"}
                                                description={portfolio.moderationStatus === 'suspended' ? "This will restore public access to the portfolio." : "This will immediately hide the portfolio from public view."}
                                                actionLabel={portfolio.moderationStatus === 'suspended' ? "Reactivate" : "Suspend"}
                                                onConfirm={() => toggleStatus(portfolio.id, portfolio.moderationStatus)}
                                                trigger={
                                                    <Button
                                                        variant="outline"
                                                        className={cn(
                                                            "w-12 h-12 rounded-2xl border-white/10 bg-white/5 transition-all outline-none",
                                                            portfolio.moderationStatus === 'suspended' ? "text-emerald-400 hover:bg-emerald-500/10" : "text-amber-400 hover:bg-amber-500/10"
                                                        )}
                                                        title={portfolio.moderationStatus === 'suspended' ? 'Activate' : 'Suspend'}
                                                    >
                                                        {portfolio.moderationStatus === 'suspended' ? <Unlock className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                                                    </Button>
                                                }
                                            />

                                            <ConfirmDialog
                                                title="Terminate Artifact?"
                                                description="This action is irreversible. All data associated with this portfolio will be permanently wiped from the nexus."
                                                variant="destructive"
                                                actionLabel="Terminate"
                                                onConfirm={() => deletePortfolio(portfolio.id)}
                                                trigger={
                                                    <Button
                                                        variant="outline"
                                                        className="w-12 h-12 rounded-2xl border-white/10 bg-white/5 text-red-400 hover:bg-red-500/10 transition-all outline-none"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                }
                                            />
                                        </div>

                                        {portfolio.moderationStatus === 'suspended' && (
                                            <div className="absolute inset-0 bg-slate-900/10 pointer-events-none" />
                                        )}
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </AdminLayout>
    );
}
