import DashboardLayout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    HelpCircle, Search, FileText, CreditCard, User, Settings,
    ChevronRight, MessageCircle, Mail, ExternalLink
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";

const faqs = [
    {
        category: "Getting Started",
        icon: FileText,
        questions: [
            { q: "How do I create my first resume?", a: "Go to Dashboard and click 'Create New Resume'. Follow the step-by-step builder to add your information." },
            { q: "Can I use multiple templates?", a: "Yes! You can change templates anytime from the resume builder. Free users get basic templates, Pro users get all premium templates." },
            { q: "How do I share my resume?", a: "Set a resume as your public portfolio from 'My Resumes' page, then share your unique link: yourdomain/p/username" },
        ]
    },
    {
        category: "Account & Billing",
        icon: CreditCard,
        questions: [
            { q: "What's included in the Free plan?", a: "Free plan includes 1 public portfolio, basic templates, and unlimited resume saves." },
            { q: "What's included in Pro?", a: "Pro plan (5 DT/month) includes 3 public portfolios, all premium templates, and priority support." },
            { q: "How do I upgrade to Pro?", a: "Go to Settings > Subscription and click 'Upgrade to Pro'. Enter your payment details to complete." },
        ]
    },
    {
        category: "Profile & Settings",
        icon: User,
        questions: [
            { q: "How do I change my password?", a: "Go to Profile page and click 'Change Password' in the Security section." },
            { q: "Can I change my username?", a: "Username cannot be changed after registration. Contact support if absolutely necessary." },
            { q: "How do I enable dark mode?", a: "Go to Settings > Appearance and toggle the Dark Mode switch." },
        ]
    },
];

export default function HelpCenterPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const { theme } = useTheme();
    const isDark = theme === "dark";

    const filteredFaqs = faqs.map(category => ({
        ...category,
        questions: category.questions.filter(
            faq => faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
                faq.a.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(category => category.questions.length > 0);

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-8 max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center py-8">
                    <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <HelpCircle className="w-8 h-8 text-indigo-600" />
                    </div>
                    <h1 className={`text-3xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>Help Center</h1>
                    <p className={`mt-2 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        Find answers to common questions about ResumeNext
                    </p>
                </div>

                {/* Search */}
                <div className="relative max-w-xl mx-auto w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                        placeholder="Search for help..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`pl-12 h-12 text-lg ${isDark ? "bg-slate-800 border-slate-700" : ""}`}
                    />
                </div>

                {/* FAQ Categories */}
                <div className="grid gap-6">
                    {filteredFaqs.map((category) => (
                        <Card key={category.category} className={isDark ? "bg-slate-800 border-slate-700" : ""}>
                            <CardHeader>
                                <CardTitle className={`flex items-center gap-2 ${isDark ? "text-white" : ""}`}>
                                    <category.icon className="w-5 h-5 text-indigo-600" />
                                    {category.category}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {category.questions.map((faq, idx) => (
                                    <details key={idx} className="group">
                                        <summary className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-colors ${isDark ? "bg-slate-700 hover:bg-slate-600" : "bg-slate-50 hover:bg-slate-100"}`}>
                                            <span className={`font-medium ${isDark ? "text-white" : "text-slate-900"}`}>{faq.q}</span>
                                            <ChevronRight className={`w-5 h-5 transition-transform group-open:rotate-90 ${isDark ? "text-slate-400" : "text-slate-500"}`} />
                                        </summary>
                                        <div className={`mt-2 p-4 rounded-lg ${isDark ? "bg-slate-700/50" : "bg-slate-50/50"}`}>
                                            <p className={isDark ? "text-slate-300" : "text-slate-600"}>{faq.a}</p>
                                        </div>
                                    </details>
                                ))}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Still Need Help */}
                <Card className={`${isDark ? "bg-gradient-to-r from-indigo-900 to-purple-900 border-indigo-700" : "bg-gradient-to-r from-indigo-500 to-purple-600"} text-white border-none`}>
                    <CardContent className="p-8 text-center">
                        <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-90" />
                        <h3 className="text-xl font-bold mb-2">Still need help?</h3>
                        <p className="text-indigo-100 mb-6">Our support team is here to assist you</p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Link href="/settings">
                                <button className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-lg font-medium hover:bg-indigo-50 transition-colors cursor-pointer">
                                    <Mail className="w-5 h-5" />
                                    Contact Support
                                </button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Links */}
                <div className="grid md:grid-cols-3 gap-4">
                    <Link href="/dashboard">
                        <div className={`p-4 rounded-lg border flex items-center gap-3 cursor-pointer transition-colors ${isDark ? "bg-slate-800 border-slate-700 hover:bg-slate-700" : "bg-white border-slate-200 hover:bg-slate-50"}`}>
                            <FileText className="w-5 h-5 text-indigo-600" />
                            <span className={isDark ? "text-white" : "text-slate-900"}>Dashboard</span>
                            <ExternalLink className={`w-4 h-4 ml-auto ${isDark ? "text-slate-500" : "text-slate-400"}`} />
                        </div>
                    </Link>
                    <Link href="/settings">
                        <div className={`p-4 rounded-lg border flex items-center gap-3 cursor-pointer transition-colors ${isDark ? "bg-slate-800 border-slate-700 hover:bg-slate-700" : "bg-white border-slate-200 hover:bg-slate-50"}`}>
                            <Settings className="w-5 h-5 text-indigo-600" />
                            <span className={isDark ? "text-white" : "text-slate-900"}>Settings</span>
                            <ExternalLink className={`w-4 h-4 ml-auto ${isDark ? "text-slate-500" : "text-slate-400"}`} />
                        </div>
                    </Link>
                    <Link href="/profile">
                        <div className={`p-4 rounded-lg border flex items-center gap-3 cursor-pointer transition-colors ${isDark ? "bg-slate-800 border-slate-700 hover:bg-slate-700" : "bg-white border-slate-200 hover:bg-slate-50"}`}>
                            <User className="w-5 h-5 text-indigo-600" />
                            <span className={isDark ? "text-white" : "text-slate-900"}>Profile</span>
                            <ExternalLink className={`w-4 h-4 ml-auto ${isDark ? "text-slate-500" : "text-slate-400"}`} />
                        </div>
                    </Link>
                </div>
            </div>
        </DashboardLayout>
    );
}
