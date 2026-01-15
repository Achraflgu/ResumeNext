import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  FileText,
  FileEdit,
  Layout,
  Download,
  ChevronLeft,
  ChevronRight,
  Star,
  Quote,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Mail,
  Briefcase,
  Grid,
} from "lucide-react";
import { Link } from "wouter";
import { AuthDialog } from "@/components/AuthDialog";
import { motion } from "framer-motion";

const toolsData = {
  resume: {
    title: "Resume",
    description:
      "Seamlessly Generate Unlimited New Resumes and Enjoy Effortless Editing Capabilities for Ongoing Customization and Updates",
    details:
      "Our resume builder lets you create professional resumes in minutes. Choose from dozens of templates, customize every section, and export to PDF. Perfect for job seekers at any career level.",
  },
  gallery: {
    title: "Project Gallery",
    description: "Showcase your best work with rich media support",
    details:
      "Upload images, add descriptions, and organize your projects into stunning galleries. Let your work speak for itself with high-fidelity visual presentations.",
  },
  vacancies: {
    title: "Digital Portfolio",
    description: "Turn your CV into a shareable, interactive website",
    details:
      "Instantly generate a public portfolio link. Showcase projects, skills, and experience in a modern web format accessible to recruiters anywhere, on any device.",
  },
  inbox: {
    title: "Contact Inbox",
    description: "Receive messages directly from your portfolio visitors",
    details:
      "Visitors can reach out to you via a built-in contact form on your public portfolio. All inquiries are collected in your personal inbox for easy management.",
  },
};

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Software Engineer, TechCorp",
    text: "The templates are modern and professional. I landed my dream job within weeks of using this resume builder. Highly recommended!",
    avatar: "SJ",
  },
  {
    name: "David Chen",
    role: "Marketing Director, StartupXYZ",
    text: "Outstanding service! The templates helped me structure my achievements perfectly. The export quality is excellent.",
    avatar: "DC",
  },
  {
    name: "Emily Rodriguez",
    role: "UX Designer, Creative Agency",
    text: "Best resume builder I've tried. The customization options are endless and the interface is intuitive. Worth every penny!",
    avatar: "ER",
  },
];

const faqs = [
  {
    id: "item-1",
    question: "What is ResumeNext?",
    answer:
      "ResumeNext is a comprehensive platform that helps you build professional resumes and digital portfolios. Create a personal brand website, manage your CVs, and share your work with a public link.",
  },
  {
    id: "item-2",
    question: "What should be in a resume?",
    answer:
      "Standard sections include Contact Information, Professional Summary, Work Experience, Education, and Skills. Optional sections can include Awards, Certifications, Languages, and Projects.",
  },
  {
    id: "item-3",
    question: "How do you make a good resume?",
    answer:
      "Focus on achievements rather than just duties. Use action verbs, quantify your results with numbers, tailor your resume to the job description, and ensure it is error-free and easy to read.",
  },
  {
    id: "item-4",
    question: "Can I use ResumeNext for free?",
    answer:
      "Yes! You can create and edit your resume for free. All features are available to help you land your dream job.",
  },
  {
    id: "item-5",
    question: "How long should my resume be?",
    answer:
      "For most professionals, a one-page resume is ideal. However, if you have extensive experience (10+ years), a two-page resume is acceptable.",
  },
];

