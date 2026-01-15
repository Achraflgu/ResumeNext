import { useState, useRef, useEffect } from "react";
import { useLocation, useParams, useSearch } from "wouter";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutTemplate,
  Save,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  Globe,
  Palette,
  Plus,
  Trash2,
  Check,
  Crown,
  Camera,
  X,
  Lock,
  Loader2,
  Image as ImageIcon
} from "lucide-react";
import CVPreview from "@/components/cv-preview";
import { INITIAL_DATA, CVData, GalleryItem } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useToast } from "@/hooks/use-toast";

// Step indicator for wizard flow
function BuilderStepIndicator({ currentStep }: { currentStep: number }) {
  const steps = [
    { number: 1, label: "Choose Template" },
    { number: 2, label: "Enter Your Details" },
    { number: 3, label: "Download Your CV" },
  ];

  return (
    <div className="flex items-center gap-1">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div
            className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold",
              currentStep === step.number
                ? "bg-indigo-600 text-white"
                : currentStep > step.number
                  ? "bg-green-500 text-white"
                  : "bg-slate-200 text-slate-500"
            )}
          >
            {currentStep > step.number ? (
              <Check className="w-3 h-3" />
            ) : (
              step.number
            )}
          </div>
          {index < steps.length - 1 && (
            <div
              className={cn(
                "w-6 h-0.5 mx-1",
                currentStep > step.number ? "bg-green-500" : "bg-slate-200"
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { api } from "@/lib/api";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";

const STEPS = [
  { id: "personal", label: "Personal", icon: User },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "projects", label: "Projects", icon: Globe },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "languages", label: "Languages", icon: Globe },
  { id: "summary", label: "Summary", icon: LayoutTemplate },
];

const COLORS = [
  { name: "Blue", value: "#2563EB" },
  { name: "Indigo", value: "#6366F1" },
  { name: "Purple", value: "#8B5CF6" },
  { name: "Green", value: "#10B981" },
  { name: "Teal", value: "#14B8A6" },
  { name: "Red", value: "#EF4444" },
  { name: "Orange", value: "#F97316" },
  { name: "Slate", value: "#475569" },
];

// Helper function to render template-specific preview
function getTemplatePreview(templateName: string, accentColor: string) {
  const name = templateName.toLowerCase();

  // Modern - Full width header with accent color
  if (name.includes('modern')) {
    return (
      <div className="w-full h-full bg-white rounded-sm overflow-hidden">
        <div className="h-8" style={{ backgroundColor: accentColor }} />
        <div className="p-2 space-y-1.5">
          <div className="h-2 bg-slate-300 rounded w-3/4" />
          <div className="h-1 bg-slate-100 rounded w-full" />
          <div className="h-1 bg-slate-100 rounded w-5/6" />
          <div className="mt-2 h-1.5 rounded w-1/3" style={{ backgroundColor: accentColor, opacity: 0.6 }} />
          <div className="h-1 bg-slate-100 rounded w-full" />
          <div className="h-1 bg-slate-100 rounded w-4/5" />
        </div>
      </div>
    );
  }

  // Executive/Professional - Left sidebar with photo placeholder
  if (name.includes('executive') || name.includes('professional')) {
    return (
      <div className="w-full h-full bg-white rounded-sm overflow-hidden flex">
        <div className="w-1/3 h-full p-1" style={{ backgroundColor: accentColor }}>
          <div className="w-full aspect-square bg-white/30 rounded-sm mb-1" />
          <div className="h-0.5 bg-white/50 rounded w-full mb-0.5" />
          <div className="h-0.5 bg-white/30 rounded w-4/5" />
        </div>
        <div className="flex-1 p-1.5 space-y-1">
          <div className="h-1.5 bg-slate-200 rounded w-3/4" />
          <div className="h-0.5 bg-slate-100 rounded w-full" />
          <div className="h-0.5 bg-slate-100 rounded w-5/6" />
          <div className="mt-1 h-1 rounded w-1/2" style={{ backgroundColor: accentColor, opacity: 0.5 }} />
          <div className="h-0.5 bg-slate-100 rounded w-full" />
        </div>
      </div>
    );
  }

  // Creative - Full accent header with centered content
  if (name.includes('creative')) {
    return (
      <div className="w-full h-full bg-white rounded-sm overflow-hidden">
        <div className="h-10 flex items-center justify-center" style={{ backgroundColor: accentColor }}>
          <div className="w-5 h-5 bg-white/40 rounded-full" />
        </div>
        <div className="p-2 space-y-1 text-center">
          <div className="h-1.5 bg-slate-200 rounded w-1/2 mx-auto" />
          <div className="h-0.5 bg-slate-100 rounded w-3/4 mx-auto" />
          <div className="mt-1.5 grid grid-cols-2 gap-1">
            <div className="h-0.5 bg-slate-100 rounded" />
            <div className="h-0.5 bg-slate-100 rounded" />
          </div>
        </div>
      </div>
    );
  }

  // Classic/Traditional - Simple header bar
  if (name.includes('classic') || name.includes('traditional')) {
    return (
      <div className="w-full h-full bg-white rounded-sm overflow-hidden">
        <div className="h-5 border-b-2" style={{ borderColor: accentColor }}>
          <div className="h-full flex items-center px-1.5">
            <div className="h-1.5 bg-slate-300 rounded w-1/2" />
          </div>
        </div>
        <div className="p-1.5 space-y-1">
          <div className="h-1 bg-slate-100 rounded w-full" />
          <div className="h-1 bg-slate-100 rounded w-5/6" />
          <div className="h-1 rounded w-2/5 mt-1.5" style={{ backgroundColor: accentColor, opacity: 0.4 }} />
          <div className="h-0.5 bg-slate-100 rounded w-full" />
          <div className="h-0.5 bg-slate-100 rounded w-4/5" />
        </div>
      </div>
    );
  }

  // Minimal - Clean, no color header
  if (name.includes('minimal')) {
    return (
      <div className="w-full h-full bg-white rounded-sm overflow-hidden p-2">
        <div className="h-2 bg-slate-300 rounded w-1/2 mb-1" />
        <div className="h-0.5 bg-slate-100 rounded w-2/3 mb-2" />
        <div className="h-1 rounded w-1/4 mb-1" style={{ backgroundColor: accentColor }} />
        <div className="space-y-0.5">
          <div className="h-0.5 bg-slate-100 rounded w-full" />
          <div className="h-0.5 bg-slate-100 rounded w-5/6" />
          <div className="h-0.5 bg-slate-100 rounded w-4/5" />
        </div>
      </div>
    );
  }

  // Elegant - Two-tone with subtle accents
  if (name.includes('elegant')) {
    return (
      <div className="w-full h-full bg-white rounded-sm overflow-hidden">
        <div className="h-6 bg-slate-800 flex items-center px-2">
          <div className="h-1.5 bg-white/50 rounded w-1/2" />
        </div>
        <div className="p-2 space-y-1">
          <div className="h-1" style={{ backgroundColor: accentColor, opacity: 0.7 }} />
          <div className="h-0.5 bg-slate-100 rounded w-full" />
          <div className="h-0.5 bg-slate-100 rounded w-4/5" />
          <div className="h-0.5 bg-slate-100 rounded w-5/6" />
        </div>
      </div>
    );
  }

  // Bold - Strong accent blocks
  if (name.includes('bold')) {
    return (
      <div className="w-full h-full bg-white rounded-sm overflow-hidden">
        <div className="h-8" style={{ backgroundColor: accentColor }}>
          <div className="h-full flex items-end p-1">
            <div className="h-2 bg-white/50 rounded w-2/3" />
          </div>
        </div>
        <div className="p-1.5 space-y-1">
          <div className="flex gap-1">
            <div className="h-1 rounded w-1/4" style={{ backgroundColor: accentColor, opacity: 0.6 }} />
            <div className="h-1 bg-slate-100 rounded flex-1" />
          </div>
          <div className="h-0.5 bg-slate-100 rounded w-full" />
          <div className="h-0.5 bg-slate-100 rounded w-4/5" />
        </div>
      </div>
    );
  }

  // Default fallback
  return (
    <div className="w-full h-full bg-white rounded-sm overflow-hidden">
      <div className="h-6" style={{ backgroundColor: accentColor }} />
      <div className="p-2 space-y-1.5">
        <div className="h-1.5 bg-slate-200 rounded w-2/3" />
        <div className="h-1 bg-slate-100 rounded w-full" />
        <div className="h-1 bg-slate-100 rounded w-5/6" />
        <div className="h-1 bg-slate-100 rounded w-4/6" />
      </div>
    </div>
  );
}

export default function BuilderPage() {
  const params = useParams<{ id: string }>();
  const search = useSearch();
  const resumeId = params.id;
  const isNewResume = resumeId === "new";
  const { theme } = useTheme();
  const { user } = useAuth();
  const isDark = theme === "dark";

  // Check if user is on free plan
  const isFreePlan = !user?.plan || user.plan === "free";

  // Get template and color from URL query params
  const urlParams = new URLSearchParams(search);
  const templateFromUrl = urlParams.get("template");
  const colorFromUrl = urlParams.get("color");

  const [data, setData] = useState<CVData>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState("personal");
  const [activeTemplate, setActiveTemplate] = useState<string>(templateFromUrl || "modern");
  const [activeColor, setActiveColor] = useState(colorFromUrl || "#2563EB");
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(!isNewResume);
  const [resumeTitle, setResumeTitle] = useState("Untitled Resume");
  const [savedResumeId, setSavedResumeId] = useState<string | null>(isNewResume ? null : resumeId);
  const [zoom, setZoom] = useState(0.8);
  const previewRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [templates, setTemplates] = useState<any[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [showThemeDialog, setShowThemeDialog] = useState(false);
  const [showPostSaveDialog, setShowPostSaveDialog] = useState(false);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const { templates } = await api.getTemplates(true); // Fetch active templates
        setTemplates(templates);
      } catch (error) {
        console.error("Failed to fetch templates:", error);
        // Fallback to default templates if API fails
        setTemplates([
          { name: "modern", displayName: "Modern", isPro: false },
          { name: "minimal", displayName: "Minimal", isPro: false },
          { name: "classic", displayName: "Classic", isPro: false }
        ]);
      } finally {
        setIsLoadingTemplates(false);
      }
    };

    fetchTemplates();
  }, []);

  // Load existing resume if editing
  useEffect(() => {
    const loadResume = async () => {
      if (isNewResume) return;

      try {
        setIsLoading(true);
        const { resume } = await api.getResume(resumeId);
        if (resume) {
          setData(resume.data || INITIAL_DATA);
          setResumeTitle(resume.title || "Untitled Resume");
          setActiveTemplate(resume.template || "modern");
          setActiveColor(resume.color || "#2563EB");
        }
      } catch (error: any) {
        console.error("Failed to load resume:", error);
        if (error.message?.includes("Access denied") || error.message?.includes("403")) {
          toast({
            title: "Access Denied",
            description: "You don't have permission to edit this resume. Redirecting to your resumes...",
            variant: "destructive"
          });
          // Redirect to resumes page after a short delay
          setTimeout(() => setLocation("/resumes"), 2000);
        } else {
          toast({ title: "Error", description: "Failed to load resume", variant: "destructive" });
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadResume();
  }, [resumeId, isNewResume]);

  // Auto-update title based on name
  useEffect(() => {
    if (data.personalInfo.fullName && data.personalInfo.fullName !== "Your Name") {
      setResumeTitle(`${data.personalInfo.fullName}'s Resume`);
    }
  }, [data.personalInfo.fullName]);

  // Handle Save
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const resumeData = {
        title: resumeTitle,
        data: data,
        template: activeTemplate,
        color: activeColor,
        isPublic: false,
      };

      if (savedResumeId) {
        // Update existing resume
        await api.updateResume(savedResumeId, resumeData);
      } else {
        // Create new resume
        const { resume } = await api.createResume(resumeData);
        setSavedResumeId(resume.id);
        // Update URL without reloading
        window.history.replaceState(null, "", `/builder/${resume.id}`);
      }

      toast({ title: "Saved! ✅", description: "Your resume has been saved." });
      setShowPostSaveDialog(true);
    } catch (error) {
      console.error("Failed to save resume:", error);
      toast({ title: "Error", description: "Failed to save resume. Please try again.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleMakePublic = async () => {
    if (!savedResumeId) return;
    try {
      await api.setPublicResume(savedResumeId);
      toast({ title: "Portfolio Live! 🚀", description: "Your resume is now public." });
      setLocation("/portfolios");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to make public",
        variant: "destructive"
      });
    }
  };

  const handleExport = async () => {
    if (!previewRef.current) return;

    setIsExporting(true);
    toast({
      title: "📄 Generating PDF...",
      description: "Please wait while we create your resume.",
    });

    try {
      // Use the preview ref directly as it points to the document container
      let cvDocument = previewRef.current as HTMLElement;

      // Safety check in case ref structure changes
      if (!cvDocument.classList.contains('cv-preview-document')) {
        const found = cvDocument.querySelector('.cv-preview-document') as HTMLElement;
        if (found) cvDocument = found;
      }

      if (!cvDocument) {
        throw new Error("CV preview not found");
      }

      // Store original styles
      const originalTransform = cvDocument.style.transform;
      const originalWidth = cvDocument.style.width;
      const originalHeight = cvDocument.style.height;
      const originalMaxHeight = cvDocument.style.maxHeight;
      const originalOverflow = cvDocument.style.overflow;
      const originalShadow = cvDocument.style.boxShadow;

      // Set exact A4 dimensions for capture
      cvDocument.style.transform = 'none';
      cvDocument.style.transformOrigin = 'top left';
      cvDocument.style.width = '794px';  // Fixed pixel width for consistent scaling
      cvDocument.style.height = '1123px'; // Fixed pixel height
      cvDocument.style.maxHeight = '1123px';
      cvDocument.style.overflow = 'hidden';
      cvDocument.style.boxShadow = 'none';
      cvDocument.style.position = 'fixed';
      cvDocument.style.top = '0';
      cvDocument.style.left = '0';
      cvDocument.style.zIndex = '9999';

      // A4 dimensions in pixels at 96 DPI
      const A4_WIDTH_PX = 794;
      const A4_HEIGHT_PX = 1123;

      // Generate canvas from the CV document at exact A4 dimensions
      const canvas = await html2canvas(cvDocument, {
        scale: 2, // 2x for crisp print quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: A4_WIDTH_PX,
        height: A4_HEIGHT_PX,
        windowWidth: A4_WIDTH_PX,
        windowHeight: A4_HEIGHT_PX,
        onclone: (clonedDoc) => {
          // Bulletproof color resolver using Canvas 2D
          const canvas = document.createElement('canvas');
          canvas.width = 1;
          canvas.height = 1;
          const ctx = canvas.getContext('2d');

          const resolveToRgb = (colorStr: string) => {
            if (!colorStr || colorStr === 'transparent' || !ctx) return colorStr;
            const modernColorRegex = /(?:oklch|oklab|lch|lab|hsl|hsla)\([^)]+\)/gi;
            if (!modernColorRegex.test(colorStr)) return colorStr;

            return colorStr.replace(modernColorRegex, (match) => {
              try {
                ctx.clearRect(0, 0, 1, 1);
                ctx.fillStyle = '#00000000'; // Reset to transparent
                ctx.fillStyle = match;
                ctx.fillRect(0, 0, 1, 1);
                const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
                return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
              } catch (e) {
                // Last ditch fallback for dark/light detect
                return match.includes('oklch(1') || match.includes('oklch(0.9') ? 'rgb(255,255,255)' : 'rgb(0,0,0)';
              }
            });
          };

          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            // Use window.getComputedStyle to get the fully resolved styles from the original document
            // html2canvas uses components' own window context in its host.
            const style = clonedDoc.defaultView?.getComputedStyle(el);
            if (!style) continue;

            // List of color-related properties we MUST override with resolved RGB
            const colorProps = [
              'color', 'background-color', 'border-color', 'border-top-color',
              'border-right-color', 'border-bottom-color', 'border-left-color',
              'box-shadow', 'fill', 'stroke', 'outline-color', 'text-decoration-color'
            ];

            colorProps.forEach(prop => {
              const val = style.getPropertyValue(prop);
              if (val && (val.includes('oklch') || val.includes('oklab') || val.includes('hsl'))) {
                el.style.setProperty(prop, resolveToRgb(val), 'important');
              }
            });

            // Also search all other properties just in case (e.g. gradients in background)
            for (let j = 0; j < style.length; j++) {
              const prop = style[j];
              if (colorProps.includes(prop)) continue;
              const val = style.getPropertyValue(prop);
              if (val && (val.includes('oklch') || val.includes('oklab'))) {
                el.style.setProperty(prop, resolveToRgb(val), 'important');
              }
            }
          }
        }
      });

      // Restore original styles
      cvDocument.style.transform = originalTransform;
      cvDocument.style.width = originalWidth;
      cvDocument.style.height = originalHeight;
      cvDocument.style.maxHeight = originalMaxHeight;
      cvDocument.style.overflow = originalOverflow;
      cvDocument.style.boxShadow = originalShadow;
      cvDocument.style.position = '';
      cvDocument.style.top = '';
      cvDocument.style.left = '';
      cvDocument.style.zIndex = '';

      // Create PDF at A4 size
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Place image at full A4 dimensions (no scaling needed - already captured at A4 ratio)
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);

      // Generate filename based on resume title
      const filename = `${resumeTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;

      // Download the PDF
      pdf.save(filename);

      toast({
        title: "✅ PDF Downloaded!",
        description: `Your resume has been saved as ${filename}`,
      });
    } catch (error) {
      console.error("PDF export error:", error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const updatePersonalInfo = (field: string, value: string) => {
    setData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value }
    }));
  };

  const addExperience = () => {
    setData(prev => ({
      ...prev,
      experience: [
        {
          id: Math.random().toString(36).substr(2, 9),
          company: "New Company",
          role: "Job Title",
          startDate: "2023-01",
          endDate: "Present",
          current: true,
          description: "Describe your responsibilities and achievements...",
        },
        ...prev.experience
      ]
    }));
  };

  const updateExperience = (id: string, field: string, value: any) => {
    setData(prev => ({
      ...prev,
      experience: prev.experience.map(exp =>
        exp.id === id ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const removeExperience = (id: string) => {
    setData(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
  };

  const addEducation = () => {
    setData(prev => ({
      ...prev,
      education: [
        {
          id: Math.random().toString(36).substr(2, 9),
          school: "University Name",
          degree: "Degree",
          field: "Field of Study",
          startDate: "2018-09",
          endDate: "2022-05",
          current: false,
          description: "",
        },
        ...prev.education
      ]
    }));
  };

  const updateEducation = (id: string, field: string, value: any) => {
    setData(prev => ({
      ...prev,
      education: prev.education.map(edu =>
        edu.id === id ? { ...edu, [field]: value } : edu
      )
    }));
  };

  const removeEducation = (id: string) => {
    setData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
  };

  const addProject = () => {
    setData(prev => ({
      ...prev,
      projects: [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: "New Project",
          description: "Project description...",
          link: "",
          technologies: ["React", "Node.js"],
        },
        ...prev.projects
      ]
    }));
  };

  const updateProject = (id: string, field: string, value: any) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.map(proj =>
        proj.id === id ? { ...proj, [field]: value } : proj
      )
    }));
  };

  const removeProject = (id: string) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.filter(proj => proj.id !== id)
    }));
  };

  const addLanguage = () => {
    setData(prev => ({
      ...prev,
      languages: [...prev.languages, { id: crypto.randomUUID(), name: "", proficiency: "Intermediate" as const }]
    }));
  };

  const updateLanguage = (id: string, field: string, value: any) => {
    setData(prev => ({
      ...prev,
      languages: prev.languages.map(lang =>
        lang.id === id ? { ...lang, [field]: value } : lang
      )
    }));
  };

  const removeLanguage = (id: string) => {
    setData(prev => ({
      ...prev,
      languages: prev.languages.filter(lang => lang.id !== id)
    }));
  };

  return (
    <div className={cn("h-screen flex flex-col overflow-hidden", isDark ? "bg-[#020617]" : "bg-slate-50")}>
      {/* Topbar */}
      <header className={cn(
        "h-16 border-b flex items-center justify-between px-6 z-20 shrink-0 backdrop-blur-xl",
        isDark ? "bg-[#020617]/80 border-white/5" : "bg-white/80 border-slate-200"
      )}>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.history.back()}
            className="hover:bg-slate-100 dark:hover:bg-slate-700"
            title="Go Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex flex-col">
            <span className={cn("font-black tracking-tight uppercase text-sm", isDark ? "text-white" : "text-slate-900")}>{resumeTitle}</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", savedResumeId ? "bg-emerald-500" : "bg-amber-500")} />
              <span className={cn("text-[9px] font-black uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-400")}>{savedResumeId ? "Synchronized" : "Draft"}</span>
            </div>
          </div>
        </div>

        {/* Step Indicator - Only show for new resumes */}
        {isNewResume && (
          <div className="hidden md:block">
            <BuilderStepIndicator currentStep={2} />
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className={cn("flex items-center gap-2 mr-4 p-1 rounded-xl border", isDark ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200")}>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 text-xs font-black hover:bg-white/10"
              onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}
            >-</Button>
            <span className={cn("text-[10px] font-black uppercase tracking-widest w-12 text-center", isDark ? "text-slate-400" : "text-slate-600")}>{Math.round(zoom * 100)}%</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 text-xs font-black hover:bg-white/10"
              onClick={() => setZoom(z => Math.min(1.5, z + 0.1))}
            >+</Button>
          </div>

          <Button variant="outline" className="gap-2" onClick={() => setShowThemeDialog(true)}>
            <Palette className="w-4 h-4" /> Theme
          </Button>

          {/* Theme Selection Dialog - Matches TemplateSelectionModal style */}
          <Dialog open={showThemeDialog} onOpenChange={(open) => {
            setShowThemeDialog(open);
            if (open) {
              // Scroll to center the selected template when dialog opens
              setTimeout(() => {
                const container = document.getElementById('builder-template-carousel');
                const selectedIndex = templates.findIndex(t => t.name === activeTemplate);
                if (container && selectedIndex >= 0) {
                  const cardWidth = 176; // 160px card + 16px gap
                  const containerWidth = container.offsetWidth;
                  const scrollPosition = Math.max(0, (selectedIndex * cardWidth) - (containerWidth / 2) + (cardWidth / 2));
                  container.scrollTo({ left: scrollPosition, behavior: 'smooth' });
                }
              }, 150);
            }
          }}>
            <DialogContent className={cn(
              "max-w-4xl w-[90vw] max-h-[85vh] overflow-hidden p-0",
              isDark ? "bg-slate-900 border-slate-800" : "bg-white"
            )}>
              <div className="p-4 sm:p-6 overflow-hidden">
                {/* Title */}
                <div className="text-center mb-4">
                  <h2 className={cn(
                    "text-xl sm:text-2xl font-bold",
                    isDark ? "text-white" : "text-slate-900"
                  )}>
                    Choose Template
                  </h2>
                  <p className={cn("text-sm mt-1", isDark ? "text-slate-400" : "text-slate-600")}>
                    Select a template and accent color
                  </p>
                </div>

                {/* Templates Carousel */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const container = document.getElementById('builder-template-carousel');
                      if (container) container.scrollBy({ left: -200, behavior: 'smooth' });
                    }}
                    className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md",
                      isDark ? "bg-slate-700 hover:bg-slate-600 text-white" : "bg-white hover:bg-slate-100 text-slate-700 border"
                    )}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div
                    id="builder-template-carousel"
                    className="flex-1 overflow-x-auto scrollbar-hide"
                    style={{ scrollBehavior: 'smooth' }}
                  >
                    <div className="flex gap-4 py-2 px-1">
                      {templates.map((t) => {
                        const isProLocked = t.isPro && isFreePlan;
                        return (
                          <div
                            key={t.name}
                            onClick={() => {
                              if (isProLocked) {
                                toast({
                                  title: "Pro Template",
                                  description: "Upgrade to Pro to use this template",
                                  variant: "destructive",
                                });
                                return;
                              }
                              setActiveTemplate(t.name);
                            }}
                            className={cn(
                              "relative w-[160px] flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all",
                              isProLocked
                                ? "cursor-not-allowed opacity-70"
                                : "cursor-pointer",
                              activeTemplate === t.name && !isProLocked
                                ? "border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg scale-[1.02]"
                                : isDark
                                  ? "border-slate-700 hover:border-slate-500 hover:shadow-md"
                                  : "border-slate-200 hover:border-slate-300 hover:shadow-lg"
                            )}
                          >
                            {/* Lock overlay for Pro templates */}
                            {isProLocked && (
                              <div className="absolute inset-0 z-20 bg-black/40 backdrop-blur-[1px] flex flex-col items-center justify-center">
                                <Lock className="w-6 h-6 text-white mb-1" />
                                <span className="text-[10px] text-white font-medium">PRO Only</span>
                              </div>
                            )}
                            {/* Selection indicator */}
                            {activeTemplate === t.name && !isProLocked && (
                              <div className="absolute top-1 left-1 z-10 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            )}
                            {/* PRO Badge */}
                            {t.isPro && (
                              <div className="absolute top-1 right-1 z-10 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                                PRO
                              </div>
                            )}
                            {/* CV Preview */}
                            <div className={cn(
                              "aspect-[3/4] p-1.5",
                              isDark ? "bg-slate-800" : "bg-slate-100"
                            )}>
                              {getTemplatePreview(t.name, activeColor)}
                            </div>
                            {/* Template Name */}
                            <div className={cn(
                              "py-2 text-center border-t",
                              isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100"
                            )}>
                              <span className={cn(
                                "text-sm font-medium",
                                isDark ? "text-white" : "text-slate-800"
                              )}>
                                {t.displayName}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const container = document.getElementById('builder-template-carousel');
                      if (container) container.scrollBy({ left: 200, behavior: 'smooth' });
                    }}
                    className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md",
                      isDark ? "bg-slate-700 hover:bg-slate-600 text-white" : "bg-white hover:bg-slate-100 text-slate-700 border"
                    )}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Footer with Color Picker */}
              <div className={cn(
                "border-t p-4 sm:p-6",
                isDark ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-200"
              )}>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Color Picker */}
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "text-xs font-medium",
                      isDark ? "text-slate-400" : "text-slate-500"
                    )}>
                      Color
                    </span>
                    <div className="flex gap-1.5">
                      {COLORS.map((c) => (
                        <button
                          key={c.name}
                          onClick={() => setActiveColor(c.value)}
                          className={cn(
                            "w-5 h-5 rounded-full transition-all duration-150 flex items-center justify-center",
                            activeColor === c.value
                              ? "ring-2 ring-offset-1 scale-110"
                              : "hover:scale-110"
                          )}
                          style={{ backgroundColor: c.value }}
                          title={c.name}
                        >
                          {activeColor === c.value && (
                            <Check className="w-3 h-3 text-white drop-shadow" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowThemeDialog(false)}
                    className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 h-10 px-6 text-sm font-medium shadow-lg shadow-indigo-500/25"
                  >
                    Apply Changes
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Post-Save Confirmation Dialog */}
          <Dialog open={showPostSaveDialog} onOpenChange={setShowPostSaveDialog}>
            <DialogContent className={cn("sm:max-w-md", isDark ? "bg-slate-900 border-slate-800" : "bg-white")}>
              <div className="text-center p-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h2 className={cn("text-2xl font-bold mb-2", isDark ? "text-white" : "text-slate-900")}>
                  Resume Saved!
                </h2>
                <p className={cn("text-base mb-6", isDark ? "text-slate-400" : "text-slate-600")}>
                  Your resume has been successfully saved. What would you like to do next?
                </p>

                <div className="flex flex-col gap-3">
                  <Button
                    className="w-full bg-indigo-600 hover:bg-indigo-700 h-11 text-lg shadow-lg group"
                    onClick={handleMakePublic}
                  >
                    <Globe className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                    Make Public & View Portfolio
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full h-11"
                    onClick={() => setLocation("/resumes")}
                  >
                    <LayoutTemplate className="w-5 h-5 mr-2" />
                    Go to My Resumes
                  </Button>

                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => setShowPostSaveDialog(false)}
                  >
                    <Wrench className="w-4 h-4 mr-2" />
                    Continue Editing
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button
            variant="outline"
            className={cn(
              "gap-2 transition-all duration-300",
              isDark
                ? "bg-transparent border-slate-700 hover:bg-slate-800 hover:text-white"
                : "bg-white hover:bg-slate-50"
            )}
            onClick={handleSave}
            disabled={isSaving}
          >
            <Save className="w-4 h-4" /> {isSaving ? "Saving..." : "Save Draft"}
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting}
            className={cn(
              "gap-2 shadow-lg hover:scale-105 transition-all duration-300 relative overflow-hidden group border-0",
              isExporting ? "opacity-80" : "shadow-indigo-500/25 dark:shadow-indigo-500/40"
            )}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 animate-gradient-x" />
            <div className="relative flex items-center gap-2">
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isExporting ? "Generating PDF..." : "Download PDF"}
            </div>
          </Button>
        </div >
      </header >

      {/* Main Workspace */}
      < div className="flex-1 overflow-hidden" >
        <ResizablePanelGroup direction="horizontal">

          {/* Editor Panel */}
          <ResizablePanel defaultSize={40} minSize={30} maxSize={60} className={cn("flex flex-col border-r relative z-10", isDark ? "bg-[#020617]/40 border-white/5 backdrop-blur-2xl" : "bg-white border-slate-200")}>
            <div className="flex-1 flex flex-col min-h-0">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">

                <div className="px-6 pt-6 pb-2 shrink-0">
                  <TabsList className="w-full justify-start h-auto flex-wrap gap-2 bg-transparent p-0">
                    {STEPS.map((step) => (
                      <TabsTrigger
                        key={step.id}
                        value={step.id}
                        className={cn(
                          "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300",
                          "data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-600/20",
                          isDark ? "text-slate-500 hover:text-slate-300" : "text-slate-600 hover:text-slate-900"
                        )}
                      >
                        <step.icon className="w-3 h-3 mr-2" />
                        {step.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>

                <ScrollArea className="flex-1 min-h-0">
                  <div className="p-8 max-w-2xl mx-auto pb-32">
                    <TabsContent value="personal" className="mt-0 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="space-y-4">
                        {/* Photo Upload Section */}
                        <div className="flex items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
                          <div className="relative">
                            {data.personalInfo.photo ? (
                              <div className="relative">
                                <img
                                  src={data.personalInfo.photo}
                                  alt="Profile"
                                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                                />
                                <button
                                  onClick={() => updatePersonalInfo("photo", "")}
                                  className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-colors"
                                  title="Remove photo"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <div className={cn(
                                "w-24 h-24 rounded-full flex items-center justify-center border-2 border-dashed",
                                isDark ? "bg-slate-700 border-slate-600" : "bg-slate-100 border-slate-300"
                              )}>
                                <User className="w-10 h-10 text-slate-400" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <Label className="text-base font-medium">Profile Photo</Label>
                            <p className={cn("text-sm mb-2", isDark ? "text-slate-400" : "text-slate-500")}>
                              Add a professional photo to your CV
                            </p>
                            <div className="flex gap-2">
                              <label className="cursor-pointer">
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      if (file.size > 5 * 1024 * 1024) {
                                        toast({
                                          title: "File too large",
                                          description: "Please select an image under 5MB",
                                          variant: "destructive"
                                        });
                                        return;
                                      }

                                      // Upload to server
                                      try {
                                        const formData = new FormData();
                                        formData.append('image', file);

                                        const response = await fetch('/api/upload/image', {
                                          method: 'POST',
                                          headers: {
                                            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                                          },
                                          body: formData
                                        });

                                        if (!response.ok) {
                                          throw new Error('Upload failed');
                                        }

                                        const result = await response.json();
                                        updatePersonalInfo("photo", result.url);

                                        toast({
                                          title: "Photo uploaded!",
                                          description: "Your profile photo has been updated.",
                                        });
                                      } catch (error) {
                                        console.error('Upload error:', error);
                                        toast({
                                          title: "Upload failed",
                                          description: "Could not upload image. Please try again.",
                                          variant: "destructive"
                                        });
                                      }
                                    }
                                  }}
                                />
                                <div className={cn(
                                  "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                                  isDark
                                    ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                                    : "bg-indigo-600 hover:bg-indigo-700 text-white"
                                )}>
                                  <Camera className="w-4 h-4" />
                                  {data.personalInfo.photo ? "Change Photo" : "Upload Photo"}
                                </div>
                              </label>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Full Name</Label>
                            <Input
                              value={data.personalInfo.fullName}
                              onChange={(e) => updatePersonalInfo("fullName", e.target.value)}
                              className={cn("h-11 transition-all focus:ring-2", isDark ? "bg-white/5 border-white/10 focus:border-indigo-500/50" : "bg-white border-slate-200")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Job Title</Label>
                            <Input
                              value={data.personalInfo.role}
                              onChange={(e) => updatePersonalInfo("role", e.target.value)}
                              className={cn("h-11 transition-all focus:ring-2", isDark ? "bg-white/5 border-white/10 focus:border-indigo-500/50" : "bg-white border-slate-200")}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Email</Label>
                            <Input
                              value={data.personalInfo.email}
                              onChange={(e) => updatePersonalInfo("email", e.target.value)}
                              className={cn("transition-all focus:ring-2", isDark ? "bg-white/5 border-white/10 focus:border-indigo-500/50" : "bg-white border-slate-200")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Phone</Label>
                            <Input
                              value={data.personalInfo.phone}
                              onChange={(e) => updatePersonalInfo("phone", e.target.value)}
                              className={cn("transition-all focus:ring-2", isDark ? "bg-white/5 border-white/10 focus:border-indigo-500/50" : "bg-white border-slate-200")}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Location</Label>
                            <Input
                              value={data.personalInfo.location}
                              onChange={(e) => updatePersonalInfo("location", e.target.value)}
                              className={cn("transition-all focus:ring-2", isDark ? "bg-white/5 border-white/10 focus:border-indigo-500/50" : "bg-white border-slate-200")}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Website</Label>
                            <Input
                              value={data.personalInfo.website}
                              onChange={(e) => updatePersonalInfo("website", e.target.value)}
                              placeholder="https://..."
                              className={cn("transition-all focus:ring-2", isDark ? "bg-white/5 border-white/10 focus:border-indigo-500/50" : "bg-white border-slate-200")}
                            />
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="summary" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="space-y-3">
                        <Label className={cn("text-base font-semibold", isDark ? "text-slate-200" : "text-slate-700")}>Professional Summary</Label>
                        <Textarea
                          className={cn(
                            "h-40 leading-relaxed resize-none transition-all duration-300",
                            "focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500",
                            isDark ? "bg-white/5 border-white/10 text-slate-100 placeholder:text-slate-500 focus:bg-white/10" : "bg-white border-slate-200 focus:shadow-lg"
                          )}
                          value={data.summary}
                          onChange={(e) => setData({ ...data, summary: e.target.value })}
                          placeholder="Write a compelling summary of your career... What makes you unique?"
                        />
                        <p className={cn("text-xs font-medium flex items-center gap-2", isDark ? "text-slate-500" : "text-slate-400")}>
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                          Tip: Keep it between 2-4 sentences. Focus on your biggest achievements.
                        </p>
                      </div>
                    </TabsContent>

                    <TabsContent value="experience" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className={cn(
                        "flex justify-between items-center sticky top-0 z-20 py-4 -mx-2 px-2 backdrop-blur-md transition-all",
                        isDark ? "bg-[#020617]/80 border-b border-white/5" : "bg-white/80 border-b border-slate-100"
                      )}>
                        <div>
                          <h3 className={cn("text-lg font-bold tracking-tight", isDark ? "text-white" : "text-slate-900")}>Work Experience ({data.experience.length})</h3>
                          <p className={cn("text-xs font-medium uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-500")}>Employment History</p>
                        </div>
                        <Button onClick={addExperience} className={cn(
                          "gap-2 h-9 px-4 py-2 rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all",
                          isDark ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-indigo-600 text-white hover:bg-indigo-700"
                        )}>
                          <Plus className="w-4 h-4" /> Add Position
                        </Button>
                      </div>

                      <div className="space-y-6">
                        {data.experience.map((exp, index) => (
                          <Card key={exp.id} className={cn(
                            "relative group transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden",
                            isDark ? "bg-white/5 border-white/10 hover:border-indigo-500/50" : "bg-white border-slate-200 hover:border-indigo-200"
                          )}>
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/0 group-hover:bg-indigo-500 transition-all duration-300" />
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-full" onClick={() => removeExperience(exp.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <CardContent className="pt-8 pb-6 px-6 space-y-5">
                              <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Job Title</Label>
                                  <Input
                                    value={exp.role}
                                    onChange={(e) => updateExperience(exp.id, "role", e.target.value)}
                                    className={cn("font-bold transition-all focus:ring-2", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                    placeholder="e.g. Senior Engineer"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Company</Label>
                                  <Input
                                    value={exp.company}
                                    onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                                    className={cn("transition-all focus:ring-2", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                    placeholder="e.g. Acme Corp"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Start Date</Label>
                                  <Input
                                    type="month"
                                    value={exp.startDate}
                                    onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)}
                                    className={cn(isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200")}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>End Date</Label>
                                  <Input
                                    type="month"
                                    disabled={exp.current}
                                    value={exp.endDate}
                                    onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)}
                                    className={cn(isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200")}
                                  />
                                  <div className="flex items-center gap-2 mt-2">
                                    <div className="relative flex items-center">
                                      <input
                                        type="checkbox"
                                        id={`current-${exp.id}`}
                                        checked={exp.current}
                                        onChange={(e) => updateExperience(exp.id, "current", e.target.checked)}
                                        className="peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground accent-indigo-600"
                                      />
                                    </div>
                                    <label htmlFor={`current-${exp.id}`} className={cn("text-xs font-medium cursor-pointer select-none", isDark ? "text-slate-400" : "text-slate-600")}>I currently work here</label>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Description</Label>
                                <Textarea
                                  value={exp.description}
                                  onChange={(e) => updateExperience(exp.id, "description", e.target.value)}
                                  className={cn(
                                    "h-28 resize-none transition-all focus:ring-2",
                                    isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200"
                                  )}
                                  placeholder="• Led a team of..."
                                />
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="education" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className={cn(
                        "flex justify-between items-center sticky top-0 z-20 py-4 -mx-2 px-2 backdrop-blur-md transition-all",
                        isDark ? "bg-[#020617]/80 border-b border-white/5" : "bg-white/80 border-b border-slate-100"
                      )}>
                        <div>
                          <h3 className={cn("text-lg font-bold tracking-tight", isDark ? "text-white" : "text-slate-900")}>Education ({data.education.length})</h3>
                          <p className={cn("text-xs font-medium uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-500")}>Academic Background</p>
                        </div>
                        <Button onClick={addEducation} className={cn(
                          "gap-2 h-9 px-4 py-2 rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all",
                          isDark ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-indigo-600 text-white hover:bg-indigo-700"
                        )}>
                          <Plus className="w-4 h-4" /> Add Education
                        </Button>
                      </div>

                      <div className="space-y-6">
                        {data.education.map((edu) => (
                          <Card key={edu.id} className={cn(
                            "relative group transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden",
                            isDark ? "bg-white/5 border-white/10 hover:border-indigo-500/50" : "bg-white border-slate-200 hover:border-indigo-200"
                          )}>
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/0 group-hover:bg-indigo-500 transition-all duration-300" />
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-full" onClick={() => removeEducation(edu.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <CardContent className="pt-8 pb-6 px-6 space-y-5">
                              <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>School / University</Label>
                                  <Input
                                    value={edu.school}
                                    onChange={(e) => updateEducation(edu.id, "school", e.target.value)}
                                    className={cn("font-bold transition-all focus:ring-2", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Degree</Label>
                                  <Input
                                    value={edu.degree}
                                    onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                                    className={cn("transition-all focus:ring-2", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                  />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Field of Study</Label>
                                <Input
                                  value={edu.field}
                                  onChange={(e) => updateEducation(edu.id, "field", e.target.value)}
                                  className={cn("transition-all focus:ring-2", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-5">
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Start Date</Label>
                                  <Input
                                    type="month"
                                    value={edu.startDate}
                                    onChange={(e) => updateEducation(edu.id, "startDate", e.target.value)}
                                    className={cn(isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200")}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>End Date</Label>
                                  <Input
                                    type="month"
                                    value={edu.endDate}
                                    onChange={(e) => updateEducation(edu.id, "endDate", e.target.value)}
                                    className={cn(isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200")}
                                  />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="skills" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="space-y-4">
                        <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Skills (Comma separated)</Label>
                        <Textarea
                          value={data.skills.join(", ")}
                          onChange={(e) => setData({ ...data, skills: e.target.value.split(",").map(s => s.trim()) })}
                          className={cn(
                            "h-32 resize-none transition-all duration-300 leading-relaxed font-mono text-sm",
                            isDark ? "bg-black/20 border-white/10 text-slate-300 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200"
                          )}
                          placeholder="React, Node.js, Product Management, Public Speaking..."
                        />
                        <div className="flex flex-wrap gap-2">
                          {data.skills.map((skill, i) => (
                            <div key={i} className={cn(
                              "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border transition-all hover:scale-105 select-none cursor-default",
                              isDark ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/20" : "bg-indigo-50 text-indigo-600 border-indigo-100"
                            )}>
                              {skill}
                            </div>
                          ))}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="projects" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className={cn(
                        "flex justify-between items-center sticky top-0 z-20 py-4 -mx-2 px-2 backdrop-blur-md transition-all",
                        isDark ? "bg-[#020617]/80 border-b border-white/5" : "bg-white/80 border-b border-slate-100"
                      )}>
                        <div>
                          <h3 className={cn("text-lg font-bold tracking-tight", isDark ? "text-white" : "text-slate-900")}>Projects ({data.projects.length})</h3>
                          <p className={cn("text-xs font-medium uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-500")}>Showcase your work</p>
                        </div>
                        <Button onClick={addProject} className={cn(
                          "gap-2 h-9 px-4 py-2 rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all",
                          isDark ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-indigo-600 text-white hover:bg-indigo-700"
                        )}>
                          <Plus className="w-4 h-4" /> Add Project
                        </Button>
                      </div>

                      <div className="space-y-6">
                        {data.projects.map((proj) => (
                          <Card key={proj.id} className={cn(
                            "relative group transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden",
                            isDark ? "bg-white/5 border-white/10 hover:border-indigo-500/50" : "bg-white border-slate-200 hover:border-indigo-200"
                          )}>
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/0 group-hover:bg-indigo-500 transition-all duration-300" />
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-full" onClick={() => removeProject(proj.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <CardContent className="pt-8 pb-6 px-6 space-y-5">
                              <div className="space-y-2">
                                <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Project Name</Label>
                                <Input
                                  value={proj.name}
                                  onChange={(e) => updateProject(proj.id, "name", e.target.value)}
                                  className={cn("font-bold transition-all focus:ring-2", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Project Link</Label>
                                <Input
                                  value={proj.link}
                                  onChange={(e) => updateProject(proj.id, "link", e.target.value)}
                                  placeholder="github.com/..."
                                  className={cn("transition-all focus:ring-2", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Description</Label>
                                <Textarea
                                  value={proj.description}
                                  onChange={(e) => updateProject(proj.id, "description", e.target.value)}
                                  className={cn(
                                    "h-24 resize-none transition-all focus:ring-2",
                                    isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200"
                                  )}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Technologies (Comma separated)</Label>
                                <Input
                                  value={proj.technologies.join(", ")}
                                  onChange={(e) => updateProject(proj.id, "technologies", e.target.value.split(",").map(s => s.trim()))}
                                  className={cn("transition-all focus:ring-2 font-mono text-sm", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                />
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>

                    {/* Gallery Section */}
                    <TabsContent value="gallery" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className={cn(
                        "flex justify-between items-center sticky top-0 z-20 py-4 -mx-2 px-2 backdrop-blur-md transition-all",
                        isDark ? "bg-[#020617]/80 border-b border-white/5" : "bg-white/80 border-b border-slate-100"
                      )}>
                        <div>
                          <h3 className={cn("text-lg font-bold tracking-tight", isDark ? "text-white" : "text-slate-900")}>Media Gallery</h3>
                          <p className={cn("text-xs font-medium uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-500")}>Portfolio & Visuals</p>
                        </div>
                        <label className="cursor-pointer">
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={async (e) => {
                              const files = e.target.files;
                              if (!files || files.length === 0) return;

                              const uploadedItems: GalleryItem[] = [];
                              for (let i = 0; i < files.length; i++) {
                                const file = files[i];
                                if (file.size > 5 * 1024 * 1024) {
                                  toast({ title: "File too large", description: `${file.name} exceeds 5MB`, variant: "destructive" });
                                  continue;
                                }

                                try {
                                  const formData = new FormData();
                                  formData.append('image', file);

                                  const response = await fetch('/api/upload/image', {
                                    method: 'POST',
                                    headers: {
                                      'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                                    },
                                    body: formData
                                  });

                                  if (response.ok) {
                                    const result = await response.json();
                                    uploadedItems.push({
                                      id: Math.random().toString(36).substring(2, 9),
                                      url: result.url,
                                      thumbnail: result.thumbnailUrl,
                                      title: "",
                                      description: "",
                                      link: ""
                                    });
                                  }
                                } catch (err) {
                                  console.error("Gallery upload failed", err);
                                }
                              }

                              if (uploadedItems.length > 0) {
                                setData(prev => ({
                                  ...prev,
                                  gallery: [...(prev.gallery || []), ...uploadedItems]
                                }));
                                toast({ title: "Success", description: `Uploaded ${uploadedItems.length} images to your gallery.` });
                              }
                            }}
                          />
                          <div className={cn(
                            "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-colors h-9 px-4 py-2 shadow-lg shadow-indigo-500/20 hover:scale-105",
                            isDark ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-indigo-600 text-white hover:bg-indigo-700"
                          )}>
                            <Plus className="w-4 h-4" /> Add Images
                          </div>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {(data.gallery || []).map((item, index) => (
                          <Card key={item.id} className={cn(
                            "overflow-hidden group transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
                            isDark ? "bg-white/5 border-white/10 hover:border-indigo-500/50" : "bg-white border-slate-200 hover:border-indigo-200"
                          )}>
                            <div className="aspect-video relative overflow-hidden bg-slate-900/50">
                              <img src={item.thumbnail || item.url} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <button
                                  onClick={() => {
                                    const newGallery = [...(data.gallery || [])];
                                    newGallery.splice(index, 1);
                                    setData(prev => ({ ...prev, gallery: newGallery }));
                                  }}
                                  className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transform scale-90 hover:scale-110 transition-all shadow-lg"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                            <CardContent className="p-4 space-y-3">
                              <Input
                                placeholder="Project Title"
                                value={item.title}
                                className={cn("h-9 font-bold", isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200")}
                                onChange={(e) => {
                                  const newGallery = [...(data.gallery || [])];
                                  newGallery[index].title = e.target.value;
                                  setData(prev => ({ ...prev, gallery: newGallery }));
                                }}
                              />
                              <Input
                                placeholder="Link (e.g. github.com)"
                                value={item.link || ""}
                                className={cn("h-8 text-xs font-mono", isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200")}
                                onChange={(e) => {
                                  const newGallery = [...(data.gallery || [])];
                                  newGallery[index].link = e.target.value;
                                  setData(prev => ({ ...prev, gallery: newGallery }));
                                }}
                              />
                              <Textarea
                                placeholder="Brief description..."
                                value={item.description}
                                className={cn("min-h-[60px] text-xs resize-none", isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200")}
                                onChange={(e) => {
                                  const newGallery = [...(data.gallery || [])];
                                  newGallery[index].description = e.target.value;
                                  setData(prev => ({ ...prev, gallery: newGallery }));
                                }}
                              />
                            </CardContent>
                          </Card>
                        ))}
                      </div>

                      {(data.gallery || []).length === 0 && (
                        <div className={cn(
                          "flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed transition-all",
                          isDark ? "border-slate-800 bg-slate-900/50" : "border-slate-200 bg-slate-50/50"
                        )}>
                          <div className={cn("w-16 h-16 rounded-full flex items-center justify-center mb-4", isDark ? "bg-slate-800" : "bg-white shadow-sm")}>
                            <ImageIcon className={cn("w-8 h-8", isDark ? "text-slate-600" : "text-slate-400")} />
                          </div>
                          <h4 className={cn("text-lg font-semibold mb-1", isDark ? "text-white" : "text-slate-900")}>No images added</h4>
                          <p className={cn("text-sm max-w-xs text-center", isDark ? "text-slate-500" : "text-slate-500")}>
                            Upload screenshots, designs, or photos to showcase your work visually.
                          </p>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="languages" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className={cn(
                        "flex justify-between items-center sticky top-0 z-20 py-4 -mx-2 px-2 backdrop-blur-md transition-all",
                        isDark ? "bg-[#020617]/80 border-b border-white/5" : "bg-white/80 border-b border-slate-100"
                      )}>
                        <div>
                          <h3 className={cn("text-lg font-bold tracking-tight", isDark ? "text-white" : "text-slate-900")}>Languages ({data.languages.length})</h3>
                          <p className={cn("text-xs font-medium uppercase tracking-widest", isDark ? "text-slate-500" : "text-slate-500")}>Communication</p>
                        </div>
                        <Button type="button" onClick={addLanguage} className={cn(
                          "gap-2 h-9 px-4 py-2 rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all",
                          isDark ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-indigo-600 text-white hover:bg-indigo-700"
                        )}>
                          <Plus className="w-4 h-4" /> Add Language
                        </Button>
                      </div>

                      <div className="space-y-4">
                        {data.languages.map((lang) => (
                          <Card key={lang.id} className={cn(
                            "relative group transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden",
                            isDark ? "bg-white/5 border-white/10 hover:border-indigo-500/50" : "bg-white border-slate-200 hover:border-indigo-200"
                          )}>
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/0 group-hover:bg-indigo-500 transition-all duration-300" />
                            <div className="flex items-center justify-between p-4 border-b border-slate-100/10">
                              <h4 className={cn("text-sm font-bold", isDark ? "text-slate-200" : "text-slate-700")}>{lang.name || "New Language"}</h4>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeLanguage(lang.id)}
                                className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-full"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <CardContent className="pt-4 space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Language</Label>
                                  <Input
                                    value={lang.name}
                                    onChange={(e) => updateLanguage(lang.id, "name", e.target.value)}
                                    placeholder="e.g. English"
                                    className={cn("transition-all focus:ring-2", isDark ? "bg-black/20 border-white/10 focus:border-indigo-500/50" : "bg-slate-50 border-slate-200")}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className={cn(isDark ? "text-slate-300" : "text-slate-600")}>Proficiency</Label>
                                  <select
                                    value={lang.proficiency}
                                    onChange={(e) => updateLanguage(lang.id, "proficiency", e.target.value)}
                                    className={cn(
                                      "w-full h-10 px-3 rounded-md border text-sm focus:outline-none focus:ring-2 transition-all",
                                      isDark
                                        ? "bg-black/20 border-white/10 text-slate-200 focus:border-indigo-500/50 focus:ring-indigo-500/20"
                                        : "bg-slate-50 border-slate-200 text-slate-900 focus:ring-indigo-200"
                                    )}
                                  >
                                    <option value="Native">Native</option>
                                    <option value="Fluent">Fluent</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Basic">Basic</option>
                                  </select>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>
                  </div>
                </ScrollArea>
              </Tabs>
            </div>
          </ResizablePanel>

          <ResizableHandle />

          {/* Preview Panel */}
          <ResizablePanel defaultSize={60} className={cn("relative overflow-hidden", isDark ? "bg-[#020617]" : "bg-slate-100/50")}>
            {isDark && (
              <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] pointer-events-none mix-blend-overlay" />
            )}
            <div className="h-full w-full overflow-auto p-4 md:p-12 flex justify-center items-start relative z-10">
              <CVPreview
                ref={previewRef}
                data={data}
                scale={zoom}
                template={activeTemplate}
                color={activeColor}
                customCode={templates.find(t => t.name === activeTemplate)?.templateData?.code}
              />
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div >
    </div >
  );
}
