import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, TrendingUp, Activity, ArrowUp, ArrowDown, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar, BarChart } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatDistanceToNow, format, subDays } from "date-fns";

interface RecentActivity {
    user: string;
    action: string;
    time: string;
    type: string;
}

export default function AdminOverview() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeUsers: 0,
        totalResumes: 0,
        totalPortfolios: 0,
        totalViews: 0,
    });
    const [templateData, setTemplateData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activityData, setActivityData] = useState<any[]>([]);
    const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem("auth_token");
            const headers = { Authorization: `Bearer ${token}` };

            const [usersRes, analyticsRes] = await Promise.all([
                fetch("/api/admin/users", { headers }),
                fetch("/api/admin/analytics", { headers }),
            ]);

            if (usersRes.ok && analyticsRes.ok) {
                const usersData = await usersRes.json();
                const analyticsData = await analyticsRes.json();
                const users = usersData.users || [];
                const analytics = analyticsData.analytics || {};

                setStats({
                    totalUsers: users.length,
                    activeUsers: users.filter((u: any) => u.plan === "pro").length,
                    totalResumes: analytics.totalResumes || 0,
                    totalPortfolios: analytics.totalPortfolios || 0,
                    totalViews: analytics.totalViews || 0,
                });

                setTemplateData(analytics.templateStats || []);

                // Generate user activity chart data from real user signups
                const dailyStats = analytics.dailyStats || [];
                const last7Days = [];
                for (let i = 6; i >= 0; i--) {
                    const date = subDays(new Date(), i);
                    const dateStr = format(date, "MMM d");
                    const dayStart = new Date(date);
                    dayStart.setHours(0, 0, 0, 0);
                    const dayEnd = new Date(date);
                    dayEnd.setHours(23, 59, 59, 999);

                    const usersOnDay = users.filter((u: any) => {
                        const created = new Date(u.createdAt);
                        return created >= dayStart && created <= dayEnd;
                    }).length;

                    // Find matching daily stats from backend
                    const matchingStats = dailyStats.find((s: any) => s.date === dateStr);

                    last7Days.push({
                        date: dateStr,
                        users: usersOnDay,
                        resumes: matchingStats?.resumes || 0,
                        portfolios: matchingStats?.portfolios || 0,
                    });
                }
                setActivityData(last7Days);

                // Generate recent activities from real users
                const sortedUsers = [...users].sort((a: any, b: any) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );

                const activities: RecentActivity[] = sortedUsers.slice(0, 5).map((u: any) => ({
                    user: u.email,
                    action: u.plan === "pro" ? "Upgraded to Pro" : "Created new account",
                    time: formatDistanceToNow(new Date(u.createdAt), { addSuffix: true }),
                    type: u.plan === "pro" ? "upgrade" : "signup",
                }));
                setRecentActivities(activities);
            }
        } catch (error) {
            console.error("Failed to fetch stats", error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: Users,
            color: "from-indigo-600 to-blue-600",
            shadow: "shadow-indigo-500/20",
        },
        {
            title: "Total Views",
            value: stats.totalViews.toLocaleString(),
            icon: Eye,
            color: "from-emerald-500 to-teal-600",
            shadow: "shadow-emerald-500/20",
        },
        {
            title: "Total Resumes",
            value: stats.totalResumes,
            icon: FileText,
            color: "from-purple-600 to-pink-600",
            shadow: "shadow-purple-500/20",
        },
        {
            title: "Public Portfolios",
            value: stats.totalPortfolios,
            icon: TrendingUp,
            color: "from-orange-500 to-amber-600",
            shadow: "shadow-orange-500/20",
        },
    ];

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="space-y-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 font-black text-[10px] uppercase tracking-widest mb-4">
                        <Activity className="w-3 h-3 fill-indigo-600" />
                        <span>Overview</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight text-white">
                        Operational <span className="text-indigo-600">Overview</span>
                    </h1>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                key={index}
                            >
                                <Card className="relative overflow-hidden border border-white/10 bg-slate-900/40 backdrop-blur-xl shadow-[0_12px_24px_-8px_rgba(0,0,0,0.5)] group hover:scale-[1.02] transition-all duration-500 rounded-[2.5rem]">
                                    <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500", stat.color)} />
                                    <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
                                        <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            {stat.title}
                                        </CardTitle>
                                        <div className={cn("p-3 rounded-2xl bg-gradient-to-br shadow-lg transition-transform group-hover:rotate-6", stat.color, stat.shadow)}>
                                            <Icon className="h-5 w-5 text-white" />
                                        </div>
                                    </CardHeader>
                                    <CardContent className="relative z-10">
                                        <div className="text-4xl font-black text-white tracking-tight">{stat.value}</div>
                                        <div className="mt-2 flex items-center gap-1.5 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            Live
                                        </div>
                                    </CardContent>
                                    {/* Bottom decorative bar */}
                                    <div className={cn("absolute bottom-0 left-0 h-1 bg-gradient-to-r w-0 group-hover:w-full transition-all duration-700", stat.color)} />
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>

                <div className="grid gap-12 md:grid-cols-2">
                    {/* Template Distribution */}
                    <Card className="shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)] border border-white/10 bg-slate-900/40 backdrop-blur-2xl rounded-[3rem] overflow-hidden group">
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-xl font-black text-white">Template Frequency</CardTitle>
                            <p className="text-sm font-medium text-slate-400 mt-1">Global ecosystem utilization</p>
                        </CardHeader>
                        <CardContent className="p-8 pt-0">
                            <ResponsiveContainer width="100%" height={350}>
                                <BarChart data={templateData} layout="vertical" margin={{ left: 20, right: 20, top: 20, bottom: 20 }}>
                                    <XAxis type="number" hide />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        stroke="#94a3b8"
                                        fontSize={10}
                                        fontWeight={900}
                                        width={100}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
                                        contentStyle={{
                                            backgroundColor: "rgba(15, 23, 42, 0.95)",
                                            backdropFilter: "blur(12px)",
                                            border: "1px solid rgba(255, 255, 255, 0.1)",
                                            borderRadius: "20px",
                                            boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                                            padding: "12px 16px",
                                        }}
                                        itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                        labelStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '4px' }}
                                    />
                                    <Bar
                                        dataKey="count"
                                        fill="url(#barGradient)"
                                        radius={[0, 12, 12, 0]}
                                        barSize={24}
                                        activeBar={{ fill: 'url(#barGradientHover)', stroke: '#fff', strokeWidth: 2 }}
                                        className="transition-all duration-300 cursor-pointer"
                                    />
                                    <defs>
                                        <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#6366f1" />
                                            <stop offset="100%" stopColor="#8b5cf6" />
                                        </linearGradient>
                                        <linearGradient id="barGradientHover" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#8183f4" />
                                            <stop offset="100%" stopColor="#a78bfa" />
                                        </linearGradient>
                                    </defs>
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Content Creation Overview */}
                    <Card className="shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)] border border-white/10 bg-slate-900/40 backdrop-blur-2xl rounded-[3rem] overflow-hidden group">
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-xl font-black text-white">Creation Velocity</CardTitle>
                            <p className="text-sm font-medium text-slate-400 mt-1">Content genesis (Rolling 7D)</p>
                        </CardHeader>
                        <CardContent className="p-8 pt-0">
                            <ResponsiveContainer width="100%" height={350}>
                                <AreaChart data={activityData} margin={{ left: 0, right: 0, top: 20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorResumes" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorPortfolios" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis
                                        dataKey="date"
                                        stroke="#cbd5e1"
                                        fontSize={10}
                                        fontWeight={900}
                                        axisLine={false}
                                        tickLine={false}
                                        dy={10}
                                    />
                                    <YAxis hide />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "rgba(15, 23, 42, 0.95)",
                                            backdropFilter: "blur(12px)",
                                            border: "1px solid rgba(255, 255, 255, 0.1)",
                                            borderRadius: "20px",
                                            boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                                            padding: "12px 16px",
                                        }}
                                        itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                        labelStyle={{ color: '#fff', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '4px', opacity: 0.8 }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="resumes"
                                        stroke="#8b5cf6"
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorResumes)"
                                        animationDuration={2000}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="portfolios"
                                        stroke="#ec4899"
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorPortfolios)"
                                        animationDuration={2500}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Activity */}
                <Card className="shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)] border border-white/10 bg-slate-900/40 backdrop-blur-2xl rounded-[3rem] overflow-hidden">
                    <CardHeader className="p-10">
                        <CardTitle className="text-xl font-black text-white">Activity Stream</CardTitle>
                        <p className="text-sm font-medium text-slate-400 mt-1">Real-time ecosystem events</p>
                    </CardHeader>
                    <CardContent className="p-10 pt-0">
                        <div className="space-y-6">
                            {recentActivities.length > 0 ? recentActivities.map((activity, i) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    key={i}
                                    className="flex items-center gap-6 p-6 rounded-[2.5rem] bg-white/5 border border-white/10 hover:bg-white/10 hover:shadow-2xl hover:shadow-indigo-500/20 transition-all duration-500 group"
                                >
                                    <div className={cn(
                                        "w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3",
                                        activity.type === "upgrade" ? "bg-emerald-500 text-white shadow-emerald-500/20" :
                                            activity.type === "signup" ? "bg-indigo-500 text-white shadow-indigo-500/20" :
                                                "bg-slate-800 text-slate-400 shadow-slate-100"
                                    )}>
                                        {activity.type === "upgrade" ? <TrendingUp className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-black text-white truncate">{activity.user}</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">{activity.action}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">{activity.time}</span>
                                    </div>
                                </motion.div>
                            )) : (
                                <p className="text-sm text-slate-400 text-center py-10 font-black uppercase tracking-widest">No signals detected</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
