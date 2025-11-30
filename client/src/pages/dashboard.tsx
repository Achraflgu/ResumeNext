import DashboardLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, FileText, MoreVertical, Copy, Trash2, PenLine, Eye, Globe, AlertCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface Resume {
  id: number;
  title: string;
  lastEdited: string;
  completion: number;
  isPublic: boolean;
  hasSuggestions: boolean;
}

const INITIAL_RESUMES: Resume[] = [
  { id: 1, title: "Software Engineer CV", lastEdited: "2 days ago", completion: 85, isPublic: true, hasSuggestions: true },
  { id: 2, title: "Product Manager Application", lastEdited: "5 days ago", completion: 100, isPublic: false, hasSuggestions: false },
  { id: 3, title: "Freelance Portfolio", lastEdited: "1 week ago", completion: 40, isPublic: true, hasSuggestions: true },
];

export default function Dashboard() {
  const [resumes, setResumes] = useState<Resume[]>(INITIAL_RESUMES);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleDuplicate = (resume: Resume) => {
    const newResume = {
      ...resume,
      id: Math.random(),
      title: `${resume.title} (Copy)`,
      lastEdited: "Just now",
    };
    setResumes([newResume, ...resumes]);
    toast({
      title: "Resume Duplicated",
      description: "You can now edit the copy with existing data.",
    });
  };

  const handleDelete = (id: number) => {
    setResumes(resumes.filter(r => r.id !== id));
    toast({
      title: "Resume Deleted",
      description: "The resume has been removed from your dashboard.",
      variant: "destructive",
    });
  };

  const toggleVisibility = (id: number) => {
    setResumes(resumes.map(r => 
      r.id === id ? { ...r, isPublic: !r.isPublic } : r
    ));
    toast({
      title: "Visibility Updated",
      description: "Your resume visibility settings have been saved.",
    });
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage your resumes and portfolios</p>
        </div>
        <div className="flex gap-3">
          <Link href="/portfolio">
            <Button variant="outline" className="gap-2">
              <Globe className="w-4 h-4" /> View Portfolio
            </Button>
          </Link>
          <Link href="/builder/new">
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              Create New
            </Button>
          </Link>
        </div>
      </div>

      {/* Completion Warning */}
      {resumes.some(r => r.completion < 100) && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8 flex items-start gap-3 text-amber-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold">Complete your profile</h4>
            <p className="text-sm mt-1 text-amber-700">Some of your resumes have missing fields. Complete them to improve your chances of getting hired.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Create New Card */}
        <Link href="/builder/new">
          <div className="h-full min-h-[280px] border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 text-slate-400 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all cursor-pointer group">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
              <Plus className="w-8 h-8" />
            </div>
            <span className="font-medium">Create New Resume</span>
          </div>
        </Link>

        {/* Existing Resumes */}
        {resumes.map((resume) => (
          <Card key={resume.id} className="group hover:shadow-lg transition-all border-slate-200 flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="p-3 bg-primary/10 text-primary rounded-lg">
                  <FileText className="w-6 h-6" />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="-mr-2">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setLocation(`/builder/${resume.id}`)}>
                      <PenLine className="w-4 h-4 mr-2" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDuplicate(resume)}>
                      <Copy className="w-4 h-4 mr-2" /> Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(resume.id)}>
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <CardTitle className="mt-4 line-clamp-1">{resume.title}</CardTitle>
              <p className="text-sm text-slate-500">Edited {resume.lastEdited}</p>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Completion</span>
                    <span>{resume.completion}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full transition-all" 
                      style={{ width: `${resume.completion}%` }}
                    />
                  </div>
                  {resume.hasSuggestions && (
                    <p className="text-xs text-amber-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Missing summary & skills
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <Switch 
                      id={`public-${resume.id}`} 
                      checked={resume.isPublic}
                      onCheckedChange={() => toggleVisibility(resume.id)}
                    />
                    <Label htmlFor={`public-${resume.id}`} className="text-xs text-slate-500 cursor-pointer">
                      {resume.isPublic ? "Public" : "Private"}
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-0 flex gap-2">
              <Link href={`/builder/${resume.id}`} className="flex-1">
                 <Button variant="outline" className="w-full">Edit</Button>
              </Link>
              <Link href="/portfolio" className="flex-1">
                <Button variant="secondary" className="w-full">
                  <Eye className="w-4 h-4 mr-2" /> Preview
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
