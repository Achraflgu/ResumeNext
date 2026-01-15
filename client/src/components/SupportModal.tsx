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
import { Textarea } from "@/components/ui/textarea";
import { Mail, Send, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface SupportModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SupportModal({ open, onOpenChange }: SupportModalProps) {
    const [subject, setSubject] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const { toast } = useToast();
    const { user } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!subject || !email || !message) {
            toast({ variant: "destructive", title: "Missing information", description: "Please fill all fields" });
            return;
        }

        setIsSubmitting(true);

        try {
            await api.sendSupportMessage({
                subject,
                email,
                message,
                userId: user?.id
            });

            setIsSuccess(true);
            setTimeout(() => {
                setIsSuccess(false);
                setSubject("");
                setEmail("");
                setMessage("");
                onOpenChange(false);
                toast({ title: "Message sent! 📨", description: "We'll get back to you within 24 hours" });
            }, 2000);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to send message. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isSubmitting) {
            setIsSuccess(false);
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                {!isSuccess ? (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Mail className="w-5 h-5 text-indigo-600" /> Contact Support
                            </DialogTitle>
                            <DialogDescription>
                                Have a question or need help? Send us a message and we'll respond within 24 hours.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleSubmit} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Subject</Label>
                                <Select value={subject} onValueChange={setSubject}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a topic" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="general">General Question</SelectItem>
                                        <SelectItem value="billing">Billing & Subscription</SelectItem>
                                        <SelectItem value="technical">Technical Issue</SelectItem>
                                        <SelectItem value="feature">Feature Request</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Your Email</Label>
                                <Input
                                    type="email"
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Message</Label>
                                <Textarea
                                    placeholder="Describe your issue or question..."
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    rows={5}
                                />
                            </div>

                            <Button type="submit" className="w-full h-11 bg-indigo-600 hover:bg-indigo-700" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <>Sending...</>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" /> Send Message
                                    </>
                                )}
                            </Button>
                        </form>
                    </>
                ) : (
                    <div className="py-12 text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Message Sent! 📨</h3>
                        <p className="text-slate-500">We'll get back to you within 24 hours</p>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
