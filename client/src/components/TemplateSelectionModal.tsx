import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Check, ArrowRight, Loader2, Crown, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface TemplateSelectionModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (templateName: string, color: string) => void;
}

interface Template {
    id?: string;
    name: string;
    displayName: string;
    isPro?: boolean;
    isActive?: boolean;
    previewImage?: string;
}

// Accent colors
const ACCENT_COLORS = [
    { name: "Blue", value: "#2563EB" },
    { name: "Indigo", value: "#6366F1" },
    { name: "Purple", value: "#8B5CF6" },
    { name: "Green", value: "#10B981" },
    { name: "Teal", value: "#14B8A6" },
    { name: "Red", value: "#EF4444" },
    { name: "Orange", value: "#F97316" },
    { name: "Slate", value: "#475569" },
];

// Step indicator component
function StepIndicator({ currentStep }: { currentStep: number }) {
    const steps = [
        { number: 1, label: "Template" },
        { number: 2, label: "Details" },
        { number: 3, label: "Download" },
    ];

    return (
        <div className="flex items-center justify-center gap-1 sm:gap-2 mb-4">
            {steps.map((step, index) => (
                <div key={step.number} className="flex items-center">
                    <div className="flex items-center gap-1 sm:gap-2">
                        <div
                            className={cn(
                                "w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold transition-all",
                                currentStep === step.number
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                                    : currentStep > step.number
                                        ? "bg-green-500 text-white"
                                        : "bg-slate-200 text-slate-500"
                            )}
                        >
                            {currentStep > step.number ? (
                                <Check className="w-3 h-3 sm:w-4 sm:h-4" />
                            ) : (
                                step.number
                            )}
                        </div>
                        <span
                            className={cn(
                                "text-xs sm:text-sm font-medium",
                                currentStep === step.number
                                    ? "text-indigo-600"
                                    : currentStep > step.number
                                        ? "text-green-600"
                                        : "text-slate-400"
                            )}
                        >
                            {step.label}
                        </span>
                    </div>
                    {index < steps.length - 1 && (
                        <div
                            className={cn(
                                "w-4 sm:w-8 h-0.5 mx-1 sm:mx-2",
                                currentStep > step.number ? "bg-green-500" : "bg-slate-200"
                            )}
                        />
                    )}
                </div>
            ))}
        </div>
    );
}

