import DashboardLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, FileText, Eye, TrendingUp, Clock, Star, ArrowRight, Loader2, Mail, MessageSquare, Globe, ChevronRight, Settings } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";
import { useTheme } from "@/contexts/ThemeContext";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Fetch user's resumes
  const { data: resumesData, isLoading } = useQuery({
    queryKey: ["/api/resumes", user?.id],
    queryFn: () => api.getResumes(),
    enabled: !!user,
  });

  const resumes = resumesData?.resumes || [];
  const recentResumes = resumes.slice(0, 3); // Get latest 3 resumes
  const publicCount = resumes.filter((r: any) => r.isPublic).length;
  const totalViews = resumes.reduce((sum: number, r: any) => sum + (r.viewCount || 0), 0);

  // Fetch contacts
  const { data: contactsData } = useQuery({
    queryKey: ["/api/contacts", user?.id],
    queryFn: async () => {
      const response = await fetch("/api/contacts", {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (!response.ok) return { contacts: [] };
      return response.json();
    },
    enabled: !!user,
  });

  const contacts = contactsData?.contacts || [];
  const recentContacts = contacts.slice(0, 3);
  const newContactsCount = contacts.filter((c: any) => c.status === "new").length;

  // Format time ago
  const formatTimeAgo = (date: string) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return "recently";
    }
  };

  // Calculate completion percentage based on resume data
  const calculateCompletion = (resume: any) => {
    if (!resume?.data) return 0;

    const data = resume.data;
    let totalFields = 0;
    let filledFields = 0;

    // Personal Info (6 fields: fullName, role, email, phone, location, website)
    const personalInfo = data.personalInfo || {};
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
    if (data.summary && data.summary.trim() !== '' && data.summary !== 'A brief summary of your professional background...') {
      filledFields++;
    }

    // Experience (at least 1)
    totalFields++;
    if (data.experience && data.experience.length > 0) {
      const firstExp = data.experience[0];
      if (firstExp.company && firstExp.company !== 'Company Name' && firstExp.position) {
        filledFields++;
      }
    }

    // Education (at least 1)
    totalFields++;
    if (data.education && data.education.length > 0) {
      const firstEdu = data.education[0];
      if (firstEdu.institution && firstEdu.institution !== 'University Name' && firstEdu.degree) {
        filledFields++;
      }
    }

    // Skills (at least 2)
    totalFields++;
    if (data.skills && data.skills.length >= 2) {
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
              <Star className="w-3 h-3 fill-indigo-500" />
              <span>Personal Dashboard</span>
            </div>
            <h1 className={cn(
              "text-4xl md:text-5xl font-black tracking-tight leading-tight",
              isDark ? "text-white" : "text-slate-900"
            )}>
              Welcome back, <br />
              <span className="text-indigo-600">{user?.name || user?.username}!</span>
            </h1>
          </motion.div>


        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Resumes */}
          <div className={cn(
            "p-8 rounded-[2rem] border relative overflow-hidden group transition-all duration-500",
            isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-indigo-500/10"
          )}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/10 blur-[40px] rounded-full -mr-8 -mt-8" />
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-600">
                <FileText className="w-6 h-6" />
              </div>
              <span className={cn("text-xs font-black uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>Managed Resumes</span>
            </div>
            <div className="flex items-end gap-3">
              <span className={cn("text-4xl font-black", isDark ? "text-white" : "text-slate-900")}>
                {isLoading ? "..." : resumes.length}
              </span>
              <span className="text-sm font-bold text-indigo-500 mb-1">Total count</span>
            </div>
          </div>

          {/* Public Portfolios */}
          <Link href="/portfolios">
            <div className={cn(
              "p-8 rounded-[2rem] border relative overflow-hidden group transition-all duration-500 cursor-pointer h-full",
              isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-indigo-500/10"
            )}>
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-600/10 blur-[40px] rounded-full -mr-8 -mt-8" />
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 flex items-center justify-center text-emerald-600">
                  <Globe className="w-6 h-6" />
                </div>
                <span className={cn("text-xs font-black uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>Live Portfolios</span>
              </div>
              <div className="flex items-end gap-3">
                <span className={cn("text-4xl font-black", isDark ? "text-white" : "text-slate-900")}>{publicCount}</span>
                <span className="text-sm font-bold text-emerald-500 mb-1">{publicCount > 0 ? "Published" : "Go live"}</span>
              </div>
            </div>
          </Link>

          {/* Contacts */}
          <Link href="/contacts">
            <div className={cn(
              "p-8 rounded-[2rem] border relative overflow-hidden group transition-all duration-500 cursor-pointer h-full",
              isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-indigo-500/10"
            )}>
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-600/10 blur-[40px] rounded-full -mr-8 -mt-8" />
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-amber-600/10 flex items-center justify-center text-amber-600">
                  <Mail className="w-6 h-6" />
                </div>
                <span className={cn("text-xs font-black uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>New Inquiries</span>
              </div>
              <div className="flex items-end gap-3">
                <span className={cn("text-4xl font-black", isDark ? "text-white" : "text-slate-900")}>{contacts.length}</span>
                <span className="text-sm font-bold text-amber-500 mb-1">{newContactsCount} new</span>
              </div>
            </div>
          </Link>

          {/* Total Views */}
          <div className={cn(
            "p-8 rounded-[2rem] border relative overflow-hidden group transition-all duration-500 h-full",
            isDark ? "bg-indigo-600 border-indigo-500" : "bg-slate-950 border-slate-900 shadow-2xl shadow-indigo-600/20"
          )}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[50px] rounded-full -mr-16 -mt-16" />
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                <TrendingUp className="w-6 h-6" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-white/60">Portfolio Reach</span>
            </div>
            <div className="flex items-end gap-3 relative z-10">
              <span className="text-4xl font-black text-white">{isLoading ? "..." : totalViews}</span>
              <span className="text-sm font-bold text-white/60 mb-1">Total views</span>
            </div>
          </div>
        </div>

        {/* Recent Resumes & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Recent Resumes List */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className={cn("text-2xl font-black tracking-tight uppercase font-outfit text-[13px] tracking-[0.2em] opacity-50", isDark ? "text-white" : "text-slate-900")}>Workspace activity</h2>
              <Link href="/resumes">
                <button className="text-indigo-600 font-black text-xs uppercase tracking-widest hover:underline cursor-pointer">View Library</button>
              </Link>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-600 opacity-50" />
              </div>
            ) : recentResumes.length === 0 ? (
              <div className={cn(
                "p-12 rounded-[2.5rem] text-center border-2 border-dashed transition-all",
                isDark ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-200"
              )}>
                <div className="w-20 h-20 bg-indigo-600/10 rounded-3xl flex items-center justify-center text-indigo-600 mx-auto mb-6">
                  <FileText className="w-10 h-10" />
                </div>
                <h3 className={cn("text-2xl font-black mb-2", isDark ? "text-white" : "text-slate-900")}>Your library is empty</h3>
                <p className={cn("mb-8 font-medium", isDark ? "text-slate-500" : "text-slate-500")}>Design your first professional resume in minutes.</p>
                <Link href="/builder/new">
                  <button className="px-8 py-4 rounded-2xl bg-indigo-600 text-white font-black text-lg shadow-xl shadow-indigo-600/20 hover:scale-105 transition-all cursor-pointer">
                    Start Building
                  </button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4">
                {recentResumes.map((resume: any, i: number) => (
                  <motion.div
                    key={resume.id || resume._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link href={`/builder/${resume.id || resume._id}`}>
                      <div className={cn(
                        "group flex items-center justify-between p-6 rounded-[2rem] border transition-all duration-500 cursor-pointer overflow-hidden relative",
                        isDark
                          ? "bg-white/5 border-white/5 hover:bg-white/[0.08] hover:border-indigo-500/30"
                          : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-indigo-500/10 hover:border-indigo-200"
                      )}>
                        <div className="flex items-center gap-6">
                          <div className={cn(
                            "w-16 h-16 rounded-2xl flex items-center justify-center text-indigo-600 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3",
                            isDark ? "bg-indigo-900/40" : "bg-indigo-50"
                          )}>
                            <FileText className="w-8 h-8" />
                          </div>
                          <div>
                            <h3 className={cn("text-xl font-black tracking-tight mb-1 group-hover:text-indigo-600 transition-colors", isDark ? "text-white" : "text-slate-900")}>
                              {resume.title || "Untitled Masterpiece"}
                            </h3>
                            <div className="flex items-center gap-4">
                              <p className={cn("text-xs font-bold uppercase tracking-widest flex items-center gap-1.5", isDark ? "text-slate-500" : "text-slate-400")}>
                                <Clock className="w-3.5 h-3.5" /> Edited {formatTimeAgo(resume.updatedAt)}
                              </p>
                              <div className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                              <div className="flex items-center gap-1">
                                <div className="w-16 h-1.5 rounded-full overflow-hidden bg-slate-100 dark:bg-white/5">
                                  <div
                                    className="h-full bg-indigo-600 rounded-full"
                                    style={{ width: `${calculateCompletion(resume)}%` }}
                                  />
                                </div>
                                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{calculateCompletion(resume)}%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <button className="w-12 h-12 rounded-2xl border border-transparent bg-slate-100 dark:bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-indigo-600 hover:text-white group-hover:translate-x-0 translate-x-4">
                            <ArrowRight className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Top Portfolios Section */}
            {(() => {
              const portfoliosWithViews = resumes
                .filter((r: any) => r.isPublic && (r.viewCount || 0) > 0)
                .sort((a: any, b: any) => (b.viewCount || 0) - (a.viewCount || 0))
                .slice(0, 3);

              if (portfoliosWithViews.length > 0) {
                return (
                  <div className="mt-12">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className={cn("text-2xl font-black tracking-tight uppercase font-outfit text-[13px] tracking-[0.2em] opacity-50", isDark ? "text-white" : "text-slate-900")}>Top performing</h2>
                      <Link href="/portfolios">
                        <button className="text-emerald-600 font-black text-xs uppercase tracking-widest hover:underline cursor-pointer">Live Stats</button>
                      </Link>
                    </div>
                    <div className="grid gap-4">
                      {portfoliosWithViews.map((resume: any, index: number) => (
                        <Link key={resume.id || resume._id} href={`/p/${user?.username}/${resume.id || resume._id}`}>
                          <div className={cn(
                            "group flex items-center justify-between p-5 rounded-[2rem] border transition-all duration-500 cursor-pointer",
                            isDark
                              ? "bg-white/5 border-white/5 hover:bg-emerald-900/10 hover:border-emerald-500/30"
                              : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-emerald-500/10 hover:border-emerald-200"
                          )}>
                            <div className="flex items-center gap-5">
                              <div className={cn(
                                "w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm relative",
                                index === 0 ? "bg-amber-500 shadow-lg shadow-amber-500/20" : index === 1 ? "bg-slate-400" : "bg-amber-700"
                              )}>
                                {index + 1}
                              </div>
                              <div>
                                <h3 className={cn("text-lg font-black tracking-tight group-hover:text-emerald-600 transition-colors", isDark ? "text-white" : "text-slate-900")}>
                                  {resume.title || "Untitled"}
                                </h3>
                                <p className={cn("text-xs font-bold uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>
                                  {resume.role || "Professional Profile"}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2.5 text-emerald-600 font-black text-sm px-4 py-2 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full border border-emerald-500/20">
                              <TrendingUp className="w-4 h-4" />
                              <span>{resume.viewCount || 0} views</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* Recent Contacts */}
            <div className="flex items-center justify-between mt-12">
              <h2 className={cn("text-2xl font-black tracking-tight uppercase font-outfit text-[13px] tracking-[0.2em] opacity-50", isDark ? "text-white" : "text-slate-900")}>Recent inquiries</h2>
              <Link href="/contacts">
                <button className="text-amber-600 font-black text-xs uppercase tracking-widest hover:underline cursor-pointer">Inbox</button>
              </Link>
            </div>

            {recentContacts.length === 0 ? (
              <div className={cn(
                "p-10 rounded-[2.5rem] text-center border-2 border-dashed",
                isDark ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-200"
              )}>
                <MessageSquare className={cn("w-12 h-12 mx-auto mb-4 opacity-20", isDark ? "text-white" : "text-slate-900")} />
                <h3 className={cn("text-xl font-black mb-1", isDark ? "text-white" : "text-slate-900")}>Quiet for now</h3>
                <p className={cn("text-sm font-medium", isDark ? "text-slate-500" : "text-slate-400")}>New messages from your portfolios will show up here.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {recentContacts.map((contact: any) => (
                  <Link key={contact.id || contact._id} href="/contacts">
                    <div className={cn(
                      "group flex items-center justify-between p-5 rounded-[2rem] border transition-all duration-500 cursor-pointer",
                      isDark
                        ? "bg-white/5 border-white/5 hover:bg-white/[0.08]"
                        : "bg-white border-slate-200 hover:shadow-2xl hover:shadow-indigo-500/10"
                    )}>
                      <div className="flex items-center gap-5">
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-lg",
                          contact.status === "new"
                            ? "bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-indigo-500/20"
                            : "bg-slate-400"
                        )}>
                          {contact.name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className={cn("text-lg font-black tracking-tight", isDark ? "text-white" : "text-slate-900")}>
                              {contact.name}
                            </h3>
                            {contact.status === "new" && (
                              <span className="bg-indigo-600 text-white text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full">New</span>
                            )}
                          </div>
                          <p className={cn("text-sm font-medium opacity-60 truncate max-w-[250px]", isDark ? "text-slate-300" : "text-slate-500")}>
                            {contact.message}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className={cn("text-xs font-black uppercase tracking-widest opacity-40 hidden sm:block", isDark ? "text-slate-300" : "text-slate-500")}>
                          {formatTimeAgo(contact.createdAt)}
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions & Side Panel */}
          <div className="space-y-8">
            {/* Plan Status */}
            <div className={cn(
              "p-8 rounded-[2.5rem] border relative overflow-hidden transition-all duration-500",
              user?.plan === "pro"
                ? "bg-slate-950 border-white/10 shadow-3xl shadow-amber-500/10"
                : isDark ? "bg-white/5 border-white/5" : "bg-white border-slate-200"
            )}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[50px] rounded-full -mr-16 -mt-16" />
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg",
                    user?.plan === "pro" ? "bg-amber-500 text-white" : "bg-slate-100 dark:bg-white/5 text-slate-400"
                  )}>
                    <Star className={cn("w-5 h-5", user?.plan === "pro" && "fill-white")} />
                  </div>
                  <span className={cn("text-xs font-black uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>Account Plan</span>
                </div>
                {user?.plan === "pro" && (
                  <span className="bg-amber-500/10 text-amber-500 text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full border border-amber-500/20">Active</span>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className={cn("text-3xl font-black tracking-tight mb-1", user?.plan === "pro" ? "text-amber-500" : isDark ? "text-white" : "text-slate-900")}>
                    {user?.plan === "pro" ? "Pro Access" : "Basic Access"}
                  </h3>
                  <p className={cn("text-sm font-medium", isDark ? "text-slate-500" : "text-slate-500")}>
                    {user?.plan === "pro" ? "Pro plan (5 DT/month) includes 3 public portfolios, all premium templates, and priority support." : "Free version with limited features."}
                  </p>
                </div>

                {user?.plan !== "pro" && (
                  <Link href="/settings">
                    <button className="w-full py-4 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black text-sm uppercase tracking-[0.15em] shadow-xl hover:scale-[1.02] transition-all cursor-pointer">
                      Power Up to Pro
                    </button>
                  </Link>
                )}
              </div>
            </div>

            {/* Expert Advice (Hidden for Pro users) */}
            {user?.plan !== "pro" && (
              <div className="p-8 rounded-[2.5rem] bg-indigo-600 text-white relative overflow-hidden shadow-3xl shadow-indigo-600/20">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500/50 to-indigo-700/50" />
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 blur-[60px] rounded-full" />

                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                      <Star className="w-5 h-5 fill-white" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-[0.2em] text-white/70">
                      Expert Advice
                    </span>
                  </div>

                  <h3 className="text-xl font-black tracking-tight mb-4">
                    Unlock Pro Potential
                  </h3>
                  <ul className="space-y-4">
                    {[
                      "Includes 3 public portfolios",
                      "All premium templates",
                      "Priority support"
                    ].map((tip, i) => (
                      <li key={i} className="flex gap-3 text-sm font-bold text-white/80 leading-relaxed">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/40 mt-1.5 shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="space-y-6">
              <h2 className={cn("text-xl font-black tracking-tight uppercase font-outfit text-[13px] tracking-[0.2em] opacity-50 px-4", isDark ? "text-white" : "text-slate-900")}>Rapid access</h2>
              <div className="grid gap-3 px-2">
                <Link href="/resumes">
                  <button className={cn(
                    "w-full h-16 rounded-2xl border flex items-center justify-between px-6 transition-all group cursor-pointer",
                    isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-xl hover:shadow-indigo-500/10"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600/10 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                        <Plus className="w-5 h-5" />
                      </div>
                      <span className={cn("font-black text-sm uppercase tracking-wider", isDark ? "text-slate-200" : "text-slate-700")}>Build New CV</span>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </button>
                </Link>

                <Link href={publicCount > 0 ? `/p/${user?.username}` : "/resumes"}>
                  <button className={cn(
                    "w-full h-16 rounded-2xl border flex items-center justify-between px-6 transition-all group cursor-pointer",
                    isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-xl hover:shadow-indigo-500/10"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600/10 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                        <Eye className="w-5 h-5" />
                      </div>
                      <span className={cn("font-black text-sm uppercase tracking-wider", isDark ? "text-slate-200" : "text-slate-700")}>
                        {publicCount > 0 ? "My Public Slate" : "Go Public"}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </button>
                </Link>

                <Link href="/settings">
                  <button className={cn(
                    "w-full h-16 rounded-2xl border flex items-center justify-between px-6 transition-all group cursor-pointer",
                    isDark ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:shadow-xl hover:shadow-indigo-500/10"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:bg-slate-950 dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-slate-950 transition-all">
                        <Settings className="w-5 h-5" />
                      </div>
                      <span className={cn("font-black text-sm uppercase tracking-wider", isDark ? "text-slate-200" : "text-slate-700")}>Workplace Config</span>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
