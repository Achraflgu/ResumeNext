import { useState } from "react";
import DashboardLayout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { formatDistanceToNow } from "date-fns";
import {
    Mail,
    Phone,
    Building,
    Clock,
    MoreVertical,
    Trash2,
    CheckCircle,
    Archive,
    MessageSquare,
    User,
    Loader2,
    Inbox,
    ExternalLink,
    Sparkles,
    ArrowRight,
    Search,
    ShieldCheck,
    AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface Contact {
    id: string;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    message: string;
    status: string;
    createdAt: string;
    resumeId: string;
}

export default function ContactsPage() {
    const { user } = useAuth();
    const { theme } = useTheme();
    const isDark = theme === "dark";
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState("");
    const [contactToDelete, setContactToDelete] = useState<string | null>(null);

    // Fetch contacts
    const { data: contactsData, isLoading } = useQuery({
        queryKey: ["/api/contacts", user?.id],
        queryFn: async () => {
            const response = await fetch("/api/contacts", {
                headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
            });
            if (!response.ok) throw new Error("Failed to fetch contacts");
            return response.json();
        },
        enabled: !!user,
    });

    const contacts: Contact[] = contactsData?.contacts || [];

    // Update status mutation
    const updateStatusMutation = useMutation({
        mutationFn: async ({ id, status }: { id: string; status: string }) => {
            const response = await fetch(`/api/contacts/${id}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
                },
                body: JSON.stringify({ status }),
            });
            if (!response.ok) throw new Error("Failed to update status");
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/contacts", user?.id] });
            toast({ title: "Status Updated", description: "Contact status has been updated" });
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await fetch(`/api/contacts/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
            });
            if (!response.ok) throw new Error("Failed to delete contact");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/contacts", user?.id] });
            toast({ title: "Contact Deleted", description: "Contact has been removed" });
        },
    });

    const handleMarkAsRead = (id: string) => {
        updateStatusMutation.mutate({ id, status: "read" });
    };

    const handleMarkAsReplied = (id: string) => {
        updateStatusMutation.mutate({ id, status: "replied" });
    };

    const handleArchive = (id: string) => {
        updateStatusMutation.mutate({ id, status: "archived" });
    };

    const handleDelete = (id: string) => {
        setContactToDelete(id);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "new":
                return <Badge className="bg-blue-100 text-blue-700 border-blue-200">New</Badge>;
            case "read":
                return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Read</Badge>;
            case "replied":
                return <Badge className="bg-green-100 text-green-700 border-green-200">Replied</Badge>;
            case "archived":
                return <Badge className="bg-slate-100 text-slate-600 border-slate-200">Archived</Badge>;
            default:
                return null;
        }
    };

    const newContacts = contacts.filter(c => c.status === "new");
    const readContacts = contacts.filter(c => c.status === "read");
    const repliedContacts = contacts.filter(c => c.status === "replied");
    const archivedContacts = contacts.filter(c => c.status === "archived");

    const filteredContacts = (source: Contact[]) => source.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.company && c.company.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const ContactCard = ({ contact }: { contact: Contact }) => {
        const isNew = contact.status === "new";

        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="group relative"
            >
                <div className={cn(
                    "absolute -inset-0.5 rounded-[2.5rem] blur opacity-0 transition duration-500",
                    isNew ? "bg-indigo-500 opacity-10 group-hover:opacity-20" : "bg-slate-400 opacity-0 group-hover:opacity-5"
                )} />
                <Card className={cn(
                    "relative h-full rounded-[2rem] border transition-all duration-500 overflow-hidden",
                    isDark ? "bg-white/5 border-white/10 group-hover:bg-white/10" : "bg-white border-slate-200 group-hover:shadow-2xl group-hover:shadow-indigo-500/10"
                )}>
                    <CardContent className="p-8">
                        <div className="flex items-start justify-between gap-6">
                            <div className="flex items-start gap-6 flex-1 min-w-0">
                                <div className={cn(
                                    "w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3",
                                    isNew
                                        ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-indigo-500/20"
                                        : isDark ? "bg-white/10 text-slate-400" : "bg-slate-100 text-slate-500"
                                )}>
                                    {contact.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-3 mb-2">
                                        <h3 className={cn(
                                            "text-xl font-black tracking-tight truncate",
                                            isDark ? "text-white" : "text-slate-900"
                                        )}>
                                            {contact.name}
                                        </h3>
                                        <Badge className={cn(
                                            "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border-none",
                                            contact.status === "new" ? "bg-indigo-600 text-white" :
                                                contact.status === "read" ? "bg-amber-500 text-white" :
                                                    contact.status === "replied" ? "bg-emerald-500 text-white" :
                                                        "bg-slate-500 text-white"
                                        )}>
                                            {contact.status}
                                        </Badge>
                                        {isNew && (
                                            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[9px] font-black uppercase tracking-widest">
                                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                                Priority
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-4 text-xs font-black uppercase tracking-[0.1em] text-slate-400 mb-6">
                                        <a href={`mailto:${contact.email}`} className="flex items-center gap-1.5 hover:text-indigo-500 transition-colors">
                                            <Mail className="w-3.5 h-3.5" /> <span>{contact.email}</span>
                                        </a>
                                        {contact.phone && (
                                            <a href={`tel:${contact.phone}`} className="flex items-center gap-1.5 hover:text-slate-600 transition-colors">
                                                <Phone className="w-3.5 h-3.5" /> <span>{contact.phone}</span>
                                            </a>
                                        )}
                                        {contact.company && (
                                            <span className="flex items-center gap-1.5">
                                                <Building className="w-3.5 h-3.5" /> <span>{contact.company}</span>
                                            </span>
                                        )}
                                    </div>

                                    <div className={cn(
                                        "p-6 rounded-[1.5rem] border text-sm font-medium leading-relaxed relative",
                                        isDark ? "bg-white/5 border-white/5 text-slate-300" : "bg-slate-50/50 border-slate-100 text-slate-600"
                                    )}>
                                        <MessageSquare className="absolute -top-3 -left-3 w-8 h-8 text-indigo-500/10 group-hover:text-indigo-500/20 transition-colors" />
                                        {contact.message}
                                    </div>

                                    <div className="mt-6 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            <Clock className="w-3.5 h-3.5" />
                                            {formatDistanceToNow(new Date(contact.createdAt), { addSuffix: true })}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-9 px-4 rounded-xl font-black text-[9px] uppercase tracking-widest text-slate-400 hover:bg-indigo-500 hover:text-white transition-all"
                                                onClick={() => window.open(`mailto:${contact.email}?subject=Re: Your message from my portfolio`)}
                                            >
                                                Respond
                                                <ArrowRight className="w-3.5 h-3.5 ml-2" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="w-10 h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                                        <MoreVertical className="w-5 h-5 text-slate-400" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-2xl p-2 border-white/10 backdrop-blur-xl">
                                    <DropdownMenuItem onClick={() => window.open(`mailto:${contact.email}?subject=Re: Your message from my portfolio`)} className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer">
                                        <ExternalLink className="w-4 h-4 mr-3" /> Reply Now
                                    </DropdownMenuItem>
                                    {contact.status === "new" && (
                                        <DropdownMenuItem onClick={() => handleMarkAsRead(contact.id)} className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer">
                                            <CheckCircle className="w-4 h-4 mr-3 text-amber-500" /> Acknowledge
                                        </DropdownMenuItem>
                                    )}
                                    {(contact.status === "new" || contact.status === "read") && (
                                        <DropdownMenuItem onClick={() => handleMarkAsReplied(contact.id)} className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer">
                                            <ShieldCheck className="w-4 h-4 mr-3 text-emerald-500" /> Processed
                                        </DropdownMenuItem>
                                    )}
                                    {contact.status !== "archived" && (
                                        <DropdownMenuItem onClick={() => handleArchive(contact.id)} className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer">
                                            <Archive className="w-4 h-4 mr-3" /> Archive
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest cursor-pointer text-rose-500 focus:text-rose-500 focus:bg-rose-500/10" onClick={() => handleDelete(contact.id)}>
                                        <Trash2 className="w-4 h-4 mr-3" /> Erase
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        );
    };

    const EmptyState = ({ message }: { message: string }) => (
        <div className={cn(
            "text-center py-24 rounded-[3rem] border-2 border-dashed flex flex-col items-center justify-center",
            isDark ? "border-white/5 bg-white/5" : "border-slate-100 bg-slate-50/50"
        )}>
            <div className="w-20 h-20 rounded-[2rem] bg-slate-200/50 dark:bg-white/5 flex items-center justify-center mb-6">
                <Inbox className="w-10 h-10 text-slate-400/50" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Silent Frequency</h3>
            <p className="text-sm font-medium text-slate-400">{message}</p>
        </div>
    );

    return (
        <DashboardLayout>
            <div className="space-y-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 font-black text-[10px] uppercase tracking-widest mb-4">
                            <MessageSquare className="w-3 h-3 fill-indigo-500" />
                            <span>Communication Hub</span>
                        </div>
                        <h1 className={cn(
                            "text-4xl md:text-5xl font-black tracking-tight leading-tight",
                            isDark ? "text-white" : "text-slate-900"
                        )}>
                            Incoming <span className="text-indigo-600">Signals</span>
                        </h1>
                    </motion.div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative group min-w-[280px]">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <Input
                                placeholder="Search messages..."
                                className={cn(
                                    "pl-11 h-12 rounded-2xl border transition-all shadow-sm",
                                    isDark ? "bg-white/5 border-white/10 focus:bg-white/10" : "bg-white border-slate-200 focus:shadow-xl focus:shadow-indigo-500/5 focus:border-indigo-200"
                                )}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        {newContacts.length > 0 && (
                            <div className="h-12 px-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
                                    {newContacts.length} New Signals
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: "Inbox", count: contacts.length, icon: Inbox, color: "indigo" },
                        { label: "New", count: newContacts.length, icon: Mail, color: "blue" },
                        { label: "Replied", count: repliedContacts.length, icon: MessageSquare, color: "emerald" },
                        { label: "Archived", count: archivedContacts.length, icon: Archive, color: "slate" }
                    ].map((stat, idx) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                        >
                            <Card className={cn(
                                "group relative overflow-hidden transition-all duration-500 border-none",
                                isDark ? "bg-white/5 hover:bg-white/10" : "bg-white shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10"
                            )}>
                                <div className={cn(
                                    "absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full blur-3xl opacity-20 transition-opacity",
                                    `bg-${stat.color}-500/30 group-hover:opacity-40`
                                )} />
                                <CardContent className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
                                            isDark ? "bg-white/5" : `bg-${stat.color}-50 shadow-inner`
                                        )}>
                                            <stat.icon className={cn("w-6 h-6", `text-${stat.color}-500`)} />
                                        </div>
                                        <div>
                                            <div className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white leading-none mb-1">
                                                {stat.count}
                                            </div>
                                            <div className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
                                                {stat.label}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {isLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                        <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 animate-pulse">Syncing Hub...</span>
                    </div>
                ) : contacts.length === 0 ? (
                    <Card className={cn(
                        "rounded-[3rem] border-none overflow-hidden",
                        isDark ? "bg-white/5" : "bg-white shadow-sm"
                    )}>
                        <CardContent className="py-24 text-center">
                            <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-500/10 flex items-center justify-center mx-auto mb-8">
                                <Mail className="w-12 h-12 text-indigo-600" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-4">Zero Signal</h3>
                            <p className="max-w-md mx-auto text-slate-500 font-medium font-outfit">
                                No communications detected. Your public portfolio is ready to receive incoming transmissions.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <Tabs defaultValue="all" className="w-full space-y-8">
                        <TabsList className={cn(
                            "h-14 p-1.5 rounded-2xl border-none gap-2 overflow-x-auto",
                            isDark ? "bg-white/5" : "bg-white shadow-sm"
                        )}>
                            {[
                                { id: "all", label: "Global", count: contacts.length },
                                { id: "new", label: "Active", count: newContacts.length },
                                { id: "read", label: "Acknowledged", count: readContacts.length },
                                { id: "replied", label: "Processed", count: repliedContacts.length },
                                { id: "archived", label: "Stored", count: archivedContacts.length }
                            ].map(tab => (
                                <TabsTrigger
                                    key={tab.id}
                                    value={tab.id}
                                    className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white rounded-xl px-6 font-black text-[10px] uppercase tracking-widest transition-all h-full gap-2"
                                >
                                    {tab.label}
                                    <span className="opacity-50 font-medium tracking-normal text-[11px]">({tab.count})</span>
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <TabsContent value="all" className="grid gap-6 outline-none">
                            <AnimatePresence mode="popLayout">
                                {filteredContacts(contacts).map(contact => <ContactCard key={contact.id} contact={contact} />)}
                            </AnimatePresence>
                            {filteredContacts(contacts).length === 0 && <EmptyState message="No match on this frequency" />}
                        </TabsContent>

                        <TabsContent value="new" className="grid gap-6 outline-none">
                            <AnimatePresence mode="popLayout">
                                {filteredContacts(newContacts).map(contact => <ContactCard key={contact.id} contact={contact} />)}
                            </AnimatePresence>
                            {(newContacts.length === 0 || filteredContacts(newContacts).length === 0) && <EmptyState message="No active transmissions" />}
                        </TabsContent>

                        <TabsContent value="read" className="grid gap-6 outline-none">
                            <AnimatePresence mode="popLayout">
                                {filteredContacts(readContacts).map(contact => <ContactCard key={contact.id} contact={contact} />)}
                            </AnimatePresence>
                            {(readContacts.length === 0 || filteredContacts(readContacts).length === 0) && <EmptyState message="No acknowledged messages" />}
                        </TabsContent>

                        <TabsContent value="replied" className="grid gap-6 outline-none">
                            <AnimatePresence mode="popLayout">
                                {filteredContacts(repliedContacts).map(contact => <ContactCard key={contact.id} contact={contact} />)}
                            </AnimatePresence>
                            {(repliedContacts.length === 0 || filteredContacts(repliedContacts).length === 0) && <EmptyState message="No processed contacts" />}
                        </TabsContent>

                        <TabsContent value="archived" className="grid gap-6 outline-none">
                            <AnimatePresence mode="popLayout">
                                {filteredContacts(archivedContacts).map(contact => <ContactCard key={contact.id} contact={contact} />)}
                            </AnimatePresence>
                            {(archivedContacts.length === 0 || filteredContacts(archivedContacts).length === 0) && <EmptyState message="No stored signals" />}
                        </TabsContent>
                    </Tabs>
                )}
            </div>

            <ConfirmDialog
                open={!!contactToDelete}
                onOpenChange={(open) => !open && setContactToDelete(null)}
                title="Erase Signal?"
                description="This message will be permanently deleted from your archives."
                variant="destructive"
                actionLabel="Erase"
                onConfirm={() => {
                    if (contactToDelete) {
                        deleteMutation.mutate(contactToDelete);
                        setContactToDelete(null);
                    }
                }}
            />
        </DashboardLayout >
    );
}
