import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import CVPreview from "@/components/cv-preview";
import { Loader2, AlertCircle, Eye, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function SecretPortfolio() {
    const params = useParams<{ token: string }>();
    const token = params.token || "";

    const { data, isLoading, error } = useQuery({
        queryKey: ["secret-portfolio", token],
        queryFn: () => api.getSecretPortfolio(token),
        enabled: !!token,
    });

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (error || !data?.resume) {
        return (
            <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
                <Card className="max-w-md w-full">
                    <CardContent className="pt-8 text-center">
                        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                            Portfolio Not Found
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400">
                            This link may be invalid or has expired.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const { resume, owner } = data;

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
            {/* Header */}
            <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 py-4 px-6">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="font-semibold text-slate-900 dark:text-white">
                                {resume.data?.personalInfo?.fullName || "Portfolio"}
                            </h1>
                            {owner && (
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Shared by @{owner.username}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <Eye className="w-4 h-4" />
                        <span>{resume.viewCount || 0} views</span>
                    </div>
                </div>
            </header>

            {/* CV Preview */}
            <main className="py-8 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white shadow-xl rounded-lg overflow-hidden">
                        <CVPreview
                            data={resume.data}
                            template={resume.template || "modern"}
                            color={resume.color || "#2563EB"}
                        />
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="text-center py-8 text-sm text-slate-500 dark:text-slate-400">
                <p>This portfolio was shared via a private link</p>
                <p className="mt-1">
                    Powered by <span className="font-semibold text-indigo-600">ResumeNextGen</span>
                </p>
            </footer>
        </div>
    );
}
