import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Send, CheckCircle, Mail, User, Building, Phone, MessageSquare } from "lucide-react";

interface ContactModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    userId: string;
    resumeId: string;
    recipientName: string;
}

export function ContactModal({ open, onOpenChange, userId, resumeId, recipientName }: ContactModalProps) {
    const [step, setStep] = useState<"form" | "sending" | "success">("form");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [company, setCompany] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!name || !email || !message) {
            setError("Please fill in all required fields");
            return;
        }

        if (message.length < 10) {
            setError("Message must be at least 10 characters");
            return;
        }

        setStep("sending");

        try {
            const response = await fetch("/api/contacts/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId,
                    resumeId,
                    name,
                    email,
                    phone: phone || undefined,
                    company: company || undefined,
                    message,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Failed to send message");
            }

            setStep("success");
        } catch (err: any) {
            setError(err.message || "Failed to send message");
            setStep("form");
        }
    };

    const handleClose = () => {
        setStep("form");
        setName("");
        setEmail("");
        setPhone("");
        setCompany("");
        setMessage("");
        setError("");
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                {step === "form" && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-2xl">
                                <Mail className="w-6 h-6 text-indigo-600" />
                                Get in Touch
                            </DialogTitle>
                            <DialogDescription>
                                Send a message to {recipientName}. They'll receive your contact information and message.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="flex items-center gap-1">
                                        <User className="w-3 h-3" /> Name *
                                    </Label>
                                    <Input
                                        id="name"
                                        placeholder="Your name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="flex items-center gap-1">
                                        <Mail className="w-3 h-3" /> Email *
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="your@email.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="flex items-center gap-1">
                                        <Phone className="w-3 h-3" /> Phone
                                    </Label>
                                    <Input
                                        id="phone"
                                        placeholder="+1 234 567 8900"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="company" className="flex items-center gap-1">
                                        <Building className="w-3 h-3" /> Company
                                    </Label>
                                    <Input
                                        id="company"
                                        placeholder="Your company"
                                        value={company}
                                        onChange={(e) => setCompany(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="message" className="flex items-center gap-1">
                                    <MessageSquare className="w-3 h-3" /> Message *
                                </Label>
                                <Textarea
                                    id="message"
                                    placeholder="Hi! I came across your portfolio and would love to discuss..."
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    rows={4}
                                    required
                                />
                                <p className="text-xs text-slate-500">{message.length}/500 characters</p>
                            </div>

                            {error && (
                                <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-md">{error}</p>
                            )}

                            <div className="flex gap-3 pt-2">
                                <Button type="button" variant="outline" className="flex-1" onClick={handleClose}>
                                    Cancel
                                </Button>
                                <Button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                                    <Send className="w-4 h-4 mr-2" />
                                    Send Message
                                </Button>
                            </div>
                        </form>
                    </>
                )}

                {step === "sending" && (
                    <div className="py-12 text-center">
                        <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
                        <p className="text-lg font-medium">Sending your message...</p>
                        <p className="text-slate-500">Please wait</p>
                    </div>
                )}

                {step === "success" && (
                    <div className="py-12 text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Message Sent! 🎉</h3>
                        <p className="text-slate-500 mb-6">{recipientName} will receive your message and contact details.</p>
                        <Button onClick={handleClose} className="bg-indigo-600 hover:bg-indigo-700">
                            Close
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
