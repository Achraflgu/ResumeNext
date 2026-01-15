import DashboardLayout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
    Eye,
    EyeOff,
    TrendingUp,
    TrendingDown,
    Globe,
    ExternalLink,
    Copy,
    BarChart3,
    Crown,
    Sparkles,
    Clock,
    ArrowUpRight,
    FileText,
    Plus,
    Link2,
    Users,
    Calendar,
    Loader2
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useState } from "react";
import { UpgradeModal } from "@/components/UpgradeModal";
import { useTheme } from "@/contexts/ThemeContext";
import { motion } from "framer-motion";

interface Resume {
    id: string;
    title: string;
    updatedAt: string;
    isPublic: boolean;
    data: any;
    template?: string;
}

interface AnalyticsData {
    totalViews: number;
    thisWeekViews: number;
    lastWeekViews: number;
    growthPercent: number;
    publicPortfolios: number;
    portfolios: {
        id: string;
        title: string;
        views: number;
        lastViewed: string;
        url: string | null;
    }[];
}

export default function PublicPortfolios() {
    const { user } = useAuth();
    const { theme } = useTheme();
    const isDark = theme === "dark";
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const isPro = user?.plan === "pro";
    const maxPublic = isPro ? 3 : 1;
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [togglingId, setTogglingId] = useState<string | null>(null);

    // Fetch all resumes
    const { data: resumesData, isLoading: resumesLoading } = useQuery({
        queryKey: ["/api/resumes", user?.id],
        queryFn: () => api.getResumes(),
        enabled: !!user,
    });

    const resumes: Resume[] = resumesData?.resumes || [];
    const publicResumes = resumes.filter(r => r.isPublic);
    const privateResumes = resumes.filter(r => !r.isPublic);

    // Toggle public mutation
    const togglePublicMutation = useMutation({
        mutationFn: (id: string) => api.setPublicResume(id),
        onMutate: (id) => {
            setTogglingId(id);
        },
        onSuccess: (data: any) => {
            queryClient.invalidateQueries({ queryKey: ["/api/resumes", user?.id] });
            queryClient.invalidateQueries({ queryKey: ["/api/auth/me", user?.id] });
            if (data.isPublic) {
                toast({ title: "Portfolio is Live! 🎉", description: "Your CV is now publicly visible." });
            } else {
                toast({ title: "Portfolio is Private", description: "Your CV is no longer public." });
            }
        },
        onError: (error: any) => {
            const message = error?.message || "Failed to update portfolio";
            if (message.includes("plan allows maximum") || message.includes("Upgrade to Pro") || message.includes("PLAN_LIMIT_REACHED")) {
                setShowUpgradeModal(true);
            } else {
                toast({ title: "Error", description: message, variant: "destructive" });
            }
        },
        onSettled: () => {
            setTogglingId(null);
        }
    });

    const copyLink = (username: string, resumeId: string) => {
        const fullUrl = `${window.location.origin}/p/${username}/${resumeId}`;
        navigator.clipboard.writeText(fullUrl);
        toast({ title: "Link Copied! 🔗", description: "Share it with potential employers!" });
    };

    const handleTogglePublic = (resume: Resume) => {
        // Check if trying to make public and at limit
        if (!resume.isPublic && publicResumes.length >= maxPublic) {
            setShowUpgradeModal(true);
            return;
        }
        togglePublicMutation.mutate(resume.id);
    };

    return (
        <DashboardLayout>
            <div className="space-y-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 font-black text-[10px] uppercase tracking-widest mb-4">
                            <Globe className="w-3 h-3 fill-indigo-500" />
                            <span>Global Visibility</span>
                        </div>
                        <h1 className={cn(
                            "text-4xl md:text-5xl font-black tracking-tight leading-tight",
                            isDark ? "text-white" : "text-slate-900"
                        )}>
                            Public <span className="text-indigo-600">Portfolios</span>
                        </h1>
                    </motion.div>

                    <div className="flex items-center gap-3">
                        <div className={cn(
                            "px-4 py-2 rounded-2xl border font-black text-xs uppercase tracking-widest flex items-center gap-2",
                            isDark ? "bg-white/5 border-white/10 text-slate-400" : "bg-white border-slate-200 text-slate-500"
                        )}>
                            <Users className="w-4 h-4" />
                            <span>{publicResumes.length} / {maxPublic} Active Slots</span>
                        </div>
                        {isPro && (
                            <div className="px-4 py-2 rounded-2xl bg-amber-500 text-white font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-amber-500/20">
                                <Crown className="w-4 h-4" />
                                <span>Pro Member</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className={cn(
                        "p-6 rounded-[2rem] border relative overflow-hidden group transition-all duration-500",
                        isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-indigo-500/10"
                    )}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/10 blur-[40px] rounded-full -mr-8 -mt-8" />
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 flex items-center justify-center text-indigo-600">
                                <FileText className="w-5 h-5" />
                            </div>
                            <span className={cn("text-[10px] font-black uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>Total Library</span>
                        </div>
                        <div className="text-3xl font-black">{resumes.length}</div>
                    </div>

                    <div className={cn(
                        "p-6 rounded-[2rem] border relative overflow-hidden group transition-all duration-500",
                        isDark ? "bg-emerald-600 border-emerald-500" : "bg-emerald-50 border-emerald-100"
                    )}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 blur-[40px] rounded-full -mr-8 -mt-8" />
                        <div className="flex items-center gap-4 mb-4 relative z-10">
                            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", isDark ? "bg-white/10 text-white" : "bg-emerald-600 text-white")}>
                                <Globe className="w-5 h-5" />
                            </div>
                            <span className={cn("text-[10px] font-black uppercase tracking-widest", isDark ? "text-white/60" : "text-emerald-600/60")}>Live Reach</span>
                        </div>
                        <div className={cn("text-3xl font-black relative z-10", isDark ? "text-white" : "text-emerald-700")}>{publicResumes.length}</div>
                    </div>

                    <div className={cn(
                        "p-6 rounded-[2rem] border relative overflow-hidden group transition-all duration-500",
                        isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-slate-500/10"
                    )}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-slate-500/10 blur-[40px] rounded-full -mr-8 -mt-8" />
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500">
                                <EyeOff className="w-5 h-5" />
                            </div>
                            <span className={cn("text-[10px] font-black uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>Private Mode</span>
                        </div>
                        <div className="text-3xl font-black text-slate-500">{privateResumes.length}</div>
                    </div>

                    <div className={cn(
                        "p-6 rounded-[2rem] border relative overflow-hidden group transition-all duration-500",
                        isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-amber-500/10"
                    )}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 blur-[40px] rounded-full -mr-8 -mt-8" />
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                <Plus className="w-5 h-5" />
                            </div>
                            <span className={cn("text-[10px] font-black uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>Open Slots</span>
                        </div>
                        <div className="text-3xl font-black">{maxPublic - publicResumes.length}</div>
                    </div>
                </div>

                {/* Main Content Sections */}
                <div className="grid grid-cols-1 gap-12">
                    {/* Live Portfolios */}
                    <div className="space-y-8">
                        <div className="flex items-center justify-between">
                            <h2 className={cn("text-2xl font-black tracking-tight uppercase font-outfit text-[13px] tracking-[0.2em] opacity-50", isDark ? "text-white" : "text-slate-900")}>Active Broadcasts</h2>
                        </div>

                        {resumesLoading ? (
                            <div className="py-20 flex items-center justify-center">
                                <Loader2 className="w-10 h-10 animate-spin text-indigo-600 opacity-50" />
                            </div>
                        ) : publicResumes.length === 0 ? (
                            <div className={cn(
                                "p-20 rounded-[3rem] text-center border-2 border-dashed",
                                isDark ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-200"
                            )}>
                                <Globe className="w-16 h-16 text-slate-300 mx-auto mb-6" />
                                <h3 className="text-2xl font-black mb-2">No live portfolios</h3>
                                <p className="text-slate-500 font-medium">Activate a CV below to establish your professional presence.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {publicResumes.map((resume) => (
                                    <motion.div
                                        key={resume.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className={cn(
                                            "p-8 rounded-[2.5rem] border group hover:scale-[1.02] transition-all duration-500",
                                            isDark ? "bg-white/5 border-white/5 hover:border-emerald-500/30" : "bg-white border-slate-200 hover:shadow-2xl hover:border-emerald-200"
                                        )}
                                    >
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                                <Globe className="w-7 h-7 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="font-black text-xl tracking-tight leading-tight">{resume.title}</h3>
                                                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{formatDistanceToNow(new Date(resume.updatedAt), { addSuffix: true })}</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-8">
                                            <button
                                                onClick={() => user?.username && copyLink(user.username, resume.id)}
                                                className={cn("h-14 rounded-2xl border font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all", isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-slate-50 border-slate-200 hover:bg-slate-100")}
                                            >
                                                <Copy className="w-4 h-4" />
                                                Copy
                                            </button>
                                            <a
                                                href={`/p/${user?.username}/${resume.id}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <button className={cn("w-full h-14 rounded-2xl border font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all", isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-slate-50 border-slate-200 hover:bg-slate-100")}>
                                                    <ExternalLink className="w-4 h-4" />
                                                    Preview
                                                </button>
                                            </a>
                                        </div>

                                        <button
                                            onClick={() => handleTogglePublic(resume)}
                                            disabled={togglingId === resume.id}
                                            className="w-full py-4 rounded-2xl bg-rose-500/10 text-rose-500 font-black text-xs uppercase tracking-widest border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all disabled:opacity-50"
                                        >
                                            {togglingId === resume.id ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Disconnect Portfolio"}
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Private CVs */}
                    <div className="space-y-8">
                        <div className="flex items-center justify-between">
                            <h2 className={cn("text-2xl font-black tracking-tight uppercase font-outfit text-[13px] tracking-[0.2em] opacity-50", isDark ? "text-white" : "text-slate-900")}>Offline Workspace</h2>
                        </div>

                        <div className="grid gap-4">
                            {privateResumes.length === 0 ? (
                                <div className="py-10 text-center text-slate-500 font-medium">All systems are live.</div>
                            ) : (
                                privateResumes.map((resume) => (
                                    <div
                                        key={resume.id}
                                        className={cn(
                                            "p-6 rounded-[2.5rem] border flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all",
                                            isDark ? "bg-white/5 border-white/5" : "bg-white border-slate-200"
                                        )}
                                    >
                                        <div className="flex items-center gap-6">
                                            <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center text-slate-400">
                                                <FileText className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <h3 className="font-black text-xl tracking-tight mb-1">{resume.title}</h3>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Modified {formatDistanceToNow(new Date(resume.updatedAt), { addSuffix: true })}</span>
                                                    <Badge variant="secondary" className="rounded-md text-[9px] uppercase font-black tracking-widest">{resume.template || "Standard"}</Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Link href={`/builder/${resume.id}`}>
                                                <button className={cn("h-14 px-6 rounded-2xl border font-black text-xs uppercase tracking-widest transition-all", isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-slate-50 border-slate-200 hover:bg-slate-100")}>Edit Draft</button>
                                            </Link>
                                            <button
                                                onClick={() => handleTogglePublic(resume)}
                                                disabled={togglingId === resume.id || publicResumes.length >= maxPublic}
                                                className={cn(
                                                    "h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all flex items-center gap-2",
                                                    publicResumes.length >= maxPublic
                                                        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                                        : "bg-emerald-600 text-white shadow-emerald-500/20 hover:scale-105 active:scale-95"
                                                )}
                                            >
                                                {togglingId === resume.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Deploy Now"}
                                            </button>
                                        </div>
                                    </div>
                                )
                                ))}
                        </div>
                    </div>

                    {/* Pro Upgrade Section */}
                    {!isPro && (
                        <div className="mt-12">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-12 rounded-[3.5rem] bg-indigo-600 text-white relative overflow-hidden shadow-[0_40px_100px_-20px_rgba(79,70,229,0.3)]"
                            >
                                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500 to-indigo-800" />
                                <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 blur-[100px] rounded-full" />
                                <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/10 blur-[80px] rounded-full" />

                                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                                    <div className="max-w-xl text-center lg:text-left">
                                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-md mb-8">
                                            <Sparkles className="w-4 h-4 text-amber-300" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Premium Exclusive</span>
                                        </div>
                                        <h3 className="text-4xl md:text-5xl font-black tracking-tight mb-6">Scale your <span className="text-amber-300">Influence.</span></h3>
                                        <div className="space-y-6 mb-8">
                                            <div className="flex gap-4">
                                                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                                                    <Globe className="w-5 h-5 text-amber-300" />
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-lg text-white leading-tight">3 Public Portfolios</h4>
                                                    <p className="text-white/70 font-medium text-sm">Share up to 3 different resumes</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-4">
                                                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                                                    <Sparkles className="w-5 h-5 text-amber-300" />
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-lg text-white leading-tight">Premium Templates</h4>
                                                    <p className="text-white/70 font-medium text-sm">Access all exclusive designs</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-4">
                                                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                                                    <Clock className="w-5 h-5 text-amber-300" />
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-lg text-white leading-tight">Priority Support</h4>
                                                    <p className="text-white/70 font-medium text-sm">Get help faster when you need it</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => setShowUpgradeModal(true)}
                                        className="px-12 py-6 rounded-3xl bg-white text-indigo-700 font-black text-xl uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all"
                                    >
                                        Upgrade to Pro
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </div>
            </div>

            <UpgradeModal
                open={showUpgradeModal}
                onOpenChange={setShowUpgradeModal}
            />
        </DashboardLayout>
    );
}
