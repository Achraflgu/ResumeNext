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
  Check
} from "lucide-react";
import CVPreview from "@/components/cv-preview";
import { INITIAL_DATA, CVData } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useToast } from "@/hooks/use-toast";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

const STEPS = [
  { id: "personal", label: "Personal", icon: User },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "projects", label: "Projects", icon: Globe },
  { id: "summary", label: "Summary", icon: LayoutTemplate },
];

const COLORS = [
  { name: "Blue", value: "#2563EB" },
  { name: "Green", value: "#10B981" },
  { name: "Purple", value: "#8B5CF6" },
  { name: "Red", value: "#EF4444" },
  { name: "Slate", value: "#475569" },
  { name: "Orange", value: "#F97316" },
];

export default function BuilderPage() {
  const [data, setData] = useState<CVData>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState("personal");
  const [activeTemplate, setActiveTemplate] = useState<"modern" | "minimal" | "classic">("modern");
  const [activeColor, setActiveColor] = useState("#2563EB");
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
          
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Palette className="w-4 h-4" /> Theme
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" align="end">
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none text-sm text-muted-foreground mb-3">Select Template</h4>
                  {["modern", "minimal", "classic"].map((t) => (
                    <div 
                      key={t}
                      className={cn(
                        "flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-slate-100",
                        activeTemplate === t && "bg-primary/10 text-primary"
                      )}
                      onClick={() => setActiveTemplate(t as any)}
                    >
                      <span className="capitalize">{t}</span>
                      {activeTemplate === t && <Check className="w-4 h-4" />}
                    </div>
                  ))}
                </div>
                
                <div className="space-y-2 pt-2 border-t border-border">
                  <h4 className="font-medium leading-none text-sm text-muted-foreground mb-3">Accent Color</h4>
                  <div className="grid grid-cols-6 gap-2">
                    {COLORS.map((c) => (
                      <div
                        key={c.name}
                        className={cn(
                          "w-6 h-6 rounded-full cursor-pointer ring-offset-2 transition-all",
                          activeColor === c.value && "ring-2 ring-slate-900 scale-110"
                        )}
                        style={{ backgroundColor: c.value }}
                        onClick={() => setActiveColor(c.value)}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" className="gap-2" onClick={() => toast({ title: "Saved", description: "Your changes have been saved." })}>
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
                  <div className="p-6 max-w-2xl mx-auto pb-20">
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
                        <div className="space-y-2">
                          <Label>Website</Label>
                          <Input 
                            value={data.personalInfo.website} 
                            onChange={(e) => updatePersonalInfo("website", e.target.value)} 
                          />
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="summary" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                       <div className="space-y-2">
                          <Label>Professional Summary</Label>
                          <Textarea 
                            className="h-40 leading-relaxed resize-none"
                            value={data.summary}
                            onChange={(e) => setData({...data, summary: e.target.value})}
                            placeholder="Write a compelling summary of your career..."
                          />
                          <p className="text-xs text-slate-500">Tip: Keep it between 2-4 sentences. Focus on your biggest achievements.</p>
                       </div>
                    </TabsContent>
                    
                    <TabsContent value="experience" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-medium">Work Experience</h3>
                        <Button onClick={addExperience} size="sm" variant="outline">
                          <Plus className="w-4 h-4 mr-2" /> Add Position
                        </Button>
                      </div>
                      
                      <div className="space-y-4">
                        {data.experience.map((exp, index) => (
                          <Card key={exp.id} className="relative group">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => removeExperience(exp.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <CardContent className="pt-6 space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Job Title</Label>
                                  <Input value={exp.role} onChange={(e) => updateExperience(exp.id, "role", e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Company</Label>
                                  <Input value={exp.company} onChange={(e) => updateExperience(exp.id, "company", e.target.value)} />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Start Date</Label>
                                  <Input type="month" value={exp.startDate} onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                  <Label>End Date</Label>
                                  <Input type="month" disabled={exp.current} value={exp.endDate} onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)} />
                                  <div className="flex items-center gap-2 mt-1">
                                    <input 
                                      type="checkbox" 
                                      id={`current-${exp.id}`} 
                                      checked={exp.current} 
                                      onChange={(e) => updateExperience(exp.id, "current", e.target.checked)}
                                      className="accent-primary"
                                    />
                                    <label htmlFor={`current-${exp.id}`} className="text-xs text-slate-500">I currently work here</label>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea 
                                  value={exp.description} 
                                  onChange={(e) => updateExperience(exp.id, "description", e.target.value)} 
                                  className="h-24 resize-none"
                                />
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="education" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-medium">Education</h3>
                        <Button onClick={addEducation} size="sm" variant="outline">
                          <Plus className="w-4 h-4 mr-2" /> Add Education
                        </Button>
                      </div>
                      
                      <div className="space-y-4">
                        {data.education.map((edu) => (
                          <Card key={edu.id} className="relative group">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => removeEducation(edu.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <CardContent className="pt-6 space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>School / University</Label>
                                  <Input value={edu.school} onChange={(e) => updateEducation(edu.id, "school", e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                  <Label>Degree</Label>
                                  <Input value={edu.degree} onChange={(e) => updateEducation(edu.id, "degree", e.target.value)} />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label>Field of Study</Label>
                                <Input value={edu.field} onChange={(e) => updateEducation(edu.id, "field", e.target.value)} />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Start Date</Label>
                                  <Input type="month" value={edu.startDate} onChange={(e) => updateEducation(edu.id, "startDate", e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                  <Label>End Date</Label>
                                  <Input type="month" value={edu.endDate} onChange={(e) => updateEducation(edu.id, "endDate", e.target.value)} />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="skills" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                         <div className="space-y-4">
                            <Label>Skills (Comma separated)</Label>
                            <Textarea 
                              value={data.skills.join(", ")}
                              onChange={(e) => setData({...data, skills: e.target.value.split(",").map(s => s.trim())})}
                              className="h-32 resize-none"
                              placeholder="React, Node.js, Product Management, Public Speaking..."
                            />
                            <div className="flex flex-wrap gap-2">
                              {data.skills.map((skill, i) => (
                                <div key={i} className="bg-slate-100 px-3 py-1 rounded-full text-sm text-slate-700 border border-slate-200">
                                  {skill}
                                </div>
                              ))}
                            </div>
                         </div>
                    </TabsContent>

                    <TabsContent value="projects" className="mt-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-medium">Projects</h3>
                        <Button onClick={addProject} size="sm" variant="outline">
                          <Plus className="w-4 h-4 mr-2" /> Add Project
                        </Button>
                      </div>
                      
                      <div className="space-y-4">
                        {data.projects.map((proj) => (
                          <Card key={proj.id} className="relative group">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => removeProject(proj.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <CardContent className="pt-6 space-y-4">
                              <div className="space-y-2">
                                <Label>Project Name</Label>
                                <Input value={proj.name} onChange={(e) => updateProject(proj.id, "name", e.target.value)} />
                              </div>
                              <div className="space-y-2">
                                <Label>Project Link</Label>
                                <Input value={proj.link} onChange={(e) => updateProject(proj.id, "link", e.target.value)} placeholder="github.com/..." />
                              </div>
                              <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea 
                                  value={proj.description} 
                                  onChange={(e) => updateProject(proj.id, "description", e.target.value)} 
                                  className="h-20 resize-none"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Technologies (Comma separated)</Label>
                                <Input 
                                  value={proj.technologies.join(", ")} 
                                  onChange={(e) => updateProject(proj.id, "technologies", e.target.value.split(",").map(s => s.trim()))} 
                                />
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
          <ResizablePanel defaultSize={60} className="bg-slate-100/50">
            <div className="h-full w-full overflow-auto p-10 flex justify-center items-start">
              <CVPreview ref={previewRef} data={data} scale={zoom} template={activeTemplate} color={activeColor} />
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
