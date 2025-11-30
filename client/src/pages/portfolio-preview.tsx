import { useState } from "react";
import { CVData, INITIAL_DATA } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Github, Linkedin, Mail, ExternalLink, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PortfolioPreview() {
  const [data] = useState<CVData>(INITIAL_DATA);
  const [isDark, setIsDark] = useState(false);

  return (
    <div className={cn("min-h-screen transition-colors duration-300", isDark ? "bg-slate-950 text-slate-100" : "bg-white text-slate-900")}>
      {/* Floating Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <Button 
          variant="outline" 
          size="icon" 
          className="rounded-full"
          onClick={() => setIsDark(!isDark)}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </div>

      {/* Hero */}
      <header className="container mx-auto px-6 py-32 max-w-4xl">
        <div className="space-y-6">
          <div className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary mb-4">
            {data.personalInfo.role}
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
            Hi, I'm <span className="text-primary">{data.personalInfo.fullName}</span>.
          </h1>
          <p className={cn("text-xl md:text-2xl leading-relaxed max-w-2xl", isDark ? "text-slate-400" : "text-slate-600")}>
            {data.summary}
          </p>
          
          <div className="flex gap-4 pt-4">
            <Button size="lg" className="rounded-full px-8">Contact Me</Button>
            <Button size="lg" variant="outline" className="rounded-full px-8">Download CV</Button>
          </div>

          <div className="flex gap-6 pt-8">
            {data.personalInfo.linkedin && (
              <a href="#" className="text-slate-400 hover:text-primary transition-colors"><Linkedin className="w-6 h-6" /></a>
            )}
            <a href="#" className="text-slate-400 hover:text-primary transition-colors"><Github className="w-6 h-6" /></a>
            <a href="#" className="text-slate-400 hover:text-primary transition-colors"><Mail className="w-6 h-6" /></a>
          </div>
        </div>
      </header>

      {/* Experience */}
      <section className={cn("py-24", isDark ? "bg-slate-900" : "bg-slate-50")}>
        <div className="container mx-auto px-6 max-w-4xl">
          <h2 className="text-3xl font-bold mb-12 flex items-center gap-3">
            <span className="w-8 h-1 bg-primary rounded-full"></span>
            Work Experience
          </h2>
          
          <div className="space-y-12">
            {data.experience.map((exp) => (
              <div key={exp.id} className="grid md:grid-cols-12 gap-8 group">
                <div className="md:col-span-3 text-sm font-mono text-slate-500 pt-1">
                  {exp.startDate} — {exp.current ? "Present" : exp.endDate}
                </div>
                <div className="md:col-span-9 space-y-4">
                  <div>
                    <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{exp.role}</h3>
                    <div className="text-lg text-slate-500">{exp.company}</div>
                  </div>
                  <p className={cn("leading-relaxed", isDark ? "text-slate-400" : "text-slate-600")}>
                    {exp.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section className="py-24">
        <div className="container mx-auto px-6 max-w-4xl">
          <h2 className="text-3xl font-bold mb-12 flex items-center gap-3">
            <span className="w-8 h-1 bg-primary rounded-full"></span>
            Selected Projects
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {data.projects.map((project) => (
              <div key={project.id} className={cn("p-8 rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-xl", isDark ? "bg-slate-900 border-slate-800 hover:border-primary/50" : "bg-white border-slate-100 hover:border-primary/50")}>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold">{project.name}</h3>
                  <ExternalLink className="w-5 h-5 text-slate-400" />
                </div>
                <p className={cn("mb-6 h-20", isDark ? "text-slate-400" : "text-slate-600")}>{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span key={tech} className={cn("px-3 py-1 rounded-full text-xs font-medium", isDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600")}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={cn("py-12 border-t", isDark ? "bg-slate-950 border-slate-900" : "bg-white border-slate-100")}>
         <div className="container mx-auto px-6 text-center text-slate-500">
            <p>© 2025 {data.personalInfo.fullName}. Generated by ResumeNext.</p>
         </div>
      </footer>
    </div>
  );
}
