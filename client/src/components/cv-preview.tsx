import React from "react";
import { CVData } from "@/lib/types";
import { Mail, Phone, MapPin, Globe, Linkedin, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface CVPreviewProps {
  data: CVData;
  template?: "modern" | "minimal" | "classic";
  color?: string;
  scale?: number;
}

const ModernTemplate = ({ data, color = "#2563EB" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white p-8 shadow-sm text-slate-800 font-sans relative overflow-hidden">
    {/* Header */}
    <div className="border-b-4 pb-6 mb-6" style={{ borderColor: color }}>
      <h1 className="text-4xl font-bold text-slate-900 uppercase tracking-tight mb-2">{data.personalInfo.fullName}</h1>
      <p className="text-xl font-medium" style={{ color: color }}>{data.personalInfo.role}</p>
      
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
                  <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="font-bold text-slate-900">{exp.role}</h4>
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                    </span>
                  </div>
                  <div className="text-sm font-semibold mb-2" style={{ color: color }}>{exp.company}</div>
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
                      <a href={`https://${project.link}`} target="_blank" rel="noreferrer" className="text-xs hover:underline flex items-center gap-1" style={{ color: color }}>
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
                  <div className="text-sm mb-1" style={{ color: color }}>{edu.degree}</div>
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

const MinimalTemplate = ({ data, color = "#2563EB" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white p-10 text-slate-900 font-sans">
    <div className="text-center border-b border-slate-200 pb-8 mb-8">
      <h1 className="text-3xl font-light tracking-wide uppercase mb-2" style={{ color: color }}>{data.personalInfo.fullName}</h1>
      <p className="text-sm font-medium text-slate-500 tracking-widest uppercase mb-4">{data.personalInfo.role}</p>
      <div className="flex justify-center gap-4 text-xs text-slate-500">
        {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
        {data.personalInfo.phone && <span>• {data.personalInfo.phone}</span>}
        {data.personalInfo.location && <span>• {data.personalInfo.location}</span>}
      </div>
    </div>

    <div className="space-y-8">
      {data.summary && (
        <section>
          <p className="text-sm leading-relaxed text-slate-600 text-justify">{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-2 mb-4" style={{ borderColor: color }}>Experience</h3>
          <div className="space-y-6">
            {data.experience.map((exp) => (
              <div key={exp.id} className="grid grid-cols-12 gap-4">
                <div className="col-span-3 text-xs text-slate-500 font-medium pt-1">
                  {exp.startDate} — {exp.current ? "Present" : exp.endDate}
                </div>
                <div className="col-span-9">
                  <h4 className="text-sm font-bold text-slate-900">{exp.role}</h4>
                  <div className="text-xs text-slate-500 mb-2">{exp.company}</div>
                  <p className="text-xs leading-relaxed text-slate-600">{exp.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-8">
        {data.education.length > 0 && (
          <section>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-2 mb-4" style={{ borderColor: color }}>Education</h3>
            <div className="space-y-4">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <h4 className="text-sm font-bold text-slate-900">{edu.school}</h4>
                  <div className="text-xs text-slate-500">{edu.degree} in {edu.field}</div>
                  <div className="text-xs text-slate-400">{edu.startDate} - {edu.endDate}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills.length > 0 && (
          <section>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-2 mb-4" style={{ borderColor: color }}>Skills</h3>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {data.skills.map((skill, i) => (
                <span key={i} className="text-xs text-slate-600">{skill}</span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  </div>
);

const ClassicTemplate = ({ data, color = "#2563EB" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white p-12 text-slate-900 font-serif">
    <div className="border-b-2 pb-6 mb-8 flex justify-between items-end" style={{ borderColor: color }}>
      <div>
        <h1 className="text-4xl font-bold mb-2" style={{ color: color }}>{data.personalInfo.fullName}</h1>
        <p className="text-lg italic text-slate-600">{data.personalInfo.role}</p>
      </div>
      <div className="text-right text-sm text-slate-600 font-sans">
        <div>{data.personalInfo.email}</div>
        <div>{data.personalInfo.phone}</div>
        <div>{data.personalInfo.location}</div>
      </div>
    </div>

    <div className="space-y-8">
      {data.summary && (
        <section>
          <h3 className="text-lg font-bold border-b border-slate-300 pb-1 mb-3 uppercase tracking-wider font-sans text-sm" style={{ borderColor: color }}>Professional Profile</h3>
          <p className="text-sm leading-relaxed text-slate-700">{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section>
          <h3 className="text-lg font-bold border-b border-slate-300 pb-1 mb-4 uppercase tracking-wider font-sans text-sm" style={{ borderColor: color }}>Experience</h3>
          <div className="space-y-6">
            {data.experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline mb-1">
                  <h4 className="font-bold text-lg">{exp.company}</h4>
                  <span className="text-sm text-slate-600 font-sans">{exp.startDate} - {exp.current ? "Present" : exp.endDate}</span>
                </div>
                <div className="text-md italic mb-2">{exp.role}</div>
                <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                  {exp.description.split('.').filter(Boolean).map((sentence, i) => (
                     <li key={i}>{sentence.trim()}.</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section>
          <h3 className="text-lg font-bold border-b border-slate-300 pb-1 mb-4 uppercase tracking-wider font-sans text-sm" style={{ borderColor: color }}>Education</h3>
          <div className="space-y-4">
            {data.education.map((edu) => (
              <div key={edu.id} className="flex justify-between">
                <div>
                  <h4 className="font-bold">{edu.school}</h4>
                  <div className="text-sm italic">{edu.degree}, {edu.field}</div>
                </div>
                <div className="text-sm text-slate-600 font-sans">{edu.startDate} - {edu.endDate}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.skills.length > 0 && (
        <section>
          <h3 className="text-lg font-bold border-b border-slate-300 pb-1 mb-4 uppercase tracking-wider font-sans text-sm" style={{ borderColor: color }}>Skills</h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            {data.skills.join(" • ")}
          </p>
        </section>
      )}
    </div>
  </div>
);

const CVPreview = React.forwardRef<HTMLDivElement, CVPreviewProps>(
  ({ data, template = "modern", color = "#2563EB", scale = 1 }, ref) => {
    return (
      <div 
        className="w-[210mm] min-h-[297mm] bg-white shadow-2xl mx-auto origin-top transition-transform duration-200 ease-out"
        style={{ transform: `scale(${scale})` }}
        ref={ref}
      >
        {template === "modern" && <ModernTemplate data={data} color={color} />}
        {template === "minimal" && <MinimalTemplate data={data} color={color} />}
        {template === "classic" && <ClassicTemplate data={data} color={color} />}
      </div>
    );
  }
);

CVPreview.displayName = "CVPreview";

export default CVPreview;
