import DashboardLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, FileText, MoreVertical, Copy, Trash2, PenLine, Eye, AlertCircle, Search, Globe, Link2, ExternalLink } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { UpgradeModal } from "@/components/UpgradeModal";
import { TemplateSelectionModal } from "@/components/TemplateSelectionModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface Resume {
    id: number;
    title: string;
    updatedAt: string;
    isPublic: boolean;
    data: any;
    userId: number;
    viewCount?: number;
}

export default function MyResumes() {
    const [searchQuery, setSearchQuery] = useState("");
    const { toast } = useToast();
    const [, setLocation] = useLocation();
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const { theme } = useTheme();
    const isDark = theme === "dark";

    // Fetch current user to get publicResumeId
    const { data: userData } = useQuery({
        queryKey: ["/api/auth/me", user?.id],
        queryFn: () => api.getCurrentUser(),
        enabled: !!user,
    });

    // Fetch resumes - scoped to current user to prevent cache sharing
    const { data: resumesData, isLoading } = useQuery({
        queryKey: ["/api/resumes", user?.id],
        queryFn: () => api.getResumes(),
        enabled: !!user,
    });

    const resumes = resumesData?.resumes || [];
    const publicResumeId = userData?.user?.publicResumeId;

    // Mutations
    const duplicateMutation = useMutation({
        mutationFn: (id: string) => api.duplicateResume(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/resumes", user?.id] });
            toast({ title: "Resume Duplicated", description: "You can now edit the copy." });
        },
        onError: () => toast({ title: "Error", description: "Failed to duplicate resume", variant: "destructive" }),
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => api.deleteResume(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/resumes", user?.id] });
            toast({ title: "Resume Deleted", description: "The resume has been removed." });
        },
        onError: () => toast({ title: "Error", description: "Failed to delete resume", variant: "destructive" }),
    });

    const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [resumeToDelete, setResumeToDelete] = useState<number | null>(null);

    const togglePublicMutation = useMutation({
        mutationFn: (id: string) => api.setPublicResume(id),
        onSuccess: (data: any) => {
            queryClient.invalidateQueries({ queryKey: ["/api/auth/me", user?.id] });
            queryClient.invalidateQueries({ queryKey: ["/api/resumes", user?.id] });
            if (data.isPublic) {
                toast({ title: "Portfolio is Live! 🎉", description: "Your portfolio is now publicly visible." });
            } else {
                toast({ title: "Portfolio is Private", description: "Your portfolio is no longer public." });
            }
        },
        onError: (error: any) => {
            const message = error?.message || "Failed to update portfolio";

            // Pro Limit: Show alert to unpublish
            if (error?.code === "PRO_LIMIT_REACHED") {
                toast({
                    title: "Limit Reached",
                    description: "You have 3 active portfolios. Unpublish one to make this one public.",
                    variant: "destructive"
                });
                return;
            }

            // Free Limit: Prompt upgrade
            if (message.includes("plan allows maximum") || message.includes("Upgrade to Pro") || message.includes("PLAN_LIMIT_REACHED")) {
                setShowUpgradeDialog(true);
            } else {
                toast({ title: "Error", description: message, variant: "destructive" });
            }
        },
    });

    const handleDuplicate = (id: number) => {
        duplicateMutation.mutate(id.toString());
    };

    const handleDelete = (id: number) => {
        setResumeToDelete(id);
    };

    const handleTogglePublic = (id: number) => {
        togglePublicMutation.mutate(id.toString());
    };

    const copyPublicLink = (resumeId: number) => {
        if (!userData?.user?.username) return;
        const url = `${window.location.origin}/p/${userData.user.username}/${resumeId}`;
        navigator.clipboard.writeText(url);
        toast({ title: "Link Copied! 🔗", description: "Your unique portfolio link is ready to share." });
    };

    const filteredResumes = resumes.filter((r: Resume) =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Helper to calculate completion based on filled sections
    const calculateCompletion = (content: any) => {
        if (!content) return 0;

        let totalFields = 0;
        let filledFields = 0;

        // Personal Info (6 fields)
        const personalInfo = content.personalInfo || {};
        const personalFields = ['fullName', 'role', 'email', 'phone', 'location', 'website'];
        personalFields.forEach(field => {
            totalFields++;
            if (personalInfo[field] && personalInfo[field].trim() !== '' &&
                personalInfo[field] !== 'Your Name' && personalInfo[field] !== 'Your Role') {
                filledFields++;
            }
        });

        // Summary
        totalFields++;
        if (content.summary && content.summary.trim() !== '' && content.summary !== 'Experienced software engineer...') {
            filledFields++;
        }

        // Experience
        totalFields++;
        if (content.experience && content.experience.length > 0 && content.experience[0]?.company) {
            filledFields++;
        }

        // Education
        totalFields++;
        if (content.education && content.education.length > 0 && content.education[0]?.school) {
            filledFields++;
        }

        // Skills
        totalFields++;
        if (content.skills && content.skills.length > 0) {
            filledFields++;
        }

        // Projects (optional)
        totalFields++;
        if (content.projects && content.projects.length > 0 && content.projects[0]?.name) {
            filledFields++;
        }

        // Languages (optional)
        totalFields++;
        if (content.languages && content.languages.length > 0 && content.languages[0]?.name) {
            filledFields++;
        }

        return Math.round((filledFields / totalFields) * 100);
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
                            <FileText className="w-3 h-3 fill-indigo-500" />
                            <span>Central Library</span>
                        </div>
                        <h1 className={cn(
                            "text-4xl md:text-5xl font-black tracking-tight leading-tight",
                            isDark ? "text-white" : "text-slate-900"
                        )}>
                            My <span className="text-indigo-600">Resumes</span>
                        </h1>
                    </motion.div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative group min-w-[240px]">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <Input
                                placeholder="Filter projects..."
                                className={cn(
                                    "pl-11 h-12 rounded-2xl border transition-all shadow-sm",
                                    isDark ? "bg-white/5 border-white/10 focus:bg-white/10" : "bg-white border-slate-200 focus:shadow-xl focus:shadow-indigo-500/5 focus:border-indigo-200"
                                )}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button
                            className="h-12 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95"
                            onClick={() => setShowTemplateModal(true)}
                        >
                            <Plus className="w-4 h-4 mr-2 stroke-[3px]" />
                            New Resume
                        </Button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                        <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 animate-pulse">Syncing Library...</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
                        {/* Forge New Card */}
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowTemplateModal(true)}
                            className={cn(
                                "relative min-h-[340px] rounded-[3rem] border-2 border-dashed flex flex-col items-center justify-center p-8 transition-all cursor-pointer group overflow-hidden",
                                isDark ? "bg-white/5 border-white/10 hover:border-indigo-500/50" : "bg-slate-50 border-slate-200 hover:border-indigo-400 hover:bg-white hover:shadow-2xl hover:shadow-indigo-500/10"
                            )}
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="w-20 h-20 rounded-[2rem] bg-indigo-600/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 relative z-10">
                                <Plus className="w-10 h-10 text-indigo-600 stroke-[3px]" />
                            </div>
                            <h3 className="text-xl font-black mb-2 relative z-10">Start Fresh</h3>
                            <p className="text-sm font-medium text-slate-500 text-center relative z-10">Select a premium template and begin your journey.</p>
                        </motion.div>

                        {/* Existing Resumes */}
                        <AnimatePresence mode="popLayout">
                            {filteredResumes.map((resume: Resume, index: number) => {
                                const completion = calculateCompletion(resume.data);
                                const isPublic = resume.isPublic;

                                return (
                                    <motion.div
                                        layout
                                        key={resume.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ delay: index * 0.05 }}
                                        className={cn(
                                            "relative flex flex-col rounded-[3rem] border group hover:scale-[1.02] transition-all duration-500 overflow-hidden min-h-[340px]",
                                            isPublic
                                                ? (isDark ? 'bg-white/5 border-emerald-500/30' : 'bg-emerald-50/30 border-emerald-200')
                                                : (isDark ? 'bg-white/5 border-white/5' : 'bg-white border-slate-200 hover:shadow-2xl hover:shadow-slate-500/10')
                                        )}
                                    >
                                        <div className="p-8 pb-4">
                                            <div className="flex items-start justify-between mb-8">
                                                <div className={cn(
                                                    "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6",
                                                    isPublic
                                                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20'
                                                        : 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-indigo-500/20'
                                                )}>
                                                    {isPublic ? (
                                                        <Globe className="w-7 h-7 text-white" />
                                                    ) : (
                                                        <FileText className="w-7 h-7 text-white" />
                                                    )}
                                                </div>

                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="w-10 h-10 rounded-xl hover:bg-white/10">
                                                            <MoreVertical className="w-5 h-5 text-slate-400" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="rounded-2xl p-2 border-white/10 backdrop-blur-xl">
                                                        <DropdownMenuItem onClick={() => setLocation(`/builder/${resume.id}`)} className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer">
                                                            <PenLine className="w-4 h-4 mr-3" /> Edit Draft
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleTogglePublic(resume.id)} className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer">
                                                            <Globe className="w-4 h-4 mr-3" /> {isPublic ? "Mark Private" : "Take Live"}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleDuplicate(resume.id)} className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer">
                                                            <Copy className="w-4 h-4 mr-3" /> Clone CV
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer text-rose-500 focus:text-rose-500 focus:bg-rose-500/10" onClick={() => handleDelete(resume.id)}>
                                                            <Trash2 className="w-4 h-4 mr-3" /> Shred
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>

                                            <div className="space-y-1 mb-8">
                                                <h3 className="text-2xl font-black tracking-tight line-clamp-1">{resume.title}</h3>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                        {formatDistanceToNow(new Date(resume.updatedAt), { addSuffix: true })}
                                                    </span>
                                                    {isPublic && (
                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[9px] font-black uppercase tracking-widest">
                                                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                                            Live
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <CardContent className="px-8 pb-8 flex-1 flex flex-col justify-end">
                                            <div className="flex items-center justify-between gap-6 p-6 rounded-[2rem] bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                                                <div className="relative w-16 h-16 flex-shrink-0">
                                                    <svg className="w-16 h-16 transform -rotate-90">
                                                        <circle
                                                            cx="32"
                                                            cy="32"
                                                            r="28"
                                                            fill="transparent"
                                                            stroke="currentColor"
                                                            strokeWidth="4"
                                                            className="text-slate-200 dark:text-white/5"
                                                        />
                                                        <circle
                                                            cx="32"
                                                            cy="32"
                                                            r="28"
                                                            fill="transparent"
                                                            stroke="currentColor"
                                                            strokeWidth="4"
                                                            strokeDasharray={175.93}
                                                            strokeDashoffset={175.93 - (completion / 100) * 175.93}
                                                            className={cn(
                                                                "transition-all duration-1000 ease-out",
                                                                completion === 100 ? "text-emerald-500" : "text-indigo-600"
                                                            )}
                                                            strokeLinecap="round"
                                                        />
                                                    </svg>
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <span className="text-sm font-black italic">{completion}%</span>
                                                    </div>
                                                </div>

                                                <div className="flex-1 space-y-1">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Integrity</span>
                                                    <p className="text-xs font-medium text-slate-400 leading-tight">
                                                        {completion < 40 ? "Needs more detail." : completion < 80 ? "Looking solid." : "Profile complete!"}
                                                    </p>
                                                </div>

                                                {isPublic && (
                                                    <div className="text-right">
                                                        <div className="flex items-center justify-end gap-1.5 text-emerald-600 mb-0.5">
                                                            <Eye className="w-4 h-4" />
                                                            <span className="font-black text-sm tracking-tight">{resume.viewCount || 0}</span>
                                                        </div>
                                                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Hits</span>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>

                                        <CardFooter className="px-8 pb-8 pt-0 flex gap-3">
                                            {isPublic ? (
                                                <>
                                                    <Button
                                                        className="flex-1 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95"
                                                        onClick={() => window.open(`/p/${userData?.user?.username}/${resume.id}`, '_blank')}
                                                    >
                                                        <ExternalLink className="w-4 h-4 mr-2 stroke-[3px]" />
                                                        Live Link
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        className="w-14 h-14 p-0 rounded-2xl border-indigo-200 hover:bg-indigo-50 text-indigo-600 transition-all active:scale-95"
                                                        onClick={() => copyPublicLink(resume.id)}
                                                    >
                                                        <Copy className="w-5 h-5 stroke-[2.5px]" />
                                                    </Button>
                                                </>
                                            ) : (
                                                <div className="flex-1 flex gap-3">
                                                    <Link href={`/builder/${resume.id}`} className="flex-1">
                                                        <Button className="w-full h-14 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-xs uppercase tracking-widest shadow-xl transition-all hover:scale-105 active:scale-95">
                                                            <PenLine className="w-4 h-4 mr-2 stroke-[3px]" />
                                                            Edit
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/builder/${resume.id}`} className="flex-none">
                                                        <Button variant="outline" className="h-14 px-6 rounded-2xl border-slate-200 font-black text-xs uppercase tracking-widest hover:bg-slate-50 active:scale-95">
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                </div>
                                            )}
                                        </CardFooter>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            <UpgradeModal
                open={showUpgradeDialog}
                onOpenChange={setShowUpgradeDialog}
                onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ["/api/auth/me", user?.id] });
                }}
            />

            <TemplateSelectionModal
                open={showTemplateModal}
                onOpenChange={setShowTemplateModal}
                onSelect={(templateName, color) => {
                    setLocation(`/builder/new?template=${templateName}&color=${encodeURIComponent(color)}`);
                }}
            />

            <ConfirmDialog
                open={!!resumeToDelete}
                onOpenChange={(open) => !open && setResumeToDelete(null)}
                title="Delete Resume?"
                description="This action cannot be undone. This resume will be permanently deleted."
                variant="destructive"
                actionLabel="Delete"
                onConfirm={() => {
                    if (resumeToDelete) {
                        deleteMutation.mutate(resumeToDelete.toString());
                        setResumeToDelete(null);
                    }
                }}
            />
        </DashboardLayout>
    );
}
