
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import AdminLayout from "@/components/AdminLayout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Mail, Reply, Calendar } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function SupportPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const { data, isLoading } = useQuery({
        queryKey: ["/api/admin/support"],
        queryFn: () => api.getSupportMessages()
    });

    const messages = data?.messages || [];

    const filteredMessages = messages.filter((msg: any) =>
        msg.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        msg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        msg.message.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleReply = (email: string, subject: string) => {
        window.location.href = `mailto:${email}?subject=Re: ${subject}`;
    };

    return (
        <AdminLayout>
            <div className="space-y-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 font-black text-[10px] uppercase tracking-widest mb-4">
                        <Mail className="w-3 h-3 fill-indigo-600" />
                        <span>Inbox</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight text-white mb-4">
                        Support <span className="text-indigo-600">Requests</span>
                    </h1>
                    <p className="text-slate-400 max-w-2xl text-lg">
                        Manage user inquiries and respond directly via email integration.
                    </p>
                </motion.div>

                {/* Search & Filter Bar */}
                <Card className="border-white/10 bg-slate-900/40 backdrop-blur-xl shadow-2xl rounded-[2rem] overflow-hidden">
                    <div className="p-2 flex items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-indigo-500 transition-colors" />
                            <Input
                                placeholder="Search by subject, email, or content..."
                                className="w-full pl-12 h-14 bg-transparent border-none text-white placeholder:text-slate-500 focus-visible:ring-0 text-base"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </Card>

                {/* Content Area */}
                {isLoading ? (
                    <div className="grid gap-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-32 bg-slate-900/40 rounded-[2rem] animate-pulse border border-white/5" />
                        ))}
                    </div>
                ) : filteredMessages.length === 0 ? (
                    <div className="text-center py-32 bg-slate-900/20 rounded-[3rem] border border-dashed border-white/10">
                        <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Mail className="w-10 h-10 text-slate-600" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No messages found</h3>
                        <p className="text-slate-500 max-w-sm mx-auto">Your support inbox is completely empty. Time to relax!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredMessages.map((msg: any, i: number) => (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                key={msg.id}
                            >
                                <div className="group relative p-6 sm:p-8 rounded-[2.5rem] bg-slate-900/40 border border-white/10 hover:bg-slate-800/40 hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300">
                                    <div className="flex flex-col xl:flex-row gap-6 xl:items-start justify-between">

                                        {/* Left Side: Status & Content */}
                                        <div className="flex-1 space-y-4">
                                            <div className="flex items-center gap-3">
                                                <Badge
                                                    className={cn(
                                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-0",
                                                        msg.status === 'new'
                                                            ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                                                            : "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                                    )}
                                                >
                                                    {msg.status}
                                                </Badge>
                                                <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    {format(new Date(msg.createdAt), "MMM d, yyyy • h:mm a")}
                                                </span>
                                            </div>

                                            <div>
                                                <h3 className="text-xl font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">
                                                    {msg.subject}
                                                </h3>
                                                <div className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-4">
                                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] text-white font-bold">
                                                        {msg.email.charAt(0).toUpperCase()}
                                                    </div>
                                                    {msg.email}
                                                </div>
                                                <p className="text-slate-300 bg-black/20 p-5 rounded-2xl text-sm leading-relaxed border border-white/5 group-hover:border-white/10 transition-colors">
                                                    {msg.message}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Right Side: Actions */}
                                        <div className="flex flex-row xl:flex-col items-center xl:items-end gap-3 pt-2">
                                            <Button
                                                onClick={() => handleReply(msg.email, msg.subject)}
                                                size="lg"
                                                className="bg-white text-slate-900 hover:bg-indigo-50 hover:text-indigo-900 font-bold rounded-2xl shadow-xl shadow-black/10 transition-all active:scale-95"
                                            >
                                                <Reply className="w-4 h-4 mr-2" />
                                                Reply via Email
                                            </Button>

                                            {msg.userId && (
                                                <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-xs font-medium text-slate-400">
                                                    Linked Account
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
