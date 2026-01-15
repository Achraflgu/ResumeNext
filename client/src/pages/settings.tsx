import { Link } from "wouter";
import DashboardLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Moon, CreditCard, HelpCircle, Crown, MessageCircle, BookOpen } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { UpgradeModal } from "@/components/UpgradeModal";
import { SupportModal } from "@/components/SupportModal";
import { useQueryClient } from "@tanstack/react-query";

export default function SettingsPage() {
    const { theme, toggleTheme } = useTheme();
    const { user } = useAuth();
    const [upgradeOpen, setUpgradeOpen] = useState(false);
    const [supportOpen, setSupportOpen] = useState(false);
    const queryClient = useQueryClient();

    const handleUpgradeSuccess = () => {
        // Refetch user data to get updated plan
        queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    };

    const isPro = user?.plan === "pro";

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-8 max-w-4xl mx-auto">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your application preferences</p>
                </div>

                <div className="grid gap-6">
                    {/* Appearance */}
                    <Card className="dark:bg-slate-800 dark:border-slate-700">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 dark:text-white">
                                <Moon className="w-5 h-5 text-indigo-600" /> Appearance
                            </CardTitle>
                            <CardDescription className="dark:text-slate-400">Customize how ResumeNext looks on your device</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label className="dark:text-white">Dark Mode</Label>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">Switch between light and dark themes</p>
                                </div>
                                <Switch
                                    checked={theme === "dark"}
                                    onCheckedChange={toggleTheme}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Subscription */}
                    <Card className="dark:bg-slate-800 dark:border-slate-700">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 dark:text-white">
                                <CreditCard className="w-5 h-5 text-indigo-600" /> Subscription
                            </CardTitle>
                            <CardDescription className="dark:text-slate-400">Manage your plan and billing details</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isPro ? (
                                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 rounded-lg flex items-center justify-between text-white">
                                    <div className="flex items-center gap-3">
                                        <Crown className="w-8 h-8" />
                                        <div>
                                            <p className="font-bold text-lg">Pro Plan</p>
                                            <p className="text-sm opacity-90">All premium features unlocked</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold">5 DT</p>
                                        <p className="text-sm opacity-80">/month</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-lg">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <p className="font-medium dark:text-white">Free Plan</p>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">Basic features included</p>
                                        </div>
                                        <span className="px-3 py-1 bg-slate-200 dark:bg-slate-600 rounded-full text-sm font-medium dark:text-white">Current</span>
                                    </div>
                                    <div className="border-t border-slate-200 dark:border-slate-600 pt-4">
                                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">Upgrade to Pro for:</p>
                                        <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1 mb-4">
                                            <li>✓ Up to 3 public portfolios</li>
                                            <li>✓ Premium templates</li>
                                            <li>✓ Priority support</li>
                                        </ul>
                                        <Button
                                            onClick={() => setUpgradeOpen(true)}
                                            className="w-full bg-indigo-600 hover:bg-indigo-700"
                                        >
                                            <Crown className="w-4 h-4 mr-2" />
                                            Upgrade to Pro - 5 DT/month
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Support */}
                    <Card className="dark:bg-slate-800 dark:border-slate-700">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 dark:text-white">
                                <HelpCircle className="w-5 h-5 text-indigo-600" /> Support
                            </CardTitle>
                            <CardDescription className="dark:text-slate-400">Get help with ResumeNext</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <BookOpen className="w-5 h-5 text-indigo-600" />
                                    <div>
                                        <Label className="dark:text-white">Help Center</Label>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Browse FAQs and guides</p>
                                    </div>
                                </div>
                                <Link href="/help">
                                    <Button variant="outline" size="sm" className="dark:border-slate-600 dark:text-white cursor-pointer">
                                        Visit
                                    </Button>
                                </Link>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <MessageCircle className="w-5 h-5 text-indigo-600" />
                                    <div>
                                        <Label className="dark:text-white">Contact Support</Label>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Send us a message</p>
                                    </div>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSupportOpen(true)}
                                    className="dark:border-slate-600 dark:text-white"
                                >
                                    Email Us
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <UpgradeModal
                open={upgradeOpen}
                onOpenChange={setUpgradeOpen}
                onSuccess={handleUpgradeSuccess}
            />
            <SupportModal
                open={supportOpen}
                onOpenChange={setSupportOpen}
            />
        </DashboardLayout>
    );
}
