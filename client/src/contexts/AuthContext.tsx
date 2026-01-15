import React, { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { UserData } from "@/lib/types";

interface RegisterResult {
    requiresVerification?: boolean;
    message?: string;
    user?: UserData;
    token?: string;
}

interface AuthContextType {
    user: UserData | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<UserData>;
    register: (email: string, username: string, password: string, name?: string) => Promise<RegisterResult>;
    logout: () => void;
    isAuthenticated: boolean;
    checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserData | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const loadUser = async () => {
        try {
            const response = await api.getCurrentUser();
            setUser(response.user);
        } catch (error) {
            console.error("Failed to load user:", error);
            localStorage.removeItem("auth_token");
            setToken(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Check for existing token on mount
        const storedToken = localStorage.getItem("auth_token");
        if (storedToken) {
            setToken(storedToken);
            loadUser();
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        const response = await api.login({ email, password });
        localStorage.setItem("auth_token", response.token);
        if (response.refreshToken) {
            localStorage.setItem("refresh_token", response.refreshToken);
        }
        setToken(response.token);
        setUser(response.user);
        return response.user;
    };

    const register = async (email: string, username: string, password: string, name?: string) => {
        const response = await api.register({ email, username, password, name });
        if (response.requiresVerification) {
            return { requiresVerification: true, message: response.message };
        }
        if (response.token) {
            localStorage.setItem("auth_token", response.token);
            if (response.refreshToken) {
                localStorage.setItem("refresh_token", response.refreshToken);
            }
            setToken(response.token);
            setUser(response.user);
        }
        return response;
    };

    const logout = () => {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("refresh_token");
        setToken(null);
        setUser(null);
        window.location.href = "/auth";
    };

    const value = {
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        checkAuth: loadUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
