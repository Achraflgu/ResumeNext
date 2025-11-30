import DashboardLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, FileText, MoreVertical, Copy, Trash2, PenLine, Eye } from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const MOCK_RESUMES = [
  { id: 1, title: "Software Engineer CV", lastEdited: "2 days ago", completion: 85 },
  { id: 2, title: "Product Manager Application", lastEdited: "5 days ago", completion: 100 },
  { id: 3, title: "Freelance Portfolio", lastEdited: "1 week ago", completion: 40 },
];

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage your resumes and portfolios</p>
        </div>
        <Link href="/builder/new">
          <Button size="lg" className="shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4 mr-2" />
            Create New
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Create New Card */}
        <Link href="/builder/new">
          <div className="h-full min-h-[250px] border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 text-slate-400 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all cursor-pointer group">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
              <Plus className="w-8 h-8" />
            </div>
            <span className="font-medium">Create New Resume</span>
          </div>
        </Link>

        {/* Existing Resumes */}
        {MOCK_RESUMES.map((resume) => (
          <Card key={resume.id} className="group hover:shadow-lg transition-all border-slate-200">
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
                    <DropdownMenuItem>
                      <PenLine className="w-4 h-4 mr-2" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy className="w-4 h-4 mr-2" /> Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <CardTitle className="mt-4">{resume.title}</CardTitle>
              <p className="text-sm text-slate-500">Edited {resume.lastEdited}</p>
            </CardHeader>
            <CardContent>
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