// Template card component with realistic CV preview
function TemplateCard({
    template,
    isSelected,
    onSelect,
    isDark,
    accentColor,
    isLocked,
}: {
    template: Template;
    isSelected: boolean;
    onSelect: () => void;
    isDark: boolean;
    accentColor: string;
    isLocked?: boolean;
}) {
    // Different layouts based on template
    const getTemplateLayout = (name: string) => {
        switch (name.toLowerCase()) {
            case 'modern':
                return 'sidebar-left';
            case 'minimal':
                return 'clean';
            case 'classic':
                return 'traditional';
            case 'professional':
                return 'two-column';
            case 'creative':
                return 'sidebar-color';
            case 'executive':
                return 'header-accent';
            default:
                return 'clean';
        }
    };

    const layout = getTemplateLayout(template.name);

    return (
        <div
            onClick={isLocked ? undefined : onSelect}
            className={cn(
                "relative group rounded-lg overflow-hidden border-2 transition-all duration-200",
                isLocked
                    ? "cursor-not-allowed opacity-70"
                    : "cursor-pointer",
                isSelected && !isLocked
                    ? "border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg scale-[1.02]"
                    : isDark
                        ? "border-slate-700 hover:border-slate-500 hover:shadow-md"
                        : "border-slate-200 hover:border-slate-300 hover:shadow-lg"
            )}
        >
            {/* Lock overlay for Pro templates */}
            {isLocked && (
                <div className="absolute inset-0 z-20 bg-black/40 backdrop-blur-[1px] flex flex-col items-center justify-center">
                    <Lock className="w-6 h-6 text-white mb-1" />
                    <span className="text-[10px] text-white font-medium">PRO Only</span>
                </div>
            )}

            {/* Pro badge */}
            {template.isPro && (
                <div className="absolute top-1 right-1 z-10 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                    PRO
                </div>
            )}

            {/* CV Preview */}
            <div className={cn(
                "aspect-[3/4] p-1.5",
                isDark ? "bg-slate-800" : "bg-slate-100"
            )}>
                <div className="w-full h-full bg-white shadow-sm rounded-sm overflow-hidden flex">
                    {/* Sidebar left layout */}
                    {layout === 'sidebar-left' && (
                        <>
                            <div className="w-[30%] h-full p-1.5" style={{ backgroundColor: accentColor }}>
                                {/* Avatar */}
                                <div className="w-6 h-6 mx-auto rounded-full bg-white/30 mb-2" />
                                {/* Name placeholder */}
                                <div className="h-1 bg-white/80 rounded w-full mb-0.5" />
                                <div className="h-0.5 bg-white/50 rounded w-3/4 mx-auto mb-2" />
                                {/* Contact lines */}
                                <div className="space-y-1">
                                    <div className="h-0.5 bg-white/40 rounded w-full" />
                                    <div className="h-0.5 bg-white/40 rounded w-5/6" />
                                    <div className="h-0.5 bg-white/40 rounded w-4/5" />
                                </div>
                                {/* Skills section */}
                                <div className="mt-2">
                                    <div className="h-0.5 bg-white/60 rounded w-2/3 mb-1" />
                                    <div className="flex gap-0.5 flex-wrap">
                                        <div className="h-1 w-3 bg-white/30 rounded" />
                                        <div className="h-1 w-4 bg-white/30 rounded" />
                                        <div className="h-1 w-3 bg-white/30 rounded" />
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 p-2">
                                {/* Profile */}
                                <div className="h-1 rounded w-1/3 mb-1" style={{ backgroundColor: accentColor }} />
                                <div className="space-y-0.5 mb-2">
                                    <div className="h-0.5 bg-slate-200 rounded w-full" />
                                    <div className="h-0.5 bg-slate-200 rounded w-5/6" />
                                </div>
                                {/* Experience */}
                                <div className="h-1 rounded w-2/5 mb-1" style={{ backgroundColor: accentColor }} />
                                <div className="space-y-1">
                                    <div className="h-0.5 bg-slate-300 rounded w-1/2" />
                                    <div className="h-0.5 bg-slate-100 rounded w-full" />
                                    <div className="h-0.5 bg-slate-100 rounded w-3/4" />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Clean layout */}
                    {layout === 'clean' && (
                        <div className="w-full p-2">
                            {/* Header with name */}
                            <div className="text-center mb-2 pb-1 border-b border-slate-100">
                                <div className="h-1.5 bg-slate-700 rounded w-2/3 mx-auto mb-0.5" />
                                <div className="h-0.5 bg-slate-300 rounded w-1/3 mx-auto" />
                            </div>
                            {/* Two column content */}
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <div className="h-0.5 rounded w-2/3 mb-1" style={{ backgroundColor: accentColor }} />
                                    <div className="space-y-0.5">
                                        <div className="h-0.5 bg-slate-200 rounded w-full" />
                                        <div className="h-0.5 bg-slate-100 rounded w-5/6" />
                                        <div className="h-0.5 bg-slate-100 rounded w-4/5" />
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <div className="h-0.5 rounded w-2/3 mb-1" style={{ backgroundColor: accentColor }} />
                                    <div className="space-y-0.5">
                                        <div className="h-0.5 bg-slate-200 rounded w-full" />
                                        <div className="h-0.5 bg-slate-100 rounded w-3/4" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Traditional layout */}
                    {layout === 'traditional' && (
                        <div className="w-full">
                            {/* Accent header bar */}
                            <div className="h-3 w-full" style={{ backgroundColor: accentColor }} />
                            <div className="p-2">
                                {/* Name */}
                                <div className="h-1.5 bg-slate-700 rounded w-1/2 mb-0.5" />
                                <div className="h-0.5 bg-slate-300 rounded w-1/3 mb-2" />
                                {/* Sections */}
                                <div className="space-y-1.5">
                                    <div>
                                        <div className="h-0.5 rounded w-1/4 mb-0.5" style={{ backgroundColor: accentColor }} />
                                        <div className="h-0.5 bg-slate-100 rounded w-full" />
                                        <div className="h-0.5 bg-slate-100 rounded w-5/6" />
                                    </div>
                                    <div>
                                        <div className="h-0.5 rounded w-1/3 mb-0.5" style={{ backgroundColor: accentColor }} />
                                        <div className="h-0.5 bg-slate-100 rounded w-full" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Two column layout */}
                    {layout === 'two-column' && (
                        <div className="w-full p-2">
                            {/* Header */}
                            <div className="flex items-center gap-2 mb-2 pb-1 border-b-2" style={{ borderColor: accentColor }}>
                                <div className="w-5 h-5 rounded-full bg-slate-200" />
                                <div>
                                    <div className="h-1 bg-slate-700 rounded w-10 mb-0.5" />
                                    <div className="h-0.5 bg-slate-300 rounded w-8" />
                                </div>
                            </div>
                            {/* Two columns */}
                            <div className="flex gap-2">
                                <div className="w-1/2 space-y-1">
                                    <div className="h-0.5 rounded w-1/2" style={{ backgroundColor: accentColor }} />
                                    <div className="h-0.5 bg-slate-100 rounded w-full" />
                                    <div className="h-0.5 bg-slate-100 rounded w-3/4" />
                                </div>
                                <div className="w-1/2 space-y-1">
                                    <div className="h-0.5 rounded w-1/2" style={{ backgroundColor: accentColor }} />
                                    <div className="h-0.5 bg-slate-100 rounded w-full" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Sidebar color layout */}
                    {layout === 'sidebar-color' && (
                        <>
                            <div className="w-[35%] h-full" style={{ backgroundColor: accentColor }}>
                                <div className="p-1.5">
                                    <div className="w-7 h-7 mx-auto rounded-full bg-white mb-1.5" />
                                    <div className="h-1 bg-white/90 rounded w-full mb-0.5" />
                                    <div className="h-0.5 bg-white/60 rounded w-2/3 mx-auto mb-2" />
                                    <div className="space-y-0.5">
                                        <div className="h-0.5 bg-white/40 rounded" />
                                        <div className="h-0.5 bg-white/40 rounded" />
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 p-2 space-y-1.5">
                                <div>
                                    <div className="h-0.5 rounded w-1/3 mb-0.5" style={{ backgroundColor: accentColor }} />
                                    <div className="h-0.5 bg-slate-100 rounded w-full" />
                                    <div className="h-0.5 bg-slate-100 rounded w-4/5" />
                                </div>
                                <div>
                                    <div className="h-0.5 rounded w-2/5 mb-0.5" style={{ backgroundColor: accentColor }} />
                                    <div className="h-0.5 bg-slate-100 rounded w-full" />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Header accent layout */}
                    {layout === 'header-accent' && (
                        <div className="w-full">
                            <div className="p-1.5 text-center" style={{ backgroundColor: accentColor }}>
                                <div className="h-1.5 bg-white/90 rounded w-1/2 mx-auto mb-0.5" />
                                <div className="h-0.5 bg-white/60 rounded w-1/3 mx-auto" />
                            </div>
                            <div className="p-2 space-y-1.5">
                                <div>
                                    <div className="h-0.5 bg-slate-300 rounded w-1/4 mb-0.5" />
                                    <div className="h-0.5 bg-slate-100 rounded w-full" />
                                    <div className="h-0.5 bg-slate-100 rounded w-5/6" />
                                </div>
                                <div>
                                    <div className="h-0.5 bg-slate-300 rounded w-1/3 mb-0.5" />
                                    <div className="h-0.5 bg-slate-100 rounded w-full" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Template name */}
            <div
                className={cn(
                    "py-1.5 px-1 text-center border-t",
                    isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100"
                )}
            >
                <span
                    className={cn(
                        "font-medium text-[10px]",
                        isDark ? "text-white" : "text-slate-800"
                    )}
                >
                    {template.displayName || template.name}
                </span>
            </div>

            {/* Selection indicator */}
            {isSelected && (
                <div className="absolute top-1 left-1 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                </div>
            )}
        </div>
    );
}

// Color picker component
function ColorPicker({
    selectedColor,
    onSelectColor,
    isDark,
}: {
    selectedColor: string;
    onSelectColor: (color: string) => void;
    isDark: boolean;
}) {
    return (
        <div className="flex items-center gap-3">
            <span className={cn(
                "text-xs font-medium",
                isDark ? "text-slate-400" : "text-slate-500"
            )}>
                Color
            </span>
            <div className="flex gap-1.5">
                {ACCENT_COLORS.map((color) => (
                    <button
                        key={color.value}
                        onClick={() => onSelectColor(color.value)}
                        className={cn(
                            "w-5 h-5 rounded-full transition-all duration-150 flex items-center justify-center",
                            selectedColor === color.value
                                ? "ring-2 ring-offset-1 scale-110"
                                : "hover:scale-110"
                        )}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                    >
                        {selectedColor === color.value && (
                            <Check className="w-3 h-3 text-white drop-shadow" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}

export function TemplateSelectionModal({
    open,
    onOpenChange,
    onSelect,
}: TemplateSelectionModalProps) {
    const { theme } = useTheme();
    const { user } = useAuth();
    const { toast } = useToast();
    const isDark = theme === "dark";
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<string>(ACCENT_COLORS[0].value);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Check if user is on free plan
    const isFreePlan = !user?.plan || user.plan === "free";

    // Fetch templates
    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const { templates: fetchedTemplates } = await api.getTemplates(true);
                // Sort Pro templates first
                const sorted = [...fetchedTemplates].sort((a, b) => {
                    if (a.isPro === b.isPro) return 0;
                    return a.isPro ? -1 : 1;
                });
                setTemplates(sorted);
            } catch (error) {
                console.error("Failed to fetch templates:", error);
                // Fallback templates - Pro first
                const defaultTemplates = [
                    { name: "professional", displayName: "Professional", isPro: true },
                    { name: "creative", displayName: "Creative", isPro: true },
                    { name: "executive", displayName: "Executive", isPro: true },
                    { name: "modern", displayName: "Modern", isPro: false },
                    { name: "minimal", displayName: "Minimal", isPro: false },
                    { name: "classic", displayName: "Classic", isPro: false },
                ];
                setTemplates(defaultTemplates);
            } finally {
                setIsLoading(false);
            }
        };

        if (open) {
            fetchTemplates();
            setSelectedTemplate(null);
            setSelectedColor(ACCENT_COLORS[0].value); // Reset to first color
        }
    }, [open]);

    const handleSelectTemplate = (template: Template) => {
        // If it's a Pro template and user is on free plan, show toast
        if (template.isPro && isFreePlan) {
            toast({
                title: "Pro Template",
                description: "Upgrade to Pro to use this template",
                variant: "destructive",
            });
            return;
        }
        setSelectedTemplate(template.name);
    };

    const handleNext = () => {
        if (selectedTemplate) {
            // Double check the template isn't Pro for free users
            const template = templates.find(t => t.name === selectedTemplate);
            if (template?.isPro && isFreePlan) {
                toast({
                    title: "Pro Template",
                    description: "Upgrade to Pro to use this template",
                    variant: "destructive",
                });
                return;
            }
            onSelect(selectedTemplate, selectedColor);
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    "max-w-4xl w-[90vw] max-h-[85vh] overflow-hidden p-0",
                    isDark ? "bg-slate-900 border-slate-800" : "bg-white"
                )}
            >
                <div className="p-4 sm:p-6 overflow-hidden">
                    {/* Step indicator */}
                    <StepIndicator currentStep={1} />

                    {/* Title */}
                    <div className="text-center mb-4">
                        <h2
                            className={cn(
                                "text-xl sm:text-2xl font-bold",
                                isDark ? "text-white" : "text-slate-900"
                            )}
                        >
                            Choose Your Template
                        </h2>
                        <p className={cn("text-sm mt-1", isDark ? "text-slate-400" : "text-slate-600")}>
                            Select a professional template and accent color
                        </p>
                    </div>

                    {/* Templates Carousel */}
                    <div className="relative flex items-center">
                        {/* Left Arrow */}
                        <button
                            onClick={() => {
                                const container = document.getElementById('template-carousel');
                                if (container) container.scrollBy({ left: -200, behavior: 'smooth' });
                            }}
                            className={cn(
                                "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md mr-2",
                                isDark ? "bg-slate-700 hover:bg-slate-600 text-white" : "bg-white hover:bg-slate-100 text-slate-700 border"
                            )}
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        {/* Carousel Container */}
                        <div
                            id="template-carousel"
                            className="flex-1 overflow-x-auto scrollbar-hide"
                            style={{ scrollBehavior: 'smooth' }}
                        >
                            {isLoading ? (
                                <div className="flex items-center justify-center py-16">
                                    <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                                </div>
                            ) : (
                                <div className="flex gap-4 py-2">
                                    {templates.map((template) => (
                                        <div key={template.name} className="w-[160px] flex-shrink-0">
                                            <TemplateCard
                                                template={template}
                                                isSelected={selectedTemplate === template.name}
                                                onSelect={() => handleSelectTemplate(template)}
                                                isDark={isDark}
                                                accentColor={selectedColor}
                                                isLocked={template.isPro && isFreePlan}
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right Arrow */}
                        <button
                            onClick={() => {
                                const container = document.getElementById('template-carousel');
                                if (container) container.scrollBy({ left: 200, behavior: 'smooth' });
                            }}
                            className={cn(
                                "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md ml-2",
                                isDark ? "bg-slate-700 hover:bg-slate-600 text-white" : "bg-white hover:bg-slate-100 text-slate-700 border"
                            )}
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div
                    className={cn(
                        "border-t p-4 sm:p-6",
                        isDark ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-200"
                    )}
                >
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        {/* Color Picker in footer */}
                        <ColorPicker
                            selectedColor={selectedColor}
                            onSelectColor={setSelectedColor}
                            isDark={isDark}
                        />
                        <p
                            className={cn(
                                "text-xs sm:text-sm text-center sm:text-left",
                                isDark ? "text-slate-400" : "text-slate-500"
                            )}
                        >
                            By Clicking "Next Step", You Will Begin Creating Your Resume
                            <br className="hidden sm:block" />
                            And You Agree To Our{" "}
                            <a href="#" className="text-indigo-600 hover:underline">
                                General Terms
                            </a>{" "}
                            And{" "}
                            <a href="#" className="text-indigo-600 hover:underline">
                                Privacy Policy
                            </a>
                            .
                        </p>

                        <Button
                            onClick={handleNext}
                            disabled={!selectedTemplate}
                            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 h-12 px-8 text-base font-medium shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
