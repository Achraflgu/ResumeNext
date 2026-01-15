import { useState, useEffect } from "react";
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
import { Link, useLocation, useSearch } from "wouter";
import { Loader2, Lock, CheckCircle, XCircle, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const resetPasswordSchema = z.object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

export default function ResetPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isError, setIsError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [, setLocation] = useLocation();
    const search = useSearch();
    const { toast } = useToast();

    // Get token from URL
    const token = new URLSearchParams(search).get("token");

    const form = useForm<z.infer<typeof resetPasswordSchema>>({
        resolver: zodResolver(resetPasswordSchema),
    });

    useEffect(() => {
        if (!token) {
            setIsError(true);
            setErrorMessage("Invalid or missing reset token. Please request a new reset link.");
        }
    }, [token]);

    const onSubmit = async (data: z.infer<typeof resetPasswordSchema>) => {
        if (!token) return;

        setIsLoading(true);
        try {
            const response = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    token,
                    password: data.password,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to reset password");
            }

            setIsSuccess(true);
            toast({
                title: "Password reset successful!",
                description: "You can now login with your new password.",
            });

            // Redirect to login after 3 seconds
            setTimeout(() => {
                setLocation("/?login=true");
            }, 3000);
        } catch (error: any) {
            setIsError(true);
            setErrorMessage(error.message || "Failed to reset password");
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to reset password",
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
                            {/* Lock Illustration */}
                            <div className="relative mx-auto w-64 h-64 flex items-center justify-center">
                                <div className="relative">
                                    {/* Main lock */}
                                    <div className="relative w-44 h-44 bg-white rounded-2xl shadow-2xl overflow-hidden flex items-center justify-center">
                                        <Lock className="w-20 h-20 text-indigo-600" />
                                    </div>

                                    {/* Floating elements */}
                                    <div className="absolute -top-4 -left-6 w-10 h-10 bg-yellow-400 rounded-lg shadow-lg flex items-center justify-center animate-bounce" style={{ animationDuration: '2s' }}>
                                        <svg className="w-5 h-5 text-yellow-900" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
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
                                <h3 className="text-2xl font-bold">Create New Password</h3>
                                <p className="text-white/80 mt-2">
                                    Make it strong and memorable
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right side - Form */}
                    <div className="p-8 sm:p-10">
                        {isSuccess ? (
                            <div className="text-center py-8">
                                <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                                    Password Reset Successfully!
                                </h2>
                                <p className="text-slate-600 dark:text-slate-400 mb-6">
                                    Redirecting you to login...
                                </p>
                                <Button
                                    onClick={() => setLocation("/?login=true")}
                                    className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                    Go to Login Now
                                </Button>
                            </div>
                        ) : isError ? (
                            <div className="text-center py-8">
                                <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                                    Reset Failed
                                </h2>
                                <p className="text-slate-600 dark:text-slate-400 mb-6">
                                    {errorMessage}
                                </p>
                                <Link href="/forgot-password">
                                    <Button className="bg-indigo-600 hover:bg-indigo-700">
                                        Request New Reset Link
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="mb-8">
                                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                        Reset Password
                                    </h2>
                                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                                        Enter your new password below
                                    </p>
                                </div>

                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                                    <div className="space-y-2">
                                        <Label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                            New Password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <Input
                                                id="password"
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Enter new password"
                                                {...form.register("password")}
                                                className="pl-10 pr-10 h-11 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white focus:border-indigo-500 focus:ring-indigo-500"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            >
                                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                        {form.formState.errors.password && (
                                            <p className="text-sm text-red-500">
                                                {form.formState.errors.password.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                            Confirm Password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <Input
                                                id="confirmPassword"
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Confirm new password"
                                                {...form.register("confirmPassword")}
                                                className="pl-10 h-11 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white focus:border-indigo-500 focus:ring-indigo-500"
                                            />
                                        </div>
                                        {form.formState.errors.confirmPassword && (
                                            <p className="text-sm text-red-500">
                                                {form.formState.errors.confirmPassword.message}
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
                                                Resetting...
                                            </>
                                        ) : (
                                            "Reset Password"
                                        )}
                                    </Button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
