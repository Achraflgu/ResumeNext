import AdminSidebar from "@/components/AdminSidebar";
import { ReactNode } from "react";

interface AdminLayoutProps {
    children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    return (
        <div className="flex h-screen bg-[#020617] overflow-hidden relative">
            {/* Background Aesthetics - Deeper and more vibrant for better glass separation */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[160px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[160px]" />
                <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] rounded-full bg-blue-500/5 blur-[120px]" />

                {/* Texture Overlay */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
            </div>

            <AdminSidebar />

            <main className="flex-1 overflow-y-auto relative z-10 custom-scrollbar">
                <div className="container mx-auto p-8 lg:p-12 min-h-screen">
                    <div className="bg-white/5 backdrop-blur-3xl rounded-[3.5rem] p-8 lg:p-12 border border-white/10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] min-h-[calc(100vh-6rem)] relative overflow-hidden">
                        {/* Inner subtle glow */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[100px] rounded-full -mr-48 -mt-48" />
                        <div className="relative z-10">
                            {children}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
