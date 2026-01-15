import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Mail, Lock, User, Loader2, Send, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface AuthDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    defaultMode?: "signin" | "signup";
}

export function AuthDialog({ open, onOpenChange, defaultMode = "signin" }: AuthDialogProps) {
    const [mode, setMode] = useState<"signin" | "signup">(defaultMode);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [showVerificationSent, setShowVerificationSent] = useState(false);
    const [showVerificationNeeded, setShowVerificationNeeded] = useState(false);
    const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
    const [isResending, setIsResending] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        name: "",
        password: "",
        confirmPassword: "",
    });

    const { login, register: registerUser, user, isAuthenticated } = useAuth();
    const { toast } = useToast();
    const [, setLocation] = useLocation();

    // Reset mode when dialog opens
    useEffect(() => {
        if (open) {
            setMode(defaultMode);
            setShowVerificationSent(false);
            setShowVerificationNeeded(false);
            setUnverifiedEmail(null);
            setEmailSent(false);
        }
    }, [open, defaultMode]);

    // If user is already logged in and dialog opens, redirect to dashboard
    useEffect(() => {
        if (open && isAuthenticated && user) {
            onOpenChange(false);
            // Always redirect to dashboard, admin can access admin panel from dropdown
            setLocation("/dashboard");
        }
    }, [open, isAuthenticated, user, onOpenChange, setLocation]);

    const handleResendVerification = async () => {
        if (!unverifiedEmail) return;
        setIsResending(true);
        try {
            const response = await fetch("/api/auth/resend-verification-public", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: unverifiedEmail }),
            });
            const result = await response.json();
            if (response.ok) {
                setEmailSent(true);
                toast({
                    title: "Verification email sent! ✉️",
                    description: "Please check your inbox.",
                });
            } else {
                throw new Error(result.message);
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Failed to resend",
                description: error.message || "Please try again later.",
            });
        } finally {
            setIsResending(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (mode === "signin") {
                await login(formData.email, formData.password);
                toast({
                    title: "Welcome back!",
                    description: "You've been successfully logged in.",
                });
                onOpenChange(false);
                setLocation("/dashboard");
            } else {
                if (formData.password !== formData.confirmPassword) {
                    toast({
                        variant: "destructive",
                        title: "Passwords don't match",
                        description: "Please make sure your passwords match.",
                    });
                    setIsLoading(false);
                    return;
                }
                const result = await registerUser(formData.email, formData.username, formData.password, formData.name);

                if (result.requiresVerification) {
                    // Show verification sent view
                    setShowVerificationSent(true);
                    setUnverifiedEmail(formData.email);
                } else if (result.token) {
                    // Auto-verified (email service unavailable in development)
                    toast({
                        title: "Account created! 🎉",
                        description: result.message || "Welcome to ResumeNext.",
                    });
                    onOpenChange(false);
                    setLocation("/dashboard");
                } else {
                    // Fallback
                    toast({
                        title: "Account created!",
                        description: "Welcome to ResumeNext.",
                    });
                    onOpenChange(false);
                    setLocation("/dashboard");
                }
            }
        } catch (error: any) {
            // Check if it's an unverified email error
            if (error.message?.includes("verify your email")) {
                setUnverifiedEmail(formData.email);
                setShowVerificationNeeded(true);
            } else {
                toast({
                    variant: "destructive",
                    title: mode === "signin" ? "Login failed" : "Registration failed",
                    description: error.message || "An error occurred",
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSignIn = () => {
        window.location.href = "/api/auth/google";
    };

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[900px] p-0 overflow-hidden border-0 shadow-2xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
                    <div className="grid md:grid-cols-2">
                        {/* Left side - Premium Illustration */}
                        <div className="hidden md:flex relative items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 p-8 overflow-hidden">
                            {/* Decorative elements */}
                            <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                            <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-400/20 rounded-full blur-2xl" />
                            <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-indigo-300/20 rounded-full blur-xl" />

                            <div className="relative z-10 text-center space-y-6">
                                {/* Resume/Document Illustration */}
                                <div className="relative mx-auto w-64 h-64 flex items-center justify-center">
                                    {/* Main Resume Document */}
                                    <div className="relative">
                                        {/* Shadow document behind */}
                                        <div className="absolute -right-4 -bottom-4 w-40 h-52 bg-white/20 rounded-lg transform rotate-6" />

                                        {/* Main document */}
                                        <div className="relative w-44 h-56 bg-white rounded-lg shadow-2xl overflow-hidden">
                                            {/* Header bar */}
                                            <div className="h-12 bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                                                <div className="w-16 h-16 -mb-8 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                                                    <User className="w-8 h-8 text-indigo-600" />
                                                </div>
                                            </div>

                                            {/* Content lines */}
                                            <div className="pt-10 px-4 space-y-2">
                                                <div className="h-2.5 bg-slate-200 rounded-full w-3/4 mx-auto" />
                                                <div className="h-2 bg-slate-100 rounded-full w-1/2 mx-auto" />
                                                <div className="h-px bg-slate-200 my-3" />
                                                <div className="space-y-1.5">
                                                    <div className="h-1.5 bg-slate-100 rounded w-full" />
                                                    <div className="h-1.5 bg-slate-100 rounded w-5/6" />
                                                    <div className="h-1.5 bg-slate-100 rounded w-4/6" />
                                                </div>
                                                <div className="h-px bg-slate-200 my-3" />
                                                <div className="space-y-1.5">
                                                    <div className="h-1.5 bg-slate-100 rounded w-full" />
                                                    <div className="h-1.5 bg-slate-100 rounded w-3/4" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Floating elements */}
                                        <div className="absolute -top-4 -left-6 w-10 h-10 bg-yellow-400 rounded-lg shadow-lg flex items-center justify-center animate-bounce" style={{ animationDuration: '2s' }}>
                                            <svg className="w-5 h-5 text-yellow-900" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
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
                                    <h3 className="text-2xl font-bold">
                                        {mode === "signin" ? "Welcome Back !" : "Join ResumeNext"}
                                    </h3>
                                    <p className="text-white/80 mt-2">
                                        {mode === "signin"
                                            ? "Build your professional resume"
                                            : "Start creating your perfect resume today"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Right side - Form */}
                        <div className="p-8 sm:p-10">
                            {showVerificationSent ? (
                                /* Verification Email Sent View */
                                <div className="text-center py-6">
                                    <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
                                        <Mail className="w-10 h-10 text-white" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                                        Check Your Email! ✉️
                                    </h2>
                                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                                        We've sent a verification link to
                                    </p>
                                    <p className="font-semibold text-indigo-600 mb-6">
                                        {unverifiedEmail}
                                    </p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
                                        Click the link in the email to verify your account and start building your resume.
                                    </p>
                                    <div className="space-y-3">
                                        <Button
                                            onClick={() => {
                                                setShowVerificationSent(false);
                                                setMode("signin");
                                            }}
                                            className="w-full bg-indigo-600 hover:bg-indigo-700"
                                        >
                                            Back to Login
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={handleResendVerification}
                                            disabled={isResending}
                                            className="w-full"
                                        >
                                            {isResending ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Sending...
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="w-4 h-4 mr-2" />
                                                    Resend Verification Email
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            ) : showVerificationNeeded ? (
                                /* Email Not Verified - Resend View (for login attempt with unverified email) */
                                <div className="text-center py-6">
                                    <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-amber-500/30">
                                        <Mail className="w-10 h-10 text-white" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                                        Verify Your Email
                                    </h2>
                                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                                        We need to verify your email before you can login
                                    </p>
                                    <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 mb-6">
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Verification email will be sent to:</p>
                                        <p className="font-semibold text-indigo-600 text-lg">{unverifiedEmail}</p>
                                    </div>

                                    {emailSent ? (
                                        <div className="text-center py-4">
                                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <CheckCircle className="w-8 h-8 text-green-600" />
                                            </div>
                                            <p className="text-green-700 dark:text-green-400 font-medium mb-2">Email Sent!</p>
                                            <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">
                                                Check your inbox and click the verification link.
                                            </p>
                                            <Button
                                                onClick={() => {
                                                    setShowVerificationNeeded(false);
                                                    setEmailSent(false);
                                                }}
                                                className="w-full bg-indigo-600 hover:bg-indigo-700"
                                            >
                                                Back to Login
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                                Didn't receive the email? Check your spam folder or click below to resend.
                                            </p>
                                            <Button
                                                onClick={handleResendVerification}
                                                disabled={isResending}
                                                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                                            >
                                                {isResending ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                        Sending...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Send className="w-4 h-4 mr-2" />
                                                        Resend Verification Email
                                                    </>
                                                )}
                                            </Button>
                                            <Button
                                                variant="outline"
                                                onClick={() => {
                                                    setShowVerificationNeeded(false);
                                                    setUnverifiedEmail(null);
                                                }}
                                                className="w-full"
                                            >
                                                Back to Login
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                /* Normal Login/Signup Form */
                                <>
                                    <div className="mb-8">
                                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                            {mode === "signin" ? "Welcome Back !" : "Create Account"}
                                        </h2>
                                        <p className="text-slate-500 dark:text-slate-400 mt-1">
                                            {mode === "signin" ? (
                                                <>
                                                    Are you new to ResumeNext?{" "}
                                                    <button
                                                        onClick={() => setMode("signup")}
                                                        className="text-indigo-600 hover:text-indigo-700 font-medium hover:underline"
                                                    >
                                                        Create Account
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    Already have an account?{" "}
                                                    <button
                                                        onClick={() => setMode("signin")}
                                                        className="text-indigo-600 hover:text-indigo-700 font-medium hover:underline"
                                                    >
                                                        Sign In
                                                    </button>
                                                </>
                                            )}
                                        </p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-5">
                                        {/* Email Address */}
                                        <div className="space-y-2">
                                            <Label htmlFor="auth-email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                                Email Address
                                            </Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                                <Input
                                                    id="auth-email"
                                                    type="email"
                                                    placeholder="your@example.com"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="pl-10 h-11 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white focus:border-indigo-500 focus:ring-indigo-500"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        {/* Username (Sign Up only) */}
                                        {mode === "signup" && (
                                            <>
                                                <div className="space-y-2">
                                                    <Label htmlFor="auth-username" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                                        Username
                                                    </Label>
                                                    <div className="relative">
                                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                                        <Input
                                                            id="auth-username"
                                                            type="text"
                                                            placeholder="johndoe"
                                                            value={formData.username}
                                                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                                            className="pl-10 h-11 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white focus:border-indigo-500 focus:ring-indigo-500"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="auth-name" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                                        Full Name (Optional)
                                                    </Label>
                                                    <Input
                                                        id="auth-name"
                                                        type="text"
                                                        placeholder="John Doe"
                                                        value={formData.name}
                                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                        className="h-11 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white focus:border-indigo-500 focus:ring-indigo-500"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {/* Password */}
                                        <div className="space-y-2">
                                            <Label htmlFor="auth-password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                                Password
                                            </Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                                <Input
                                                    id="auth-password"
                                                    type={showPassword ? "text" : "password"}
                                                    placeholder="Enter Password"
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                    className="pl-10 pr-10 h-11 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white focus:border-indigo-500 focus:ring-indigo-500"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                                >
                                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Confirm Password (Sign Up only) */}
                                        {mode === "signup" && (
                                            <div className="space-y-2">
                                                <Label htmlFor="auth-confirm" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                                    Confirm Password
                                                </Label>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                                    <Input
                                                        id="auth-confirm"
                                                        type={showPassword ? "text" : "password"}
                                                        placeholder="Confirm Password"
                                                        value={formData.confirmPassword}
                                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                                        className="pl-10 h-11 border-slate-200 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white focus:border-indigo-500 focus:ring-indigo-500"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* Remember Me & Forgot Password (Sign In only) */}
                                        {mode === "signin" && (
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id="remember"
                                                        checked={rememberMe}
                                                        onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                                                    />
                                                    <label
                                                        htmlFor="remember"
                                                        className="text-sm text-slate-600 dark:text-slate-400 cursor-pointer"
                                                    >
                                                        Remember me
                                                    </label>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                                                    onClick={() => {
                                                        onOpenChange(false);
                                                        setLocation("/forgot-password");
                                                    }}
                                                >
                                                    Forgot Password?
                                                </button>
                                            </div>
                                        )}

                                        {/* Submit Button */}
                                        <Button
                                            type="submit"
                                            className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 text-base font-medium shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl hover:shadow-indigo-500/30"
                                            disabled={isLoading}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Loading...
                                                </>
                                            ) : mode === "signin" ? (
                                                "Login Now"
                                            ) : (
                                                "Create Account"
                                            )}
                                        </Button>

                                        {/* Divider */}
                                        <div className="relative my-6">
                                            <div className="absolute inset-0 flex items-center">
                                                <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
                                            </div>
                                            <div className="relative flex justify-center text-sm">
                                                <span className="px-4 bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400">or</span>
                                            </div>
                                        </div>

                                        {/* Google Sign In */}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full h-12 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium mb-3"
                                            onClick={handleGoogleSignIn}
                                        >
                                            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                                                <path
                                                    fill="#4285F4"
                                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                                />
                                                <path
                                                    fill="#34A853"
                                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                                />
                                                <path
                                                    fill="#FBBC05"
                                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                                />
                                                <path
                                                    fill="#EA4335"
                                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                                />
                                            </svg>
                                            Sign in with Google
                                        </Button>

                                        {/* GitHub Sign In */}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full h-12 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium"
                                            onClick={() => window.location.href = "/api/auth/github"}
                                        >
                                            <svg className="w-5 h-5 mr-3 fill-current" viewBox="0 0 24 24">
                                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                            </svg>
                                            Sign in with GitHub
                                        </Button>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
