import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Link, useLocation, useSearch } from "wouter";
import { Loader2, CheckCircle, XCircle, Mail } from "lucide-react";

export default function VerifyEmailPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSuccess, setIsSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [, setLocation] = useLocation();
    const search = useSearch();

    // Get token from URL
    const token = new URLSearchParams(search).get("token");

    useEffect(() => {
        if (token) {
            verifyEmail(token);
        } else {
            setIsLoading(false);
            setErrorMessage("Invalid or missing verification token.");
        }
    }, [token]);

    const verifyEmail = async (verificationToken: string) => {
        try {
            const response = await fetch(`/api/auth/verify-email?token=${verificationToken}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Verification failed");
            }

            setIsSuccess(true);

            // Redirect to login after 3 seconds
            setTimeout(() => {
                setLocation("/?login=true");
            }, 3000);
        } catch (error: any) {
            setErrorMessage(error.message || "Failed to verify email");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={true} onOpenChange={() => setLocation("/")}>
            <DialogContent className="sm:max-w-[900px] p-0 overflow-hidden border-0 shadow-2xl">
                <div className="grid md:grid-cols-2">
                    {/* Left side - Premium Illustration */}
                    <div className="hidden md:flex relative items-center justify-center bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 p-8 overflow-hidden">
                        {/* Decorative elements */}
                        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                        <div className="absolute bottom-20 right-10 w-40 h-40 bg-teal-400/20 rounded-full blur-2xl" />
                        <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-emerald-300/20 rounded-full blur-xl" />

                        <div className="relative z-10 text-center space-y-6">
                            {/* Email Illustration */}
                            <div className="relative mx-auto w-64 h-64 flex items-center justify-center">
                                <div className="relative">
                                    {/* Main check circle */}
                                    <div className="relative w-44 h-44 bg-white rounded-full shadow-2xl overflow-hidden flex items-center justify-center">
                                        {isLoading ? (
                                            <Loader2 className="w-20 h-20 text-emerald-600 animate-spin" />
                                        ) : isSuccess ? (
                                            <CheckCircle className="w-24 h-24 text-emerald-600" />
                                        ) : (
                                            <XCircle className="w-24 h-24 text-red-500" />
                                        )}
                                    </div>

                                    {/* Floating elements */}
                                    <div className="absolute -top-4 -left-6 w-10 h-10 bg-yellow-400 rounded-lg shadow-lg flex items-center justify-center animate-bounce" style={{ animationDuration: '2s' }}>
                                        <Mail className="w-5 h-5 text-yellow-900" />
                                    </div>

                                    <div className="absolute -bottom-2 -right-8 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center animate-pulse">
                                        <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                                    {isLoading ? "Verifying..." : isSuccess ? "Email Verified!" : "Verification Failed"}
                                </h3>
                                <p className="text-white/80 mt-2">
                                    {isLoading ? "Please wait..." : isSuccess ? "Your account is ready!" : "Something went wrong"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right side - Status */}
                    <div className="p-8 sm:p-10 flex flex-col items-center justify-center min-h-[400px]">
                        {isLoading ? (
                            <div className="text-center">
                                <Loader2 className="w-16 h-16 text-emerald-600 animate-spin mx-auto mb-6" />
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                                    Verifying Your Email
                                </h2>
                                <p className="text-slate-500">
                                    Please wait while we verify your email address...
                                </p>
                            </div>
                        ) : isSuccess ? (
                            <div className="text-center">
                                <CheckCircle className="w-20 h-20 text-emerald-500 mx-auto mb-6" />
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                                    Email Verified Successfully! 🎉
                                </h2>
                                <p className="text-slate-600 mb-6">
                                    Your email has been verified. Redirecting you to login...
                                </p>
                                <Button
                                    onClick={() => setLocation("/?login=true")}
                                    className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-500/25"
                                >
                                    Go to Login Now
                                </Button>
                            </div>
                        ) : (
                            <div className="text-center">
                                <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                                    Verification Failed
                                </h2>
                                <p className="text-slate-600 mb-6">
                                    {errorMessage}
                                </p>
                                <div className="space-y-3">
                                    <Button
                                        onClick={() => setLocation("/?login=true")}
                                        className="bg-indigo-600 hover:bg-indigo-700 w-full"
                                    >
                                        Go to Login
                                    </Button>
                                    <p className="text-sm text-slate-500">
                                        Need a new verification link?{" "}
                                        <Link href="/?login=true" className="text-indigo-600 hover:underline">
                                            Login and request one
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