export default function LandingPage() {
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [scrolled, setScrolled] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [showMoreFAQ, setShowMoreFAQ] = useState(false);
  const [selectedTool, setSelectedTool] = useState<"resume" | "gallery" | "vacancies" | "inbox">("resume");

  // Check for login query param to auto-open auth dialog
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("login") === "true") {
      setAuthMode("signin");
      setAuthDialogOpen(true);
      // Clean up URL
      window.history.replaceState({}, "", "/");
    }
  }, []);

  // Track scroll for navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSignIn = () => {
    setAuthMode("signin");
    setAuthDialogOpen(true);
  };

  const handleRegister = () => {
    setAuthMode("signup");
    setAuthDialogOpen(true);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden relative">
      {/* Mesh Gradient Background Elements */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px] animate-pulse" />
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[120px]" />
      </div>

      {/* Navbar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-500 ${scrolled
          ? "glass"
          : "bg-transparent border-transparent"
          }`}
      >
        <div className="container mx-auto flex h-20 items-center justify-between px-6">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
              <FileText className="h-5 w-5" />
            </div>
            <span
              className={`text-2xl font-black tracking-tight transition-colors duration-300 ${scrolled ? "text-slate-900" : "text-white"
                }`}
            >
              Resume<span className="text-indigo-600">Next</span>
            </span>
          </button>

          <div className="hidden md:flex items-center gap-10">
            {["Home", "Explore", "Templates", "Features", "FAQ"].map((item) => (
              <button
                key={item}
                onClick={() => {
                  if (item === "Home") window.scrollTo({ top: 0, behavior: "smooth" });
                  else if (item === "Explore") window.location.href = "/explore";
                  else if (item === "Templates") scrollToSection("templates");
                  else scrollToSection(item.toLowerCase());
                }}
                className={`text-sm font-semibold hover:text-indigo-600 transition-all duration-300 relative group cursor-pointer ${scrolled ? "text-slate-600" : "text-white/90"
                  }`}
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              className={`font-semibold hidden sm:flex transition-all duration-300 ${scrolled
                ? "text-slate-900 hover:bg-slate-100"
                : "text-white hover:bg-white/10"
                }`}
              onClick={handleSignIn}
            >
              Sign in
            </Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2 rounded-xl shadow-xl shadow-indigo-500/25 transition-all duration-300 hover:scale-105 active:scale-95"
              onClick={handleRegister}
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 pt-32 pb-40 text-white min-h-[95vh] flex items-center">
        <div className="absolute top-0 inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
        <div className="absolute -left-20 -top-20 h-[500px] w-[500px] rounded-full bg-purple-600/20 blur-[150px] animate-pulse" />
        <div className="absolute -right-20 top-1/4 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[150px] animate-pulse" style={{ animationDelay: '3s' }} />
        <div className="absolute left-1/2 bottom-0 h-64 w-full -translate-x-1/2 bg-gradient-to-t from-slate-950 to-transparent z-10" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-8 relative z-10"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-sm mb-2 animate-pulse">
                <Sparkles className="w-4 h-4" />
                <span>Professional Portfolio Builder</span>
              </div>
              <h1 className="text-6xl md:text-7xl font-black tracking-tight leading-[1.1] bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-slate-400">
                Build a Portfolio That <br />
                <span className="text-indigo-500">Stands Out.</span>
              </h1>
              <p className="text-xl text-slate-400 leading-relaxed max-w-xl">
                The all-in-one platform to craft professional <strong>PDF Resumes</strong> and shareable <strong>Web Portfolios</strong>.
                Premium templates, public profile links, and built-in contact forms.
              </p>
              <div className="flex flex-col sm:flex-row gap-6">
                <Button
                  size="lg"
                  className="h-16 px-10 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg rounded-2xl shadow-2xl shadow-indigo-500/40 transition-all duration-300 hover:scale-105 active:scale-95 group"
                  onClick={handleRegister}
                >
                  Create Your Free Resume
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
                <Link href="/explore">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-16 px-10 border-2 border-slate-700 text-white font-bold text-lg rounded-2xl hover:bg-slate-800 transition-all duration-300 backdrop-blur-sm"
                  >
                    View Templates
                  </Button>
                </Link>
              </div>

              <div className="mt-12 flex items-center gap-6 pt-8 border-t border-white/5">
                <div className="flex -space-x-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-12 h-12 rounded-full border-2 border-slate-950 bg-slate-900 flex items-center justify-center text-sm font-bold text-slate-500 shadow-xl overflow-hidden">
                      <img
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`}
                        alt="User"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div className="text-sm text-slate-400 flex flex-col">
                  <span className="font-bold text-white text-base">Trusted by experts</span>
                  <span className="opacity-60 text-xs uppercase tracking-widest font-black">Designers, Devs & Managers</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotateY: 20 }}
              whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="absolute -inset-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-[2.5rem] blur-[100px] opacity-20 animate-pulse" />
              <div className="relative glass p-4 rounded-[2.5rem] border-white/10 shadow-3xl overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="p-4 bg-slate-950 rounded-[1.8rem] overflow-hidden shadow-inner border border-white/5">
                  <div className="flex items-center justify-between mb-6 px-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/50" />
                      <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                      <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                    </div>
                    <div className="px-4 py-1.5 bg-slate-900 rounded-lg text-[10px] font-black text-slate-500 uppercase tracking-widest border border-white/5 shadow-sm">
                      Live Preview &bull; Modern
                    </div>
                  </div>

                  {/* Mockup Profile */}
                  <div className="p-6 space-y-6 bg-white rounded-2xl shadow-inner group-hover:scale-[1.02] transition-transform duration-700">
                    <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center text-white text-3xl font-black shadow-xl">
                        JS
                      </div>
                      <div className="space-y-2">
                        <div className="h-6 w-48 bg-slate-900 rounded-lg" />
                        <div className="h-4 w-32 bg-slate-400 rounded-lg opacity-50" />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="h-3 bg-slate-100 rounded-lg w-full" />
                      <div className="h-3 bg-slate-100 rounded-lg w-5/6" />
                      <div className="h-3 bg-slate-100 rounded-lg w-4/6" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-24 bg-slate-50 rounded-2xl border border-slate-100" />
                      <div className="h-24 bg-slate-50 rounded-2xl border border-slate-100" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Badges */}
              <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-12 -right-12 glass px-8 py-5 rounded-3xl border-white/20 shadow-2xl flex items-center gap-4 group cursor-default"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-inner group-hover:scale-110 transition-transform">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-0.5">Templates</div>
                  <div className="text-xl font-black text-white">7+ Designs</div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-12 -left-12 glass px-8 py-5 rounded-3xl border-white/20 shadow-2xl flex items-center gap-4 group cursor-default"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-400 shadow-inner group-hover:scale-110 transition-transform">
                  <Star className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-0.5">High Fidelity</div>
                  <div className="text-xl font-black text-white">Premium UX</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-32 relative overflow-hidden bg-white">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-6 uppercase tracking-widest">
              The Path to <span className="text-indigo-600">Perfect.</span>
            </h2>
            <p className="text-xl text-slate-500 leading-relaxed">
              Crafting a high-fidelity CV is an art. We've simplified the process into three
              sophisticated steps to help you land your next role with confidence.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10 mb-32">
            {[
              {
                icon: FileEdit,
                color: "indigo",
                title: "Build Your Profile",
                description:
                  "Enter your experience, skills, and projects once. Our smart editor structures your data for both resumes and websites.",
              },
              {
                icon: Layout,
                color: "purple",
                title: "Select Your Look",
                description:
                  "Choose from our premium template library. Switch designs instantly to match your personal brand or industry.",
              },
              {
                icon: Download,
                color: "emerald",
                title: "Share & Export",
                description: "Publish your live portfolio link to the world or export a perfectly formatted PDF for traditional applications.",
              },
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.8 }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />
                <div className="relative p-8 rounded-3xl border border-slate-100 hover:border-indigo-100 shadow-sm hover:shadow-xl transition-all duration-500 bg-white">
                  <div className={`w-16 h-16 rounded-2xl bg-slate-50 text-indigo-600 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-inner`}>
                    <step.icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black mb-4 text-slate-900">{step.title}</h3>
                  <p className="text-slate-500 leading-relaxed">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Editor Preview */}
          {/* Editor Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="relative rounded-[2rem] border border-slate-200 bg-slate-900/5 shadow-[0_50px_100px_-20px_rgba(50,50,93,0.15),0_30px_60px_-30px_rgba(0,0,0,0.2)] overflow-hidden max-w-6xl mx-auto group"
          >
            <div className="bg-slate-950 p-5 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex gap-1.5 px-2">
                  {["#FF5F56", "#FFBD2E", "#27C93F"].map((color) => (
                    <div key={color} className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                  ))}
                </div>
              </div>
              <div className="px-6 py-2 bg-slate-900 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest border border-white/5 shadow-inner">
                ResumeBuilder AI &bull; Pro Workspace
              </div>
              <div className="w-20" />
            </div>

            <div className="flex h-[500px] md:h-[700px] bg-slate-50">
              <div className="w-72 border-r bg-white p-8 flex flex-col gap-4 overflow-y-auto hidden md:flex shadow-sm relative z-10">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Configuration</div>
                {[
                  { name: "Personal details", icon: "👤" },
                  { name: "Professional Profile", icon: "📄" },
                  { name: "Employment History", icon: "💼" },
                  { name: "Education & Research", icon: "🎓" },
                  { name: "Skills & Expertise", icon: "✨" },
                  { name: "Additional Links", icon: "🔗" },
                ].map((item, i) => (
                  <div
                    key={item.name}
                    className={`p-4 rounded-xl text-sm font-bold flex items-center gap-4 transition-all duration-300 group/item cursor-pointer ${i === 2
                      ? "bg-indigo-600 text-white shadow-xl shadow-indigo-500/30 -translate-y-0.5"
                      : "hover:bg-slate-50 text-slate-500 hover:text-indigo-600"
                      }`}
                  >
                    <span className="text-xl transition-all">{item.icon}</span>
                    {item.name}
                  </div>
                ))}
              </div>

              <div className="flex-1 bg-slate-100 p-8 md:p-16 overflow-y-auto flex justify-center custom-scrollbar">
                <div className="w-full max-w-[210mm] bg-white shadow-2xl p-12 md:p-20 rounded-sm scale-95 group-hover:scale-100 transition-transform duration-1000 origin-top">
                  <div className="flex flex-col md:flex-row gap-12 md:gap-20">
                    <div className="w-full md:w-1/3">
                      <div className="w-28 h-28 md:w-36 md:h-36 rounded-3xl bg-slate-950 flex items-center justify-center text-white text-5xl font-black mb-10 shadow-3xl">
                        JS
                      </div>
                      <div className="space-y-6">
                        <div className="h-5 w-full bg-slate-900 rounded-lg shadow-sm" />
                        <div className="space-y-3">
                          {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-2.5 w-full bg-slate-100 rounded-full" />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="h-12 md:h-14 w-3/4 bg-indigo-600 mb-6 shadow-md" />
                      <div className="h-5 md:h-6 w-1/2 bg-slate-200 mb-12 md:mb-16 rounded-lg opacity-50" />
                      <div className="space-y-6 md:space-y-8">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <div key={i} className="h-3 md:h-4 w-full bg-slate-100 rounded-full" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Accents */}
            <div className="absolute top-1/2 right-6 -translate-y-1/2 flex flex-col gap-4 hidden lg:flex">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-2 h-2 rounded-full bg-indigo-500/20 shadow-sm" />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Creative Tools Section */}
      <div id="features">
        <section id="templates" className="py-32 relative overflow-hidden bg-slate-50/50">
          <div className="absolute top-0 right-0 w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
          <div className="container mx-auto px-6 relative z-10">
            <div className="grid lg:grid-cols-2 gap-20 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="relative order-2 lg:order-1"
              >
                <div className="bg-slate-950 rounded-[2.5rem] p-3 shadow-3xl max-w-lg mx-auto border border-white/5 relative group">
                  <div className="absolute -inset-4 bg-indigo-500/20 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <div className="bg-white rounded-[1.8rem] overflow-hidden relative">
                    <div className="h-10 bg-slate-50 border-b border-slate-100 flex items-center px-6">
                      <div className="flex gap-1.5 mr-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                      </div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {toolsData[selectedTool].title} Preview &bull; Live
                      </div>
                    </div>
                    <div className="p-10 aspect-[3/4.5] bg-white">
                      <div className="flex gap-6 mb-10">
                        <div className="w-20 h-20 rounded-3xl bg-indigo-600 text-white flex items-center justify-center text-3xl font-black shadow-xl animate-pulse">
                          {toolsData[selectedTool].title.charAt(0)}
                        </div>
                        <div className="flex-1 pt-2">
                          <div className="h-5 w-48 bg-slate-900 rounded-lg mb-3" />
                          <div className="h-3.5 w-32 bg-indigo-500/20 rounded-lg" />
                        </div>
                      </div>
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <div className="h-3 w-full bg-slate-100 rounded-full" />
                          <div className="h-3 w-full bg-slate-100 rounded-full" />
                          <div className="h-3 w-3/4 bg-slate-100 rounded-full" />
                        </div>
                        <div className="pt-6 grid grid-cols-2 gap-4">
                          <div className="h-32 bg-slate-50 rounded-2xl border border-slate-100" />
                          <div className="h-32 bg-slate-50 rounded-2xl border border-slate-100" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="order-1 lg:order-2"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/5 border border-indigo-500/10 text-indigo-600 font-bold text-sm mb-6">
                  <Grid className="w-4 h-4" />
                  <span>Ecosystem Tools</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-6 leading-tight">
                  Everything You Need to <br />
                  <span className="text-indigo-600">Scale Your Career.</span>
                </h2>
                <p className="text-lg text-slate-500 mb-10 leading-relaxed max-w-lg">
                  Our suite of high-fidelity tools is designed to work in harmony,
                  giving you a competitive edge in the modern job market.
                </p>

                <div className="space-y-6">
                  {[
                    { id: "resume", icon: FileText, title: "Pro Resume Builder", short: "Unlimited premium templates" },
                    { id: "gallery", icon: Grid, title: "Project Gallery", short: "Visual case studies" },
                    { id: "vacancies", icon: Layout, title: "Digital Portfolio", short: "Shareable public website" },
                    { id: "inbox", icon: Mail, title: "Contact Inbox", short: "Receive visitor inquiries" }
                  ].map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => setSelectedTool(tool.id as any)}
                      className={`w-full text-left flex gap-6 p-6 rounded-[1.5rem] transition-all duration-500 group relative cursor-pointer ${selectedTool === tool.id
                        ? "bg-white shadow-2xl shadow-indigo-500/10 border-indigo-100"
                        : "hover:bg-white hover:shadow-xl border-transparent"
                        } border`}
                    >
                      <div
                        className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 ${selectedTool === tool.id
                          ? "bg-indigo-600 text-white rotate-3 scale-110 shadow-lg shadow-indigo-500/30"
                          : "bg-slate-100 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600"
                          }`}
                      >
                        <tool.icon className="w-7 h-7" />
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className={`text-lg font-black transition-colors ${selectedTool === tool.id ? "text-slate-900" : "text-slate-600"}`}>
                            {tool.title}
                          </h3>
                          {selectedTool === tool.id && (
                            <motion.div layoutId="active-indicator" className="w-2 h-2 rounded-full bg-indigo-600 shadow-[0_0_10px_rgba(79,70,229,0.5)]" />
                          )}
                        </div>
                        <p className={`text-sm transition-opacity duration-500 ${selectedTool === tool.id ? "text-slate-500" : "text-slate-400 opacity-60"}`}>
                          {tool.short}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </div>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-32 bg-white relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/5 border border-indigo-500/10 text-indigo-600 font-bold text-sm mb-6">
                <Star className="w-4 h-4 fill-indigo-600" />
                <span>Trusted Globally</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-6 leading-tight">
                Stories of <span className="text-indigo-600">Success.</span>
              </h2>
              <p className="text-lg text-slate-500 max-w-md leading-relaxed">
                Join 10,000+ professionals who have transformed their careers using our tools.
              </p>
            </motion.div>
            <div className="flex gap-3">
              <button
                onClick={() => setCurrentTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                className="w-14 h-14 rounded-2xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer group"
              >
                <ChevronLeft className="w-6 h-6 text-slate-400 group-hover:text-slate-900 transition-colors" />
              </button>
              <button
                onClick={() => setCurrentTestimonial((prev) => (prev >= testimonials.length - 1 ? 0 : prev + 1))}
                className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center hover:bg-indigo-700 transition-all cursor-pointer shadow-xl shadow-indigo-600/20 group"
              >
                <ChevronRight className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.8 }}
                className="group"
              >
                <div className="p-8 rounded-[2rem] bg-slate-50 border border-transparent group-hover:bg-white group-hover:border-slate-100 group-hover:shadow-3xl transition-all duration-500 h-full flex flex-col">
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white text-xl font-black shadow-lg">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 text-lg leading-tight">{testimonial.name}</h4>
                        <p className="text-sm text-slate-400 font-medium">{testimonial.role}</p>
                      </div>
                    </div>
                    <Quote className="w-10 h-10 text-indigo-100 opacity-50 transition-opacity group-hover:opacity-100" />
                  </div>
                  <p className="text-slate-600 text-[1.05rem] leading-relaxed mb-8 flex-1 italic group-hover:text-slate-900 transition-colors">
                    "{testimonial.text}"
                  </p>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-32 bg-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-indigo-500/5 blur-[150px] rounded-full -translate-x-1/2" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-20">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-400 font-bold text-sm mb-6">
                <Grid className="w-4 h-4" />
                <span>Need more clarity?</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-6">
                Frequently Asked <span className="text-indigo-400">Questions.</span>
              </h2>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 md:p-12 backdrop-blur-xl">
              <Accordion type="single" collapsible defaultValue="item-1">
                {(showMoreFAQ ? faqs : faqs.slice(0, 4)).map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id} className="border-b border-white/5 last:border-0 mb-2">
                    <AccordionTrigger
                      className="text-left py-6 hover:no-underline font-black text-lg text-white/90 hover:text-indigo-400 transition-all px-4 rounded-2xl data-[state=open]:bg-white/5"
                    >
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="px-8 py-6 text-slate-400 text-[1.05rem] leading-relaxed bg-white/[0.02] rounded-b-2xl">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              <div className="mt-12 text-center">
                <button
                  onClick={() => setShowMoreFAQ(!showMoreFAQ)}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl border border-white/10 text-white font-black hover:bg-white/5 transition-all group cursor-pointer"
                >
                  {showMoreFAQ ? "View Less" : "Explore All FAQs"}
                  <ArrowRight className={`w-5 h-5 transition-transform ${showMoreFAQ ? "-rotate-90" : "group-hover:translate-x-1"}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-white relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="bg-indigo-600 rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden shadow-3xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-400/20 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight">
                Start Building Your <br />
                <span className="opacity-80">Future Today.</span>
              </h2>
              <p className="text-xl text-indigo-100/80 mb-12 font-medium">
                Join 10,000+ professionals who skipped the queue and landed their dream roles.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleRegister}
                  className="px-10 py-5 rounded-2xl bg-white text-indigo-600 font-black text-lg shadow-2xl hover:scale-105 transition-transform cursor-pointer"
                >
                  Create Free Resume
                </button>
                <button className="px-10 py-5 rounded-2xl bg-indigo-700/50 text-white font-black text-lg border border-indigo-400/30 backdrop-blur-md hover:bg-indigo-700/70 transition-all cursor-pointer">
                  View Templates
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-24 border-t border-white/5">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-16 mb-20">
            <div className="lg:col-span-2">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="flex items-center gap-3 mb-8 group cursor-pointer"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 group-hover:scale-110 transition-transform">
                  <FileText className="h-6 w-6" />
                </div>
                <span className="text-2xl font-black tracking-tight text-white font-outfit uppercase">ResumeNextGen</span>
              </button>
              <p className="text-lg leading-relaxed mb-8 max-w-sm font-medium">
                Elevating careers with AI-powered tools and high-fidelity design since 2026.
              </p>
              <div className="flex gap-5">
                {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all hover:scale-110"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-white font-black text-lg mb-8 uppercase tracking-widest text-[11px]">Resources</h3>
              <ul className="space-y-4 font-black uppercase tracking-wider text-[11px]">
                <li><a href="#" className="hover:text-indigo-400 transition-colors">Articles</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition-colors">Resume Examples</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition-colors">Resume Format</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-black text-lg mb-8 uppercase tracking-widest text-[11px]">Product</h3>
              <ul className="space-y-4 font-black uppercase tracking-wider text-[11px]">
                <li><a href="#" className="hover:text-indigo-400 transition-colors">Templates</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition-colors">About Us</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-black text-lg mb-8 uppercase tracking-widest text-[11px]">Support</h3>
              <ul className="space-y-4 font-black uppercase tracking-wider text-[11px]">
                <li><button onClick={() => scrollToSection("faq")} className="hover:text-indigo-400 transition-colors cursor-pointer">FAQ</button></li>
                <li><a href="#" className="hover:text-indigo-400 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-indigo-400 transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      {/* Auth Dialog */}
      < AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} defaultMode={authMode} />
    </div >
  );
}
