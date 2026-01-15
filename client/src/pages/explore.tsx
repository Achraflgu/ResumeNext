import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Search, Eye, TrendingUp, FileText, Trophy, Rocket, Sparkles, Filter, ArrowRight, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import DashboardLayout from "@/components/layout";
import { AuthDialog } from "@/components/AuthDialog";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const CATEGORIES = [
    "All",
    "Technical",
    "Creative",
    "Business",
    "Healthcare",
    "Education",
    "Other"
];

export default function ExplorePage() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [total, setTotal] = useState(0);
    const [topPortfolios, setTopPortfolios] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [loadingTop, setLoadingTop] = useState(true);
    const { user } = useAuth();
    const { theme } = useTheme();
    const isDark = theme === "dark";
    const [scrolled, setScrolled] = useState(false);
    const [authDialogOpen, setAuthDialogOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

    // Track scroll for guest header
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Fetch top portfolios on mount
    useEffect(() => {
        const fetchTopPortfolios = async () => {
            try {
                const response = await fetch("/api/portfolios/top?limit=5");
                if (response.ok) {
                    const data = await response.json();
                    setTopPortfolios(data.portfolios || []);
                }
            } catch (error) {
                console.error("Error fetching top portfolios:", error);
            } finally {
                setLoadingTop(false);
            }
        };
        fetchTopPortfolios();
    }, []);

    const handleSearch = async (forceQuery?: string, forceCategory?: string) => {
        const activeQuery = forceQuery !== undefined ? forceQuery : query;
        const activeCategory = forceCategory !== undefined ? forceCategory : selectedCategory;

        if (activeQuery.trim().length < 2 && activeCategory === "All") return;

        setLoading(true);
        setSearched(true);
        try {
            const categoryParam = activeCategory !== "All" ? `&category=${encodeURIComponent(activeCategory)}` : "";
            const response = await fetch(`/api/search?q=${encodeURIComponent(activeQuery)}${categoryParam}`);
            if (response.ok) {
                const data = await response.json();
                setResults(data.results || []);
                setTotal(data.total || 0);
            }
        } catch (error) {
            console.error("Search error:", error);
        } finally {
            setLoading(false);
        }
    };

    const guestHeader = (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled
                ? "glass border-b"
                : "bg-transparent border-transparent"
                }`}
        >
            <div className="container mx-auto flex h-20 items-center justify-between px-6">
                <Link href="/" className="group flex items-center gap-3 cursor-pointer">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                        <FileText className="h-5 w-5" />
                    </div>
                    <span className={`text-2xl font-black tracking-tight transition-colors duration-300 ${scrolled ? "text-slate-900" : "text-white"
                        }`}>
                        Resume<span className="text-indigo-600">Next</span>
                    </span>
                </Link>

                <div className="hidden md:flex items-center gap-10">
                    {["Home", "Explore", "Templates", "Features", "FAQ"].map((item) => (
                        <Link
                            key={item}
                            href={item === "Home" ? "/" : item === "Explore" ? "/explore" : `/#${item.toLowerCase().replace(" ", "-")}`}
                            className={`text-sm font-semibold hover:text-indigo-600 transition-all duration-300 relative group cursor-pointer ${scrolled ? "text-slate-600" : "text-white/90"
                                }`}
                        >
                            {item}
                            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 group-hover:w-full" />
                        </Link>
                    ))}
                </div>

                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        className={`font-semibold hidden sm:flex transition-all duration-300 ${scrolled
                            ? "text-slate-900 hover:bg-slate-100"
                            : "text-white hover:bg-white/10"
                            }`}
                        onClick={() => { setAuthMode("signin"); setAuthDialogOpen(true); }}
                    >
                        Sign in
                    </Button>
                    <Button
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2 rounded-xl shadow-xl shadow-indigo-500/25 transition-all duration-300 hover:scale-105 active:scale-95"
                        onClick={() => { setAuthMode("signup"); setAuthDialogOpen(true); }}
                    >
                        Get Started
                    </Button>
                </div>
            </div>
        </header>
    );

    const mainContent = (
        <div className="w-full">
            {/* Hero Section */}
            <section className={cn(
                "relative overflow-hidden transition-all",
                user
                    ? "pt-10 pb-12 bg-transparent"
                    : "pt-40 pb-32 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white"
            )}>
                {!user && (
                    <>
                        <div className="absolute top-0 inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
                        {/* Background Aesthetics */}
                        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px] animate-pulse" />
                            <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
                            <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[120px]" />
                        </div>
                    </>
                )}

                <div className="container mx-auto px-4 relative z-10 text-center max-w-5xl">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className={cn(
                            "inline-flex items-center gap-2 px-4 py-2 rounded-full border font-black text-[10px] uppercase tracking-widest mb-8",
                            user
                                ? "bg-indigo-50 border-indigo-100 text-indigo-600"
                                : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                        )}>
                            <Sparkles className={cn("w-3 h-3", user ? "fill-indigo-600" : "fill-indigo-400")} />
                            <span>Global Talent Discovery</span>
                        </div>
                        <h1 className={cn(
                            "text-5xl md:text-7xl font-black tracking-tight mb-8 leading-[0.9]",
                            user && !isDark ? "text-slate-900" : "text-white"
                        )}>
                            The <span className="text-indigo-500">Discovery</span> Hub
                        </h1>
                        <p className={cn(
                            "text-xl mb-12 max-w-2xl mx-auto font-medium",
                            user && !isDark ? "text-slate-500" : "text-slate-400"
                        )}>
                            Explore a curated ecosystem of high-performance portfolios and the professionals driving them.
                        </p>
                    </motion.div>

                    {/* Premium Search Container */}
                    <div className="max-w-3xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="relative group"
                        >
                            {!user && (
                                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.5rem] blur opacity-25 group-focus-within:opacity-50 transition duration-1000 group-hover:duration-200" />
                            )}
                            <div className={cn(
                                "relative flex flex-col sm:flex-row gap-3 p-2 backdrop-blur-3xl border rounded-[2rem]",
                                user
                                    ? (isDark ? "bg-white/5 border-white/10" : "bg-white border-slate-200 shadow-xl shadow-slate-200/50")
                                    : "bg-slate-900/50 border-white/10"
                            )}>
                                <div className="flex-1 relative">
                                    <Search className={cn(
                                        "absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors",
                                        user && !isDark ? "text-slate-400 group-focus-within:text-indigo-600" : "text-slate-500 group-focus-within:text-indigo-400"
                                    )} />
                                    <input
                                        type="text"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                                        placeholder="Search by role, skill, or name..."
                                        className={cn(
                                            "w-full pl-14 pr-6 py-5 bg-transparent outline-none text-lg font-medium",
                                            user && !isDark
                                                ? "text-slate-900 placeholder:text-slate-400"
                                                : "text-white placeholder:text-slate-600"
                                        )}
                                    />
                                </div>
                                <Button
                                    onClick={() => handleSearch()}
                                    disabled={loading || query.trim().length < 2 && selectedCategory === "All"}
                                    className="px-8 bg-indigo-600 hover:bg-indigo-700 rounded-2xl h-[64px] text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Rocket className="w-4 h-4 mr-2" />
                                            Initialize
                                        </>
                                    )}
                                </Button>
                            </div>
                        </motion.div>

                        {/* Visual Category Navigation */}
                        <div className="flex flex-wrap justify-center gap-3 mt-10">
                            {CATEGORIES.map((cat, idx) => (
                                <motion.button
                                    key={cat}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 + (idx * 0.05) }}
                                    onClick={() => {
                                        setSelectedCategory(cat);
                                        handleSearch(query, cat);
                                    }}
                                    className={cn(
                                        "px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all",
                                        selectedCategory === cat
                                            ? (user && !isDark ? "bg-slate-900 text-white shadow-xl shadow-slate-900/20 scale-110" : "bg-white text-slate-900 shadow-xl shadow-white/10 scale-110")
                                            : (user && !isDark
                                                ? "bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200 hover:text-slate-900"
                                                : "bg-white/10 text-slate-300 border border-white/10 hover:bg-white/20 hover:text-white")
                                    )}
                                >
                                    {cat}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <div className="container mx-auto px-4 py-20">
                {searched ? (
                    <div className="max-w-5xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center justify-between mb-12"
                        >
                            <div>
                                <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-none mb-2">
                                    <span className="text-indigo-600">{total}</span> High-Performance Match{total === 1 ? "" : "es"}
                                </h2>
                                <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Search Results Analysis</p>
                            </div>
                            <Button
                                variant="ghost"
                                className="h-12 px-6 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-500 hover:bg-slate-100"
                                onClick={() => setSearched(false)}
                            >
                                <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
                                Reset View
                            </Button>
                        </motion.div>

                        {results.length === 0 && !loading ? (
                            <div className="text-center py-32 bg-slate-50 dark:bg-white/5 rounded-[3rem] border border-dashed border-slate-200 dark:border-white/10">
                                <Search className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-6" />
                                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Null Sector Reach</h3>
                                <p className="text-slate-500 font-medium">No portfolios detected on the "{query}" frequency.</p>
                            </div>
                        ) : (
                            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-2">
                                <AnimatePresence mode="popLayout">
                                    {results.map((result, idx) => (
                                        <motion.a
                                            layout
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: idx * 0.05 }}
                                            key={result.id}
                                            href={result.url || `/p/${result.username}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block group"
                                        >
                                            <div className="h-full bg-white dark:bg-white/5 rounded-[2.5rem] border border-slate-200/60 dark:border-white/10 p-8 shadow-sm group-hover:shadow-2xl group-hover:shadow-indigo-500/10 group-hover:border-indigo-200 dark:group-hover:border-emerald-500/30 transition-all duration-500 relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-6">
                                                    <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-emerald-400 transition-colors">
                                                        <Eye className="w-4 h-4" />
                                                        <span className="text-sm font-black italic">{result.viewCount || 0}</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-6 mb-8">
                                                    <div className="w-20 h-20 rounded-[1.8rem] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-indigo-500/20 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                                                        {result.name?.charAt(0) || "?"}
                                                    </div>
                                                    <div>
                                                        <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                                                            {result.name}
                                                        </h3>
                                                        <div className="flex items-center gap-2">
                                                            <User className="w-3.5 h-3.5 text-slate-400" />
                                                            <span className="text-xs font-black uppercase tracking-widest text-slate-400">@{result.username}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-4">
                                                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/50 dark:border-white/5">
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1 block">Operational Role</span>
                                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{result.role || "Professional Catalyst"}</p>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {result.skills?.slice(0, 4).map((skill: string) => (
                                                            <span key={skill} className="px-3 py-1 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[9px] font-black uppercase tracking-widest rounded-lg group-hover:border-indigo-100 dark:group-hover:border-emerald-500/30 group-hover:bg-indigo-50 dark:group-hover:bg-emerald-500/10 group-hover:text-indigo-600 dark:group-hover:text-emerald-400 transition-colors">
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                                                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-emerald-500/10 group-hover:text-indigo-600 dark:group-hover:text-emerald-400 transition-colors">
                                                        <Filter className="w-3.5 h-3.5" />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">{selectedCategory}</span>
                                                    </div>
                                                    <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-all group-hover:translate-x-1" />
                                                </div>
                                            </div>
                                        </motion.a>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                ) : (
                    /* High-Impact Leaderboard */
                    <div className="max-w-5xl mx-auto">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 font-black text-[10px] uppercase tracking-widest mb-4">
                                    <Trophy className="w-3 h-3 fill-amber-500" />
                                    <span>Global Leaderboard</span>
                                </div>
                                <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
                                    Trending <span className="text-indigo-600">Forces</span>
                                </h2>
                            </motion.div>
                            <p className="text-slate-500 font-medium max-w-xs md:text-right">
                                Encounters and traffic metrics for the top performing portfolios this cycle.
                            </p>
                        </div>

                        {loadingTop ? (
                            <div className="space-y-6">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="h-24 bg-slate-100 rounded-[2rem] animate-pulse" />
                                ))}
                            </div>
                        ) : topPortfolios.length === 0 ? (
                            <div className="text-center py-20 bg-slate-50 dark:bg-white/5 rounded-[3rem] border border-dashed border-slate-200 dark:border-white/10">
                                <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">No active signals found.</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {topPortfolios.map((portfolio, index) => (
                                    <motion.a
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        key={portfolio.id}
                                        href={`/p/${portfolio.username}`}
                                        className="relative group block"
                                    >
                                        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.5rem] opacity-0 group-hover:opacity-10 transition duration-500" />
                                        <div className="relative flex items-center bg-white dark:bg-white/5 rounded-[2rem] border border-slate-200/60 dark:border-white/10 p-4 transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-indigo-500/10">
                                            {/* Rank Badge */}
                                            <div className={cn(
                                                "w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg text-2xl font-black italic transition-transform duration-500 group-hover:scale-110",
                                                index === 0 ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/20" :
                                                    index === 1 ? "bg-gradient-to-br from-slate-200 to-slate-400 text-white shadow-slate-500/20" :
                                                        index === 2 ? "bg-gradient-to-br from-orange-400 to-amber-700 text-white shadow-orange-500/20" :
                                                            "bg-slate-50 dark:bg-white/10 text-slate-300 dark:text-slate-500"
                                            )}>
                                                {index + 1}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 flex items-center gap-6 px-6 overflow-hidden">
                                                <div className="w-12 h-12 rounded-xl bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white font-black text-sm flex-shrink-0 group-hover:rotate-6 transition-transform">
                                                    {portfolio.name?.charAt(0) || "?"}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-black text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-amber-500 transition-colors truncate">
                                                        {portfolio.name}
                                                    </h3>
                                                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 truncate">
                                                        {portfolio.role || "Professional Catalyst"}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Metrics */}
                                            <div className="px-6 border-l border-slate-100 flex items-center gap-4">
                                                <div className="text-right">
                                                    <div className="flex items-center justify-end gap-1.5 text-emerald-600 mb-0.5">
                                                        <TrendingUp className="w-4 h-4" />
                                                        <span className="font-black text-lg tracking-tight">{portfolio.viewCount || 0}</span>
                                                    </div>
                                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Total Encounters</span>
                                                </div>
                                                <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all cursor-pointer">
                                                    <ArrowRight className="w-4 h-4" />
                                                </div>
                                            </div>
                                        </div>
                                    </motion.a>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );

    if (user) {
        return (
            <DashboardLayout>
                <div className="-mt-8 -mx-8">
                    {mainContent}
                </div>
            </DashboardLayout>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {guestHeader}
            {mainContent}

            <AuthDialog
                open={authDialogOpen}
                onOpenChange={setAuthDialogOpen}
                defaultMode={authMode}
            />
        </div>
    );
}
