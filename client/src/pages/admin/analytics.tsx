import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Users, FileText, Eye, Download, Activity, BarChart3, PieChart as PieIcon, Target } from "lucide-react";
import { useState, useEffect } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Pie, PieChart, Cell, Area, AreaChart, CartesianGrid, Sector } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];

export default function AnalyticsPage() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeIndex, setActiveIndex] = useState(-1);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch("/api/admin/analytics", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const result = await res.json();
                setData(result.analytics);
            }
        } catch (error) {
            console.error("Failed to fetch analytics", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !data) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </AdminLayout>
        );
    }

    const metrics = [
        {
            title: "Total Impressions",
            value: data.totalViews?.toLocaleString() || "0",
            icon: Eye,
            color: "bg-indigo-600",
            shadow: "shadow-indigo-500/20",
        },
        {
            title: "Public Portfolios",
            value: data.totalPortfolios?.toString() || "0",
            icon: Target,
            color: "bg-emerald-500",
            shadow: "shadow-emerald-500/20",
        },
        {
            title: "Total Resumes",
            value: data.totalResumes?.toString() || "0",
            icon: FileText,
            color: "bg-purple-600",
            shadow: "shadow-purple-500/20",
        },
        {
            title: "Active Entities",
            value: data.dailyStats?.[data.dailyStats.length - 1]?.users || "0",
            icon: Users,
            color: "bg-orange-500",
            shadow: "shadow-orange-500/20",
        },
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
                            <span>Analytics</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight text-white">
                            Analytics <span className="text-indigo-600">Dashboard</span>
                        </h1>
                    </motion.div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {metrics.map((metric, idx) => (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            key={metric.title}
                            className="p-6 rounded-[2.5rem] bg-white/5 backdrop-blur-xl border border-white/10 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.5)] group hover:scale-105 transition-all duration-500"
                        >
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg transition-transform group-hover:rotate-6", metric.color, metric.shadow)}>
                                <metric.icon className="w-6 h-6" />
                            </div>
                            <div className="text-3xl font-black text-white leading-none">{metric.value}</div>
                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">{metric.title}</div>
                        </motion.div>
                    ))}
                </div>

                {/* Charts Row */}
                <div className="grid gap-12 lg:grid-cols-2">
                    {/* Activity Trend Area Chart */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Card className="rounded-[3rem] border border-white/10 bg-slate-900/40 backdrop-blur-2xl shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)] overflow-hidden group">
                            <div className="p-10 border-b border-white/10 flex items-center justify-between bg-white/5">
                                <div>
                                    <h3 className="text-lg font-black text-white leading-none">Activity Flux</h3>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">7-Day Entity Generation</p>
                                </div>
                                <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
                                    <TrendingUp className="w-5 h-5" />
                                </div>
                            </div>
                            <CardContent className="p-8">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={data.dailyStats}>
                                            <defs>
                                                <linearGradient id="colorResumes" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.05)" />
                                            <XAxis
                                                dataKey="date"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 900 }}
                                                dy={10}
                                            />
                                            <YAxis
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 900 }}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: "rgba(15, 23, 42, 0.95)",
                                                    backdropFilter: "blur(12px)",
                                                    borderRadius: "20px",
                                                    border: "1px solid rgba(255, 255, 255, 0.1)",
                                                    boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                                                    padding: '12px 16px'
                                                }}
                                                itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }}
                                                labelStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '4px', opacity: 0.8 }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="resumes"
                                                stroke="#6366f1"
                                                strokeWidth={4}
                                                fillOpacity={1}
                                                fill="url(#colorResumes)"
                                                animationDuration={2000}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Template Usage Pie Chart */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                    >
                        <Card className="rounded-[3rem] border border-white/10 bg-slate-900/40 backdrop-blur-2xl shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)] overflow-hidden group">
                            <div className="p-10 border-b border-white/10 flex items-center justify-between bg-white/5">
                                <div>
                                    <h3 className="text-lg font-black text-white leading-none">Architecture Mix</h3>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">Template Distribution Hub</p>
                                </div>
                                <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-lg shadow-purple-500/5">
                                    <PieIcon className="w-5 h-5" />
                                </div>
                            </div>
                            <CardContent className="p-8 pb-12">
                                <div className="h-[300px] w-full flex items-center justify-center">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                activeIndex={activeIndex}
                                                activeShape={(props: any) => (
                                                    <Sector
                                                        cx={props.cx}
                                                        cy={props.cy}
                                                        innerRadius={props.innerRadius}
                                                        outerRadius={props.outerRadius + 8}
                                                        startAngle={props.startAngle}
                                                        endAngle={props.endAngle}
                                                        fill={props.fill}
                                                        stroke="#fff"
                                                        strokeWidth={2}
                                                        className="drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                                                    />
                                                )}
                                                data={data.templateStats}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={80}
                                                outerRadius={110}
                                                paddingAngle={8}
                                                dataKey="count"
                                                onMouseEnter={(_, index) => setActiveIndex(index)}
                                                onMouseLeave={() => setActiveIndex(-1)}
                                                animationBegin={500}
                                                animationDuration={1500}
                                            >
                                                {data.templateStats.map((entry: any, index: number) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={COLORS[index % COLORS.length]}
                                                        strokeWidth={0}
                                                        className="hover:opacity-90 hover:filter hover:drop-shadow-[0_0_12px_rgba(99,102,241,0.5)] transition-all duration-300 cursor-pointer outline-none"
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: "rgba(15, 23, 42, 0.95)",
                                                    backdropFilter: "blur(12px)",
                                                    borderRadius: "20px",
                                                    border: "1px solid rgba(255, 255, 255, 0.1)",
                                                    boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                                                    padding: '12px 16px'
                                                }}
                                                itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }}
                                                labelStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '4px', opacity: 0.8 }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Top Performing Templates */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <Card className="rounded-[3rem] border border-white/10 bg-slate-900/40 backdrop-blur-2xl shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] overflow-hidden">
                        <div className="p-10 border-b border-white/10 bg-white/5">
                            <h3 className="text-lg font-black text-white leading-none">Elite Architectures</h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">Dominant Design Patterns</p>
                        </div>
                        <CardContent className="p-10">
                            <div className="grid gap-6">
                                {data.templateStats.slice(0, 5).map((template: any, i: number) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.7 + (i * 0.1) }}
                                        key={i}
                                        className="p-6 rounded-[2.5rem] bg-white/5 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-white/10 hover:shadow-2xl hover:shadow-indigo-500/20 transition-all duration-500 group"
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className={cn(
                                                "w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black shadow-lg transition-transform group-hover:rotate-6",
                                                i === 0 ? "bg-indigo-600 shadow-indigo-500/20" :
                                                    i === 1 ? "bg-purple-600 shadow-purple-500/20" :
                                                        "bg-slate-700 shadow-slate-900/40"
                                            )}>
                                                {i + 1}
                                            </div>
                                            <div>
                                                <p className="font-black text-white capitalize text-sm">{template.name}</p>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-0.5">{template.count} Indexings</p>
                                            </div>
                                        </div>
                                        <div className="flex-1 max-w-md w-full">
                                            <div className="flex items-center gap-4">
                                                <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden p-0.5">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${(template.count / data.totalResumes) * 100}%` }}
                                                        transition={{ duration: 1.5, delay: 1 }}
                                                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"
                                                    />
                                                </div>
                                                <span className="text-[10px] font-black text-indigo-400 w-10">
                                                    {Math.round((template.count / data.totalResumes) * 100)}%
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AdminLayout>
    );
}
