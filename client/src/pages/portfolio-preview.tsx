import { useState } from "react";
import { CVData, INITIAL_DATA } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Github, Linkedin, Mail, ExternalLink, Moon, Sun, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function PortfolioPreview() {
  const [data] = useState<CVData>(INITIAL_DATA);
  const [isDark, setIsDark] = useState(false);
  const { toast } = useToast();

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Message Sent",
      description: "Thanks for reaching out! I'll get back to you soon.",
    });
  };

  return (
    <div className={cn("min-h-screen transition-colors duration-300", isDark ? "bg-slate-950 text-slate-100" : "bg-white text-slate-900")}>
      {/* Floating Controls */}
      <div className="fixed top-6 right-6 z-50 flex gap-2">
        <Button 
          variant="outline" 
          size="icon" 
          className="rounded-full bg-background/80 backdrop-blur"
          onClick={() => setIsDark(!isDark)}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </div>

      {/* Hero */}
      <header className="container mx-auto px-6 py-32 max-w-4xl">
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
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
            <Button size="lg" className="rounded-full px-8 shadow-lg shadow-primary/20" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>
              Contact Me
            </Button>
            <Button size="lg" variant="outline" className="rounded-full px-8">Download CV</Button>
          </div>

          <div className="flex gap-6 pt-8">
            {data.personalInfo.linkedin && (
              <a href={`https://${data.personalInfo.linkedin}`} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-primary transition-colors"><Linkedin className="w-6 h-6" /></a>
            )}
            <a href="#" className="text-slate-400 hover:text-primary transition-colors"><Github className="w-6 h-6" /></a>
            <a href={`mailto:${data.personalInfo.email}`} className="text-slate-400 hover:text-primary transition-colors"><Mail className="w-6 h-6" /></a>
          </div>
        </div>
      </header>

      {/* Experience */}
      <section className={cn("py-24", isDark ? "bg-slate-900/50" : "bg-slate-50")}>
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
                  <p className={cn("leading-relaxed whitespace-pre-line", isDark ? "text-slate-400" : "text-slate-600")}>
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
              <div key={project.id} className={cn("p-8 rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-xl group", isDark ? "bg-slate-900 border-slate-800 hover:border-primary/50" : "bg-white border-slate-100 hover:border-primary/50")}>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{project.name}</h3>
                  <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                </div>
                <p className={cn("mb-6 h-20 line-clamp-3", isDark ? "text-slate-400" : "text-slate-600")}>{project.description}</p>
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

      {/* Contact */}
      <section id="contact" className={cn("py-24", isDark ? "bg-slate-900/50" : "bg-slate-50")}>
        <div className="container mx-auto px-6 max-w-xl text-center">
          <h2 className="text-3xl font-bold mb-6">Get In Touch</h2>
          <p className={cn("mb-12", isDark ? "text-slate-400" : "text-slate-600")}>
            Have a project in mind or just want to say hi? Feel free to send me a message.
          </p>

          <form onSubmit={handleContact} className="space-y-4 text-left">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input placeholder="Your name" className={cn(isDark && "bg-slate-900 border-slate-800")} required />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="your@email.com" className={cn(isDark && "bg-slate-900 border-slate-800")} required />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea placeholder="How can I help you?" className={cn("h-32", isDark && "bg-slate-900 border-slate-800")} required />
            </div>
            <Button type="submit" className="w-full gap-2 shadow-lg shadow-primary/20">
              Send Message <Send className="w-4 h-4" />
            </Button>
          </form>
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
