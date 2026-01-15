import { useAuth } from "@/contexts/AuthContext";
import { Redirect } from "wouter";
import { ReactNode } from "react";

interface AdminRouteProps {
    children: ReactNode;
}

export default function AdminRoute({ children }: AdminRouteProps) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!user) {
        console.log("[AdminRoute] No user, redirecting to /auth");
        return <Redirect to="/auth" />;
    }

    console.log("[AdminRoute] User role:", user.role, "User:", user);

    if (user.role !== "admin") {
        console.log("[AdminRoute] User is not admin, redirecting to /dashboard");
        return <Redirect to="/dashboard" />;
    }

    console.log("[AdminRoute] User is admin, rendering admin content");
    return <>{children}</>;
}
