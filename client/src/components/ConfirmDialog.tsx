import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

interface ConfirmDialogProps {
    trigger?: ReactNode;
    title?: string;
    description?: string;
    actionLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    variant?: "default" | "destructive";
}

export function ConfirmDialog({
    trigger,
    title = "Are you sure?",
    description = "This action cannot be undone.",
    actionLabel = "Continue",
    cancelLabel = "Cancel",
    onConfirm,
    open,
    onOpenChange,
    variant = "default",
}: ConfirmDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
            <AlertDialogContent className="bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 max-w-md shadow-2xl text-white">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-2xl font-black">{title}</AlertDialogTitle>
                    <AlertDialogDescription className="text-slate-400 font-medium py-4 text-base leading-relaxed">
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="gap-3 sm:gap-0 mt-6 md:mt-0">
                    <AlertDialogCancel
                        onClick={() => onOpenChange?.(false)}
                        className="rounded-2xl h-12 px-6 font-bold text-slate-500 hover:text-white hover:bg-white/5 border-none bg-transparent"
                    >
                        {cancelLabel}
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={(e) => {
                            e.preventDefault();
                            onConfirm();
                        }}
                        className={variant === "destructive"
                            ? "bg-red-600 hover:bg-red-700 text-white rounded-2xl h-12 px-8 font-black shadow-lg shadow-red-500/20 transition-all hover:scale-105 active:scale-95"
                            : "bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl h-12 px-8 font-black shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95"
                        }
                    >
                        {actionLabel}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
