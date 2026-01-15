import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Search, MoreVertical, Mail, Shield, Trash2, Crown, User as UserIcon, Filter, ExternalLink, Activity, Users } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function UserManagement() {
    const [users, setUsers] = useState<any[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterRole, setFilterRole] = useState<string>("all");
    const [filterPlan, setFilterPlan] = useState<string>("all");
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [confirmAction, setConfirmAction] = useState<{
        type: 'delete' | 'role' | 'plan';
        user: any;
        payload?: any;
    } | null>(null);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        filterUsers();
    }, [users, searchQuery, filterRole, filterPlan]);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch("/api/admin/users", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setUsers(data.users);
            }
        } catch (error) {
            console.error("Failed to fetch users", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to load users" });
        } finally {
            setLoading(false);
        }
    };

    const filterUsers = () => {
        let filtered = [...users];

        if (searchQuery) {
            filtered = filtered.filter(
                (u) =>
                    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    u.username?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        if (filterRole !== "all") filtered = filtered.filter((u) => u.role === filterRole);
        if (filterPlan !== "all") filtered = filtered.filter((u) => u.plan === filterPlan);

        setFilteredUsers(filtered);
    };

    const updateUserRole = async (userId: string, newRole: string) => {
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch(`/api/admin/users/${userId}/role`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ role: newRole }),
            });

            if (res.ok) {
                setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
                toast({ title: "Success", description: `User role updated to ${newRole}` });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update user role" });
        }
    };

    const updateUserPlan = async (userId: string, newPlan: string) => {
        try {
            const token = localStorage.getItem("auth_token");
            const res = await fetch(`/api/admin/users/${userId}/role`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ plan: newPlan }),
            });

            if (res.ok) {
                setUsers(users.map((u) => (u.id === userId ? { ...u, plan: newPlan } : u)));
                toast({ title: "Success", description: `User plan updated to ${newPlan}` });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update user plan" });
        }
    };

    const handleDeleteUser = (user: any) => {
        setUsers(users.filter((u) => u.id !== user.id));
        toast({ title: "User Deleted", description: "User has been removed from the system" });
        setConfirmAction(null);
    };

    const handleConfirmAction = () => {
        if (!confirmAction) return;
        const { type, user, payload } = confirmAction;

        if (type === 'delete') handleDeleteUser(user);
        if (type === 'role') updateUserRole(user.id, payload);
        if (type === 'plan') updateUserPlan(user.id, payload);
        setConfirmAction(null);
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </AdminLayout>
        );
    }

    const userStats = [
        { label: "Total Users", value: users.length, icon: Users, color: "bg-indigo-600", shadow: "shadow-indigo-500/20" },
        { label: "Pro Elite", value: users.filter(u => u.plan === "pro").length, icon: Crown, color: "bg-emerald-500", shadow: "shadow-emerald-500/20" },
        { label: "Admins", value: users.filter(u => u.role === "admin").length, icon: Shield, color: "bg-purple-600", shadow: "shadow-purple-500/20" },
        { label: "Free Tier", value: users.filter(u => u.plan === "free").length, icon: UserIcon, color: "bg-orange-500", shadow: "shadow-orange-500/20" },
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
                            <span>Users</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight text-white">
                            User <span className="text-indigo-600">Control</span>
                        </h1>
                    </motion.div>

                    <div className="flex gap-4">
                        <Badge variant="outline" className="px-6 py-3 rounded-2xl border-white/10 bg-indigo-500/10 text-indigo-400 font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-500/5 backdrop-blur-md animate-pulse">
                            {filteredUsers.length} Targets Active
                        </Badge>
                    </div>
                </div>

                {/* Stats Widgets */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {userStats.map((stat, idx) => (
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

                {/* Search & Filters */}
                <div className="p-4 rounded-[2.5rem] bg-white/5 backdrop-blur-xl border border-white/10 flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1 group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-0 group-focus-within:opacity-20 transition duration-500" />
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            <Input
                                placeholder="Filter users by email, name, or handle..."
                                className="pl-11 h-14 bg-slate-900/40 border-white/10 rounded-2xl text-white placeholder:text-slate-500 focus:border-indigo-500/50 transition-all font-medium shadow-inner"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="h-14 px-6 rounded-2xl gap-3 border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 font-bold backdrop-blur-md transition-all">
                                    <Shield className="h-4 w-4" />
                                    <span>{filterRole === "all" ? "All Roles" : filterRole}</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-2xl border-white/10 bg-slate-900/90 backdrop-blur-xl shadow-2xl p-2 min-w-[160px] text-white">
                                <DropdownMenuItem className="rounded-xl py-2 font-bold text-xs uppercase hover:bg-white/10" onClick={() => setFilterRole("all")}>All Roles</DropdownMenuItem>
                                <DropdownMenuItem className="rounded-xl py-2 font-bold text-xs uppercase hover:bg-white/10" onClick={() => setFilterRole("user")}>Standard User</DropdownMenuItem>
                                <DropdownMenuItem className="rounded-xl py-2 font-bold text-xs uppercase text-indigo-400 hover:bg-white/10" onClick={() => setFilterRole("admin")}>Administrator</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="h-14 px-6 rounded-2xl gap-3 border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 font-bold backdrop-blur-md transition-all">
                                    <Crown className="h-4 w-4" />
                                    <span>{filterPlan === "all" ? "All Plans" : filterPlan}</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-2xl border-white/10 bg-slate-900/90 backdrop-blur-xl shadow-2xl p-2 min-w-[160px] text-white">
                                <DropdownMenuItem className="rounded-xl py-2 font-bold text-xs uppercase hover:bg-white/10" onClick={() => setFilterPlan("all")}>All Plans</DropdownMenuItem>
                                <DropdownMenuItem className="rounded-xl py-2 font-bold text-xs uppercase hover:bg-white/10" onClick={() => setFilterPlan("free")}>Free Member</DropdownMenuItem>
                                <DropdownMenuItem className="rounded-xl py-2 font-bold text-xs uppercase text-emerald-400 hover:bg-white/10" onClick={() => setFilterPlan("pro")}>Pro Legend</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                        {filteredUsers.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="py-20 text-center"
                            >
                                <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">No Users Detected</p>
                            </motion.div>
                        ) : (
                            filteredUsers.map((user, idx) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.5, delay: idx * 0.03 }}
                                    key={user.id}
                                >
                                    <div className={cn(
                                        "group relative overflow-hidden p-6 rounded-[2.5rem] bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-[0_12px_24px_-8px_rgba(0,0,0,0.5)] hover:bg-white/5 transition-all duration-500",
                                        "before:absolute before:inset-0 before:bg-gradient-to-br before:from-indigo-500/0 before:to-purple-500/0 hover:before:from-indigo-500/[0.05] hover:before:to-purple-500/[0.05] before:transition-all before:duration-500"
                                    )}>
                                        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                                            <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-600 flex items-center justify-center text-white text-xl font-black shadow-lg shadow-indigo-500/30 group-hover:rotate-3 transition-transform">
                                                {(user.name || user.username)?.[0]?.toUpperCase() || "U"}
                                            </div>

                                            <div className="flex-1 text-center md:text-left">
                                                <div className="flex items-center gap-2 justify-center md:justify-start">
                                                    <h3 className="text-lg font-black text-white leading-none">{user.name || user.username}</h3>
                                                    {user.role === "admin" && <Shield className="w-4 h-4 text-indigo-400 fill-indigo-400/10" />}
                                                    {user.plan === "pro" && <Crown className="w-4 h-4 text-emerald-400 fill-emerald-400/10" />}
                                                </div>
                                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">@{user.username}</div>
                                            </div>

                                            <div className="hidden lg:block h-8 w-px bg-white/10 mx-4" />

                                            <div className="flex flex-col gap-1 items-center md:items-start min-w-[200px]">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                                                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                                                    {user.email}
                                                </div>
                                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Verified Entity</div>
                                            </div>

                                            <div className="flex gap-4">
                                                <Badge className={cn(
                                                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5",
                                                    user.role === "admin" ? "bg-purple-500/10 text-purple-400" : "bg-white/5 text-slate-400"
                                                )}>
                                                    {user.role}
                                                </Badge>
                                                <Badge className={cn(
                                                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5",
                                                    user.plan === "pro" ? "bg-emerald-500/10 text-emerald-400 shadow-sm" : "bg-white/5 text-slate-400"
                                                )}>
                                                    {user.plan}
                                                </Badge>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="w-12 h-12 rounded-2xl hover:bg-white/10 transition-all border border-white/0 hover:border-white/10">
                                                            <MoreVertical className="h-5 w-5 text-slate-500" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="rounded-2xl border-white/10 bg-slate-900/95 backdrop-blur-xl shadow-2xl p-2 min-w-[200px] text-white">
                                                        <DropdownMenuItem
                                                            className="rounded-xl py-3 font-bold text-[10px] uppercase tracking-widest cursor-pointer hover:bg-white/10"
                                                            onClick={() => setConfirmAction({
                                                                type: 'role',
                                                                user,
                                                                payload: user.role === "admin" ? "user" : "admin"
                                                            })}
                                                        >
                                                            <Shield className="w-4 h-4 mr-2" />
                                                            {user.role === "admin" ? "Revoke Access" : "Promote to Admin"}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="rounded-xl py-3 font-bold text-[10px] uppercase tracking-widest cursor-pointer hover:bg-white/10"
                                                            onClick={() => setConfirmAction({
                                                                type: 'plan',
                                                                user,
                                                                payload: user.plan === "pro" ? "free" : "pro"
                                                            })}
                                                        >
                                                            <Crown className="w-4 h-4 mr-2" />
                                                            {user.plan === "pro" ? "Downgrade Access" : "Grant Pro Benefits"}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator className="my-2 bg-white/5" />
                                                        <DropdownMenuItem
                                                            className="rounded-xl py-3 font-bold text-[10px] uppercase tracking-widest text-red-400 focus:text-red-300 focus:bg-red-500/10 cursor-pointer"
                                                            onClick={() => setConfirmAction({ type: 'delete', user })}
                                                        >
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Terminate Session
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Confirmation Dialog */}
            <ConfirmDialog
                open={!!confirmAction}
                onOpenChange={(open) => !open && setConfirmAction(null)}
                title={
                    confirmAction?.type === 'delete' ? "Terminate User?" :
                        confirmAction?.type === 'role' ? "Update Permissions?" :
                            "Modify Subscription?"
                }
                description={
                    confirmAction?.type === 'delete' ? `Irreversibly remove ${confirmAction?.user?.username} from the system.` :
                        confirmAction?.type === 'role' ? `Change access level to ${confirmAction?.payload} for ${confirmAction?.user?.username}.` :
                            `Change billing plan to ${confirmAction?.payload} for ${confirmAction?.user?.username}.`
                }
                variant={confirmAction?.type === 'delete' ? "destructive" : "default"}
                actionLabel={
                    confirmAction?.type === 'delete' ? "Terminate" :
                        "Confirm Update"
                }
                onConfirm={handleConfirmAction}
            />
        </AdminLayout >
    );
}
