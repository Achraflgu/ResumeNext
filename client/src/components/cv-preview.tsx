import React from "react";
import { CVData } from "@/lib/types";
import { Mail, Phone, MapPin, Globe, Linkedin, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface CVPreviewProps {
  data: CVData;
  template?: "modern" | "minimal" | "classic";
  scale?: number;
}

const ModernTemplate = ({ data }: { data: CVData }) => (
  <div className="h-full bg-white p-8 shadow-sm text-slate-800 font-sans relative overflow-hidden">
    {/* Header */}
    <div className="border-b-4 border-primary pb-6 mb-6">
      <h1 className="text-4xl font-bold text-slate-900 uppercase tracking-tight mb-2">{data.personalInfo.fullName}</h1>
      <p className="text-xl text-primary font-medium">{data.personalInfo.role}</p>
      
      <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-600">
        {data.personalInfo.email && (
          <div className="flex items-center gap-1">
            <Mail className="w-3 h-3" /> {data.personalInfo.email}
          </div>
        )}
        {data.personalInfo.phone && (
          <div className="flex items-center gap-1">
            <Phone className="w-3 h-3" /> {data.personalInfo.phone}
          </div>
        )}
        {data.personalInfo.location && (
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" /> {data.personalInfo.location}
          </div>
        )}
        {data.personalInfo.website && (
          <div className="flex items-center gap-1">
            <Globe className="w-3 h-3" /> {data.personalInfo.website}
          </div>
        )}
      </div>
    </div>

    <div className="grid grid-cols-12 gap-8">
      {/* Left Column */}
      <div className="col-span-8 space-y-6">
        {/* Summary */}
        {data.summary && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Profile</h3>
            <p className="text-sm leading-relaxed text-slate-700">{data.summary}</p>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Experience</h3>
            <div className="space-y-5">
              {data.experience.map((exp) => (
                <div key={exp.id} className="relative pl-4 border-l-2 border-slate-100">
                  <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-primary" />
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="font-bold text-slate-900">{exp.role}</h4>
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-primary mb-2">{exp.company}</div>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Projects</h3>
            <div className="grid grid-cols-1 gap-4">
              {data.projects.map((project) => (
                <div key={project.id} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-bold text-slate-900">{project.name}</h4>
                    {project.link && (
                      <a href={`https://${project.link}`} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                        Link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{project.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {project.technologies.map((tech, i) => (
                      <span key={i} className="text-[10px] font-medium text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Right Column */}
      <div className="col-span-4 space-y-8">
        {/* Education */}
        {data.education.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Education</h3>
            <div className="space-y-4">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <h4 className="font-bold text-slate-900">{edu.school}</h4>
                  <div className="text-sm text-primary mb-1">{edu.degree}</div>
                  <div className="text-xs text-slate-500 mb-2">{edu.startDate} - {edu.endDate}</div>
                  <div className="text-sm text-slate-600 italic">{edu.field}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, i) => (
                <span key={i} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-md">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Languages */}
        {data.languages.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Languages</h3>
            <div className="space-y-2">
              {data.languages.map((lang, i) => (
                <div key={i} className="flex justify-between items-center border-b border-slate-100 pb-1">
                  <span className="text-sm font-medium text-slate-800">{lang.language}</span>
                  <span className="text-xs text-slate-500">{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  </div>
);

const CVPreview = React.forwardRef<HTMLDivElement, CVPreviewProps>(
  ({ data, template = "modern", scale = 1 }, ref) => {
    return (
      <div 
        className="w-[210mm] min-h-[297mm] bg-white shadow-2xl mx-auto origin-top transition-transform duration-200 ease-out"
        style={{ transform: `scale(${scale})` }}
        ref={ref}
      >
        <ModernTemplate data={data} />
      </div>
    );
  }
);

CVPreview.displayName = "CVPreview";

export default CVPreview;
