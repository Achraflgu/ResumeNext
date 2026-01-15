import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Check, Loader2, Crown, Zap, Globe, Palette } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UpgradeModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function UpgradeModal({ open, onOpenChange, onSuccess }: UpgradeModalProps) {
    const [step, setStep] = useState<"info" | "payment" | "processing" | "success">("info");
    const [cardNumber, setCardNumber] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvv, setCvv] = useState("");
    const { toast } = useToast();

    const handlePayment = async () => {
        // Validate card (basic fake validation)
        if (cardNumber.replace(/\s/g, "").length !== 16) {
            toast({ variant: "destructive", title: "Invalid card number", description: "Please enter a valid 16-digit card number" });
            return;
        }
        if (!expiry || !cvv) {
            toast({ variant: "destructive", title: "Missing information", description: "Please fill all payment details" });
            return;
        }

        setStep("processing");

        // Fake processing delay
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Fake success - update user plan
        try {
            const token = localStorage.getItem("auth_token");
            const response = await fetch("/api/auth/upgrade", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ plan: "pro" }),
            });

            if (!response.ok) {
                throw new Error("Upgrade failed");
            }

            setStep("success");
            onSuccess?.();
        } catch (error) {
            console.error("Upgrade error:", error);
            toast({ variant: "destructive", title: "Payment failed", description: "Please try again" });
            setStep("payment");
        }
    };

    const formatCardNumber = (value: string) => {
        const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
        const matches = v.match(/\d{4,16}/g);
        const match = (matches && matches[0]) || "";
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        return parts.length ? parts.join(" ") : value;
    };

    const handleClose = () => {
        const wasSuccess = step === "success";
        setStep("info");
        setCardNumber("");
        setExpiry("");
        setCvv("");
        onOpenChange(false);
        // Force page reload after successful upgrade to refresh user data
        if (wasSuccess) {
            window.location.reload();
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                {step === "info" && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-2xl">
                                <Crown className="w-6 h-6 text-amber-500" /> Upgrade to Pro
                            </DialogTitle>
                            <DialogDescription>
                                Unlock all premium features for your career success
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-4">
                            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-xl shadow-lg shadow-indigo-500/20">
                                <div className="text-3xl font-bold mb-1">5 DT<span className="text-lg font-normal opacity-80">/month</span></div>
                                <p className="text-indigo-100 text-sm">Tunisian Dinar</p>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-lg border border-transparent dark:border-white/5">
                                    <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    <div>
                                        <p className="font-medium text-slate-900 dark:text-white">3 Public Portfolios</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Share up to 3 different resumes</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-lg border border-transparent dark:border-white/5">
                                    <Palette className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    <div>
                                        <p className="font-medium text-slate-900 dark:text-white">Premium Templates</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Access all exclusive designs</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-lg border border-transparent dark:border-white/5">
                                    <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    <div>
                                        <p className="font-medium text-slate-900 dark:text-white">Priority Support</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Get help faster when you need it</p>
                                    </div>
                                </div>
                            </div>

                            <Button onClick={() => setStep("payment")} className="w-full h-12 bg-indigo-600 hover:bg-indigo-700">
                                Continue to Payment
                            </Button>
                        </div>
                    </>
                )}

                {step === "payment" && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-indigo-600" /> Payment Details
                            </DialogTitle>
                            <DialogDescription>
                                Enter your card information to complete the upgrade
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Card Number</Label>
                                <Input
                                    placeholder="1234 5678 9012 3456"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                    maxLength={19}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Expiry Date</Label>
                                    <Input
                                        placeholder="MM/YY"
                                        value={expiry}
                                        onChange={(e) => setExpiry(e.target.value)}
                                        maxLength={5}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>CVV</Label>
                                    <Input
                                        placeholder="123"
                                        value={cvv}
                                        onChange={(e) => setCvv(e.target.value)}
                                        maxLength={4}
                                        type="password"
                                    />
                                </div>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-lg flex justify-between items-center">
                                <span className="text-slate-600">Total</span>
                                <span className="text-xl font-bold">5 DT</span>
                            </div>

                            <Button onClick={handlePayment} className="w-full h-12 bg-indigo-600 hover:bg-indigo-700">
                                Pay 5 DT
                            </Button>
                            <Button variant="ghost" onClick={() => setStep("info")} className="w-full">
                                Back
                            </Button>
                        </div>
                    </>
                )}

                {step === "processing" && (
                    <div className="py-12 text-center">
                        <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
                        <p className="text-lg font-medium">Processing your payment...</p>
                        <p className="text-slate-500">Please wait</p>
                    </div>
                )}

                {step === "success" && (
                    <div className="py-12 text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Welcome to Pro! 🎉</h3>
                        <p className="text-slate-500 mb-6">Your account has been upgraded successfully</p>
                        <Button onClick={handleClose} className="bg-indigo-600 hover:bg-indigo-700">
                            Start Using Pro Features
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
