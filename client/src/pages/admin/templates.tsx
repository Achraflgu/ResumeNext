import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Eye, EyeOff, Crown, FileText, Activity, Layers, Zap, Unlock, ShieldAlert, Palette } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function TemplateManagement() {
    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch("/api/templates", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setTemplates(data.templates);
            }
        } catch (error) {
            console.error("Failed to fetch templates", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleTemplateStatus = async (id: string) => {
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch(`/api/templates/${id}/toggle`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setTemplates(templates.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t)));
                const template = templates.find(t => t.id === id);
                toast({
                    title: template?.isActive ? "Protocol Masked" : "Protocol Active",
                    description: `${template?.displayName || template?.name} visibility state has been toggled`
                });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Protocol Breach", description: "Failed to update template" });
        }
    };

    const toggleTemplatePro = async (id: string, currentPro: boolean) => {
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch(`/api/templates/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ isPro: !currentPro }),
            });
            if (res.ok) {
                setTemplates(templates.map((t) => (t.id === id ? { ...t, isPro: !currentPro } : t)));
                const template = templates.find(t => t.id === id);
                toast({
                    title: !currentPro ? "Elite Status Assigned" : "Public Status Assigned",
                    description: `${template?.displayName || template?.name} access level updated`,
                });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Protocol Breach", description: "Failed to update template" });
        }
    };

    // Stats
    const activeTemplates = templates.filter(t => t.isActive).length;
    const proTemplates = templates.filter(t => t.isPro).length;
    const freeTemplates = templates.filter(t => !t.isPro).length;

    const templateStats = [
        { label: "Total Artifacts", value: templates.length, icon: Layers, color: "bg-indigo-600", shadow: "shadow-indigo-500/20" },
        { label: "Active", value: activeTemplates, icon: Eye, color: "bg-emerald-500", shadow: "shadow-emerald-500/20" },
        { label: "Pro Templates", value: proTemplates, icon: Crown, color: "bg-amber-500", shadow: "shadow-amber-500/20" },
        { label: "Public Access", value: freeTemplates, icon: Unlock, color: "bg-blue-600", shadow: "shadow-blue-500/20" },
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
                            <Palette className="w-3 h-3 fill-indigo-600" />
                            <span>Templates Controles</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight text-white">
                            Templates <span className="text-indigo-600">Control</span>
                        </h1>
                    </motion.div>
                </div>

                {/* Stats Widgets */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {templateStats.map((stat, idx) => (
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

                {/* Templates Grid */}
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                        {loading ? (
                            <div className="col-span-full py-20 flex justify-center">
                                <Activity className="w-12 h-12 text-indigo-500 animate-spin" />
                            </div>
                        ) : templates.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="col-span-full py-20 text-center"
                            >
                                <Layers className="h-16 w-16 mx-auto mb-6 text-slate-200 animate-pulse" />
                                <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">No Design Artifacts Detected</p>
                            </motion.div>
                        ) : (
                            templates.map((template, idx) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.5, delay: idx * 0.05 }}
                                    key={template.id}
                                >
                                    <div className={cn(
                                        "group relative overflow-hidden p-6 rounded-[2.5rem] bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.5)] hover:bg-white/5 transition-all duration-500",
                                        !template.isActive && "opacity-60 grayscale-[0.3]"
                                    )}>
                                        {/* Status Header */}
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-black shadow-lg transition-transform group-hover:rotate-6",
                                                    template.isActive ? "bg-indigo-600 shadow-indigo-500/20" : "bg-slate-700"
                                                )}>
                                                    {(template.displayName || template.name)?.[0]?.toUpperCase() || "T"}
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-black text-white group-hover:text-indigo-400 transition-colors uppercase tracking-tight">
                                                        {template.displayName || template.name}
                                                    </h3>
                                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-0.5">
                                                        {template.category} Sector
                                                    </p>
                                                </div>
                                            </div>
                                            {template.isPro && (
                                                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg shadow-orange-500/20">
                                                    Elite
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Controls Area */}
                                        <div className="space-y-4">
                                            {/* Visibility Toggle */}
                                            <div className="p-4 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between group-hover:bg-white/5 transition-all">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "w-8 h-8 rounded-xl flex items-center justify-center transition-colors shadow-sm border border-white/5",
                                                        template.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-slate-500"
                                                    )}>
                                                        {template.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Visibility</span>
                                                </div>
                                                <Switch
                                                    checked={template.isActive}
                                                    onCheckedChange={() => toggleTemplateStatus(template.id)}
                                                    className="data-[state=checked]:bg-emerald-500 shadow-lg shadow-emerald-500/10"
                                                />
                                            </div>

                                            {/* Pro Toggle */}
                                            <div className="p-4 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between group-hover:bg-white/5 transition-all">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "w-8 h-8 rounded-xl flex items-center justify-center transition-colors shadow-sm border border-white/5",
                                                        template.isPro ? "bg-amber-500/10 text-amber-400" : "bg-white/5 text-slate-500"
                                                    )}>
                                                        <Crown className="w-4 h-4" />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Pro</span>
                                                </div>
                                                <Switch
                                                    checked={template.isPro}
                                                    onCheckedChange={() => toggleTemplatePro(template.id, template.isPro)}
                                                    className="data-[state=checked]:bg-amber-500 shadow-lg shadow-amber-500/10"
                                                />
                                            </div>
                                        </div>

                                        {/* Footer Decorative */}
                                        <div className="mt-6 flex items-center justify-between px-2">
                                            <div className="flex gap-1">
                                                {[1, 2, 3].map(i => (
                                                    <div key={i} className="w-1 h-1 rounded-full bg-white/10 group-hover:bg-indigo-400 transition-colors" />
                                                ))}
                                            </div>
                                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em]">Template</span>
                                        </div>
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
