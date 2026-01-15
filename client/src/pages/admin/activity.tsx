import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import AdminLayout from "@/components/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Search, Activity, User, Filter } from "lucide-react";
import { useState, useMemo } from "react";
import { format } from "date-fns";

export default function ActivityStreamPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [eventFilter, setEventFilter] = useState("all");

    const { data, isLoading } = useQuery({
        queryKey: ["/api/admin/activity"],
        queryFn: () => api.getActivityLogs()
    });

    const logs = data?.logs || [];

    // Extract unique event types for the filter dropdown
    const eventTypes = useMemo(() => {
        const events = new Set(logs.map((log: any) => log.event));
        return Array.from(events) as string[];
    }, [logs]);

    const filteredLogs = logs.filter((log: any) => {
        const matchesSearch =
            log.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.userId?.email && log.userId.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (log.userId?.username && log.userId.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (typeof log.userId === 'string' && log.userId.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (log.metadata && JSON.stringify(log.metadata).toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesEvent = eventFilter === "all" || log.event === eventFilter;

        return matchesSearch && matchesEvent;
    });

    return (
        <AdminLayout>
            <div className="space-y-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-black text-[10px] uppercase tracking-widest mb-4">
                        <Activity className="w-3 h-3 fill-emerald-500" />
                        <span>Live Feed</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight text-white mb-4">
                        Activity <span className="text-emerald-500">Stream</span>
                    </h1>
                    <p className="text-slate-400 max-w-2xl text-lg">
                        Real-time system telemetry, user events, and security logs.
                    </p>
                </motion.div>

                {/* Search & Filter Bar */}
                <div className="flex flex-col md:flex-row gap-4">
                    <Card className="flex-1 border-white/10 bg-slate-900/40 backdrop-blur-xl shadow-2xl rounded-[2rem] overflow-hidden">
                        <div className="p-2 flex items-center">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-500 transition-colors" />
                                <Input
                                    placeholder="Search by user, event, or metadata..."
                                    className="w-full pl-12 h-14 bg-transparent border-none text-white placeholder:text-slate-500 focus-visible:ring-0 text-base"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </Card>

                    <Card className="w-full md:w-[240px] border-white/10 bg-slate-900/40 backdrop-blur-xl shadow-2xl rounded-[2rem] overflow-hidden">
                        <div className="p-2 h-full flex items-center">
                            <Select value={eventFilter} onValueChange={setEventFilter}>
                                <SelectTrigger className="w-full h-14 border-none bg-transparent text-white focus:ring-0 text-base">
                                    <div className="flex items-center gap-2">
                                        <Filter className="w-4 h-4 text-emerald-500" />
                                        <SelectValue placeholder="Filter by Event" />
                                    </div>
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-white/10 text-white rounded-xl">
                                    <SelectItem value="all">All Events</SelectItem>
                                    {eventTypes.map((event) => (
                                        <SelectItem key={event} value={event}>
                                            {event}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </Card>
                </div>

                {/* Activity Timeline */}
                {isLoading ? (
                    <div className="grid gap-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="h-24 bg-slate-900/40 rounded-[2rem] animate-pulse border border-white/5" />
                        ))}
                    </div>
                ) : filteredLogs.length === 0 ? (
                    <div className="text-center py-32 bg-slate-900/20 rounded-[3rem] border border-dashed border-white/10">
                        <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Activity className="w-10 h-10 text-slate-600" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No activity detected</h3>
                        <p className="text-slate-500 mx-auto">The system logs are silent.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="relative">
                            {/* Timeline line */}
                            <div className="absolute left-[27px] top-8 bottom-8 w-[2px] bg-gradient-to-b from-white/10 via-white/5 to-transparent hidden sm:block" />

                            <div className="space-y-6">
                                {filteredLogs.map((log: any, i: number) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.03 }}
                                        key={log.id}
                                        className="relative pl-0 sm:pl-16 group"
                                    >
                                        {/* Timeline Dot */}
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-4 border-slate-950 bg-slate-800 group-hover:bg-emerald-500 group-hover:scale-125 transition-all duration-300 z-10 hidden sm:block shadow-lg shadow-black/50" />

                                        <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-[2rem] bg-slate-900/40 border border-white/5 hover:bg-slate-800/60 hover:border-white/10 transition-all duration-300 hover:shadow-2xl hover:shadow-black/20">
                                            {/* Timestamp */}
                                            <div className="min-w-[120px] text-center sm:text-left">
                                                <div className="text-sm font-bold text-white">
                                                    {format(new Date(log.timestamp), "h:mm a")}
                                                </div>
                                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-1">
                                                    {format(new Date(log.timestamp), "MMM d")}
                                                </div>
                                            </div>

                                            {/* Event Details */}
                                            <div className="flex-1 w-full text-center sm:text-left">
                                                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 mb-2">
                                                    <Badge
                                                        variant="outline"
                                                        className="border-white/10 text-emerald-400 bg-emerald-500/10 font-mono text-[10px] uppercase tracking-wider px-3 py-1"
                                                    >
                                                        {log.event}
                                                    </Badge>
                                                    {log.userId && (
                                                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-white/5 text-slate-300 font-medium group/user transition-all hover:bg-slate-700/80 hover:border-white/10">
                                                            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-[10px] text-white font-bold shadow-lg shadow-emerald-500/20">
                                                                {log.userId?.email?.charAt(0).toUpperCase() || <User className="w-3 h-3" />}
                                                            </div>
                                                            <span
                                                                className="text-xs font-mono tracking-tight"
                                                                title={typeof log.userId === 'object' ? log.userId._id : log.userId}
                                                            >
                                                                {log.userId?.email || log.userId?.username || (typeof log.userId === 'string' ? `${log.userId.substring(0, 8)}...` : 'Unknown User')}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {log.metadata && Object.keys(log.metadata).length > 0 && (
                                                    <div className="mt-3 text-xs font-mono text-slate-400 bg-black/30 p-4 rounded-xl border border-white/5 overflow-x-auto w-full text-left">
                                                        <pre className="whitespace-pre-wrap">{JSON.stringify(log.metadata, null, 2)}</pre>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
