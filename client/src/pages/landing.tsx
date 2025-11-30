import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, FileText, Sparkles, LayoutTemplate } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Navbar */}
      <nav className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">R</div>
            <span className="text-xl font-bold tracking-tight">ResumeNext</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/auth">
              <Button>Get Started <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />
        <div className="absolute top-0 right-0 -z-10 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 -z-10 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl opacity-50" />

        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span>The #1 AI-Powered Resume Builder</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6"
          >
            Build your career story <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">in minutes, not hours.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Create professional, ATS-friendly resumes and portfolios with our intuitive builder. 
            Choose from premium templates designed by HR experts.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/dashboard">
              <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-lg shadow-primary/20">
                Create My Resume
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full bg-white">
              View Templates
            </Button>
          </motion.div>

          {/* Mockup Image */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-20 relative mx-auto max-w-5xl"
          >
            <div className="rounded-xl bg-slate-900/5 p-4 ring-1 ring-inset ring-slate-900/10 lg:rounded-2xl lg:p-4">
              <div className="rounded-md bg-white shadow-2xl ring-1 ring-slate-900/10 overflow-hidden">
                <div className="flex h-11 items-center gap-2 border-b border-slate-200 bg-slate-50 px-4">
                  <div className="h-3 w-3 rounded-full bg-red-400"></div>
                  <div className="h-3 w-3 rounded-full bg-amber-400"></div>
                  <div className="h-3 w-3 rounded-full bg-green-400"></div>
                </div>
                <div className="p-8 grid grid-cols-12 gap-8 bg-slate-50 h-[500px] overflow-hidden">
                   {/* Mock UI */}
                   <div className="col-span-4 space-y-4">
                      <div className="h-8 w-32 bg-slate-200 rounded animate-pulse"></div>
                      <div className="space-y-2">
                        <div className="h-10 w-full bg-white border border-slate-200 rounded"></div>
                        <div className="h-10 w-full bg-white border border-slate-200 rounded"></div>
                        <div className="h-10 w-full bg-white border border-slate-200 rounded"></div>
                      </div>
                   </div>
                   <div className="col-span-8 bg-white shadow-lg rounded-lg p-8 border border-slate-100">
                      <div className="h-16 w-16 bg-slate-100 rounded-full mb-6"></div>
                      <div className="h-8 w-1/2 bg-slate-200 rounded mb-4"></div>
                      <div className="h-4 w-full bg-slate-100 rounded mb-2"></div>
                      <div className="h-4 w-3/4 bg-slate-100 rounded mb-8"></div>
                      <div className="h-40 w-full bg-slate-50 rounded border border-dashed border-slate-200"></div>
                   </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Everything you need to get hired</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Our platform provides all the tools necessary to build a compelling professional profile.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: FileText,
                title: "ATS-Friendly Templates",
                desc: "Designed to pass Applicant Tracking Systems and get your resume in front of humans."
              },
              {
                icon: LayoutTemplate,
                title: "Live Preview",
                desc: "See your changes in real-time as you edit. No more guessing how it will look."
              },
              {
                icon: CheckCircle2,
                title: "Expert Tips",
                desc: "Built-in guidance for every section to help you write impactful content."
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
