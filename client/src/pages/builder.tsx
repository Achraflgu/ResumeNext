import { useState, useRef } from "react";
import { useLocation } from "wouter";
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
  Download, 
  Eye, 
  LayoutTemplate, 
  Save, 
  User, 
  Briefcase, 
  GraduationCap, 
  Wrench, 
  Globe,
  Palette
} from "lucide-react";
import CVPreview from "@/components/cv-preview";
import { INITIAL_DATA, CVData } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useToast } from "@/hooks/use-toast";

const STEPS = [
  { id: "personal", label: "Personal", icon: User },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "projects", label: "Projects", icon: Globe },
  { id: "summary", label: "Summary", icon: LayoutTemplate },
];

export default function BuilderPage() {
  const [data, setData] = useState<CVData>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState("personal");
  const [isExporting, setIsExporting] = useState(false);
  const [zoom, setZoom] = useState(0.8);
  const previewRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleExport = async () => {
    if (!previewRef.current) return;
    setIsExporting(true);
    
    try {
      const canvas = await html2canvas(previewRef.current, {
        scale: 2, // Higher quality
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${data.personalInfo.fullName.replace(/\s+/g, "_")}_CV.pdf`);
      
      toast({
        title: "Resume Exported",
        description: "Your PDF has been downloaded successfully.",
      });
    } catch (error) {
      console.error("Export failed", error);
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: "There was an error generating your PDF.",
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

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Topbar */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-20 shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900">Untitled Resume</span>
            <span className="text-xs text-slate-500">Last saved just now</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-4 bg-slate-100 p-1 rounded-lg">
             <Button 
               variant="ghost" 
               size="sm" 
               className="h-7 w-7 p-0 text-xs"
               onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}
             >-</Button>
             <span className="text-xs font-mono w-8 text-center">{Math.round(zoom * 100)}%</span>
             <Button 
               variant="ghost" 
               size="sm" 
               className="h-7 w-7 p-0 text-xs"
               onClick={() => setZoom(z => Math.min(1.5, z + 0.1))}
             >+</Button>
          </div>
          <Button variant="outline" className="gap-2">
            <Palette className="w-4 h-4" /> Theme
          </Button>
          <Button variant="outline" className="gap-2">
            <Save className="w-4 h-4" /> Save
          </Button>
          <Button onClick={handleExport} disabled={isExporting} className="gap-2 shadow-lg shadow-primary/20">
            {isExporting ? (
              <span className="animate-spin">⌛</span>
            ) : (
              <Download className="w-4 h-4" />
            )}
            Export PDF
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          
          {/* Editor Panel */}
          <ResizablePanel defaultSize={40} minSize={30} maxSize={60} className="bg-white border-r border-slate-200 flex flex-col">
            <div className="flex-1 flex flex-col overflow-hidden">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                
                {/* Steps Navigation */}
                <div className="px-6 pt-6 pb-2">
                  <TabsList className="w-full justify-start h-auto flex-wrap gap-2 bg-transparent p-0">
                    {STEPS.map((step) => (
                      <TabsTrigger 
                        key={step.id} 
                        value={step.id}
                        className={cn(
                          "data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20 px-4 py-2 rounded-full"
                        )}
                      >
                        <step.icon className="w-4 h-4 mr-2" />
                        {step.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>

                <ScrollArea className="flex-1">
                  <div className="p-6 max-w-2xl mx-auto">
                    <TabsContent value="personal" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Full Name</Label>
                            <Input 
                              value={data.personalInfo.fullName} 
                              onChange={(e) => updatePersonalInfo("fullName", e.target.value)} 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Job Title</Label>
                            <Input 
                              value={data.personalInfo.role} 
                              onChange={(e) => updatePersonalInfo("role", e.target.value)} 
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input 
                            value={data.personalInfo.email} 
                            onChange={(e) => updatePersonalInfo("email", e.target.value)} 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input 
                            value={data.personalInfo.phone} 
                            onChange={(e) => updatePersonalInfo("phone", e.target.value)} 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Location</Label>
                          <Input 
                            value={data.personalInfo.location} 
                            onChange={(e) => updatePersonalInfo("location", e.target.value)} 
                          />
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="summary" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                       <div className="space-y-2">
                          <Label>Professional Summary</Label>
                          <Textarea 
                            className="h-40 leading-relaxed"
                            value={data.summary}
                            onChange={(e) => setData({...data, summary: e.target.value})}
                            placeholder="Write a compelling summary of your career..."
                          />
                          <p className="text-xs text-slate-500">Tip: Keep it between 2-4 sentences. Focus on your biggest achievements.</p>
                       </div>
                    </TabsContent>
                    
                    <TabsContent value="experience" className="mt-0 space-y-6">
                      <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl">
                        <p className="text-slate-500 mb-4">Experience form editing is a placeholder in this mockup.</p>
                        <Button variant="outline">Add Position</Button>
                      </div>
                      {data.experience.map((exp) => (
                        <div key={exp.id} className="p-4 border border-slate-200 rounded-lg bg-slate-50">
                          <div className="font-bold">{exp.role}</div>
                          <div className="text-sm text-slate-500">{exp.company}</div>
                        </div>
                      ))}
                    </TabsContent>

                    {/* Other tabs would follow similar patterns */}
                    <TabsContent value="education" className="mt-0">
                        <div className="text-center text-slate-500 py-8">Education editing placeholder</div>
                    </TabsContent>
                    <TabsContent value="skills" className="mt-0">
                         <div className="space-y-2">
                            <Label>Skills (Comma separated)</Label>
                            <Textarea 
                              value={data.skills.join(", ")}
                              onChange={(e) => setData({...data, skills: e.target.value.split(",").map(s => s.trim())})}
                            />
                         </div>
                    </TabsContent>
                    <TabsContent value="projects" className="mt-0">
                        <div className="text-center text-slate-500 py-8">Projects editing placeholder</div>
                    </TabsContent>
                  </div>
                </ScrollArea>
              </Tabs>
            </div>
          </ResizablePanel>

          <ResizableHandle />

          {/* Preview Panel */}
          <ResizablePanel defaultSize={60} className="bg-slate-100/50">
            <div className="h-full w-full overflow-auto p-10 flex justify-center items-start">
              <CVPreview ref={previewRef} data={data} scale={zoom} />
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
