import { useEffect, useState } from "react";
import { useRoute, useParams } from "wouter";
import CVPreview from "@/components/cv-preview";
import { CVData } from "@/lib/types";
import { Loader2, Share2, Download, Mail, Phone, MapPin, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef } from "react";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ContactModal } from "@/components/ContactModal";

interface PublicResume {
    id: string;
    title: string;
    data: CVData;
    template: string;
    color: string;
    userId?: string;
}

export default function PublicPortfolio() {
    // Try to match both /p/:username and /p/:username/:resumeId
    const [matchUsername, paramsUsername] = useRoute("/p/:username");
    const [matchWithId, paramsWithId] = useRoute("/p/:username/:resumeId");

    const username = paramsWithId?.username || paramsUsername?.username;
    const resumeId = paramsWithId?.resumeId;

    const [resume, setResume] = useState<PublicResume | null>(null);
    const [allPublicResumes, setAllPublicResumes] = useState<PublicResume[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showContactModal, setShowContactModal] = useState(false);
    const [portfolioUserId, setPortfolioUserId] = useState<string>("");
    const [isExporting, setIsExporting] = useState(false);
    const previewRef = useRef<HTMLDivElement>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (username) {
            if (resumeId) {
                fetchResumeById(username, resumeId);
            } else {
                fetchPublicResume(username);
            }
        }
    }, [username, resumeId]);

    const fetchPublicResume = async (username: string) => {
        try {
            setLoading(true);
            setError(null);

            // Fetch all public resumes for this user
            const response = await fetch(`/api/public-portfolio/${username}`);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                if (response.status === 404) {
                    setError("Portfolio not found. Make sure you have set a resume as your public portfolio.");
                } else {
                    setError(errorData.message || "Failed to load portfolio");
                }
                return;
            }

            const data = await response.json();
            if (data.resume) {
                setResume(data.resume);
                setAllPublicResumes(data.allPublicResumes || [data.resume]);
                setPortfolioUserId(data.userId || data.resume.userId || "");
            } else {
                setError("No resume data found");
            }
        } catch (err) {
            console.error("Error fetching public resume:", err);
            setError("Failed to load portfolio");
        } finally {
            setLoading(false);
        }
    };

    const fetchResumeById = async (username: string, resumeId: string) => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`/api/public-portfolio/${username}/${resumeId}`);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                if (response.status === 404) {
                    setError("This portfolio is not publicly available.");
                } else {
                    setError(errorData.message || "Failed to load portfolio");
                }
                return;
            }

            const data = await response.json();
            if (data.resume) {
                setResume(data.resume);
                setAllPublicResumes(data.allPublicResumes || [data.resume]);
                setPortfolioUserId(data.userId || data.resume.userId || "");
            } else {
                setError("No resume data found");
            }
        } catch (err) {
            console.error("Error fetching public resume:", err);
            setError("Failed to load portfolio");
        } finally {
            setLoading(false);
        }
    };

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        toast({
            title: "Link Copied!",
            description: "Portfolio link copied to clipboard",
        });
    };

    const handleDownloadPDF = async () => {
        if (!previewRef.current || !resume) return;

        setIsExporting(true);
        toast({
            title: "📄 Generating PDF...",
            description: "Please wait while we create high-quality resume.",
        });

        try {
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
                                return match.includes('oklch(1') || match.includes('oklch(0.9') ? 'rgb(255,255,255)' : 'rgb(0,0,0)';
                            }
                        });
                    };

                    const allElements = clonedDoc.getElementsByTagName('*');
                    for (let i = 0; i < allElements.length; i++) {
                        const el = allElements[i] as HTMLElement;
                        const style = clonedDoc.defaultView?.getComputedStyle(el);
                        if (!style) continue;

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

            pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);

            const resumeTitle = resume.title || "resume";
            const filename = `${resumeTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
            pdf.save(filename);

            toast({
                title: "✅ PDF Downloaded!",
                description: `Your resume has been saved as ${filename}`,
            });
        } catch (error) {
            console.error("PDF export error:", error);
            toast({
                title: "Export Failed",
                description: "Failed to generate PDF. Please try again.",
                variant: "destructive"
            });
        } finally {
            setIsExporting(false);
        }
    };

    // Get current index in all resumes list
    const currentIndex = allPublicResumes.findIndex(r => r.id === resume?.id);
    const hasMultiple = allPublicResumes.length > 1;

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-lg text-slate-600">Loading portfolio...</p>
                </div>
            </div>
        );
    }

    if (error || !resume) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md">
                    <h1 className="text-2xl font-bold text-slate-900 mb-4">Portfolio Not Found</h1>
                    <p className="text-slate-600 mb-6">{error || "This portfolio doesn't exist or is not publicly available."}</p>
                    <Link href="/">
                        <Button className="bg-indigo-600 hover:bg-indigo-700">
                            Go to Homepage
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    const recipientName = resume?.data?.personalInfo?.fullName || username || "this person";

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 print:bg-white">
            {/* Floating Header - Hidden during print */}
            <div className="fixed top-4 right-4 z-50 flex gap-2 print:hidden">
                <Button
                    onClick={() => setShowContactModal(true)}
                    className="shadow-lg bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white"
                >
                    <Mail className="h-4 w-4 mr-2" />
                    Contact Me
                </Button>
                <Button
                    onClick={handleShare}
                    className="shadow-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                >
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                </Button>
                <Button
                    onClick={handleDownloadPDF}
                    disabled={isExporting}
                    className="shadow-lg bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                    {isExporting ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                        <Download className="h-4 w-4 mr-2" />
                    )}
                    {isExporting ? "Exporting..." : "Download"}
                </Button>
            </div>

            {/* CV Preview */}
            <div className="flex justify-center py-16 print:py-0" ref={previewRef}>
                <CVPreview
                    data={resume.data as CVData}
                    template={(resume as any).template || "modern"}
                    color={(resume as any).color || "#2563EB"}
                />
            </div>

            {/* Contact Modal */}
            <ContactModal
                open={showContactModal}
                onOpenChange={setShowContactModal}
                userId={portfolioUserId}
                resumeId={resume?.id || ""}
                recipientName={recipientName}
            />
        </div>
    );
}
