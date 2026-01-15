import { useEffect } from "react";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function AuthCallback() {
    const [, setLocation] = useLocation();
    const { checkAuth } = useAuth();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (token) {
            localStorage.setItem("auth_token", token);
            // Trigger checkAuth to load user data into context immediately
            checkAuth().then(() => {
                // Use setLocation for SPA navigation instead of full reload
                setLocation("/dashboard");
            }).catch(() => {
                setLocation("/?login=true&error=social_failed");
            });
        } else {
            setLocation("/?login=true&error=social_failed");
        }
    }, [setLocation, checkAuth]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
            <div className="p-8 bg-white rounded-2xl shadow-xl flex flex-col items-center max-w-sm w-full text-center">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
                <h2 className="text-2xl font-bold text-slate-900">Finalizing Login...</h2>
                <p className="text-slate-600 mt-2">Hang tight, we're getting everything ready for you.</p>
            </div>
        </div>
    );
}
