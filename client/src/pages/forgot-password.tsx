import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { Loader2, Mail, ArrowLeft, CheckCircle, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const forgotPasswordSchema = z.object({
    email: z.string().email("Please enter a valid email"),
});

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [resetToken, setResetToken] = useState<string | null>(null);
    const { toast } = useToast();
    const [, setLocation] = useLocation();

    const form = useForm<z.infer<typeof forgotPasswordSchema>>({
        resolver: zodResolver(forgotPasswordSchema),
    });

    const onSubmit = async (data: z.infer<typeof forgotPasswordSchema>) => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: data.email }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to send reset link");
            }

            setIsSubmitted(true);
            // For demo purposes, show the token (in production, this would be sent via email)
            if (result.resetToken) {
                setResetToken(result.resetToken);
            }

            toast({
                title: "Reset link sent!",
                description: "Check below for your reset link.",
            });
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to send reset link",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={true} onOpenChange={() => setLocation("/")}>
            <DialogContent className="sm:max-w-[900px] p-0 overflow-hidden border-0 shadow-2xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
                <div className="grid md:grid-cols-2">
                    {/* Left side - Premium Illustration */}
                    <div className="hidden md:flex relative items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 p-8 overflow-hidden">
                        {/* Decorative elements */}
                        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                        <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-400/20 rounded-full blur-2xl" />
                        <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-indigo-300/20 rounded-full blur-xl" />

                        <div className="relative z-10 text-center space-y-6">
                            {/* Mail Illustration */}
                            <div className="relative mx-auto w-64 h-64 flex items-center justify-center">
                                <div className="relative">
                                    {/* Main envelope */}
                                    <div className="relative w-44 h-32 bg-white rounded-lg shadow-2xl overflow-hidden flex items-center justify-center">
                                        <Mail className="w-16 h-16 text-indigo-600" />
                                    </div>

                                    {/* Floating elements */}
                                    <div className="absolute -top-4 -left-6 w-10 h-10 bg-yellow-400 rounded-lg shadow-lg flex items-center justify-center animate-bounce" style={{ animationDuration: '2s' }}>
                                        <svg className="w-5 h-5 text-yellow-900" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                                        </svg>
                                    </div>

                                    <div className="absolute -bottom-2 -right-8 w-12 h-12 bg-green-400 rounded-full shadow-lg flex items-center justify-center animate-pulse">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </div>

                                {/* Sparkles */}
                                <div className="absolute top-4 right-8 text-white/60 text-xl animate-pulse">✦</div>
                                <div className="absolute bottom-8 left-4 text-white/40 text-sm animate-pulse" style={{ animationDelay: '0.5s' }}>✦</div>
                            </div>

                            <div className="text-white">
                                <h3 className="text-2xl font-bold">Reset Your Password</h3>
                                <p className="text-white/80 mt-2">
                                    We'll send you a link to reset it
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right side - Form */}
                    <div className="p-8 sm:p-10">
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                Forgot Password?
                            </h2>
                            <p className="text-slate-500 dark:text-slate-400 mt-1">
                                Enter your email and we'll send you a reset link
                            </p>
                        </div>

                        {!isSubmitted ? (
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Email Address
                                    </Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="your@example.com"
                                            {...form.register("email")}
                                            className="pl-10 h-11 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                    {form.formState.errors.email && (
                                        <p className="text-sm text-red-500">
                                            {form.formState.errors.email.message}
                                        </p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 text-base font-medium shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl hover:shadow-indigo-500/30"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        "Send Reset Link"
                                    )}
                                </Button>
                            </form>
                        ) : (
                            <div className="text-center py-4">
                                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                                    Check Your Email
                                </h3>
                                <p className="text-slate-600 dark:text-slate-400 mb-6">
                                    If an account exists with that email, you'll receive a reset link.
                                </p>

                                {resetToken && (
                                    <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded-xl p-4 mt-4">
                                        <p className="text-sm text-indigo-700 dark:text-indigo-300 mb-2 font-medium">
                                            Demo Mode - Reset Link:
                                        </p>
                                        <Link
                                            href={`/reset-password?token=${resetToken}`}
                                            className="inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                                        >
                                            Click to Reset Password
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="mt-8 text-center">
                            <button
                                onClick={() => setLocation("/?login=true")}
                                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Login
                            </button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
