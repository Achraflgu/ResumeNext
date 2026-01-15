import React from "react";
import { CVData } from "@/lib/types";
import JsxParser from 'react-jsx-parser';
import { Mail, Phone, MapPin, Globe, Linkedin, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface CVPreviewProps {
  data: CVData;
  template?: string; // Accept any template name from database
  color?: string;
  scale?: number;
  customCode?: string;
}

const GallerySection = ({ data, color }: { data: CVData; color: string }) => {
  if (!data.gallery || data.gallery.length === 0) return null;

  return (
    <section>
      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Portfolio Gallery</h3>
      <div className="grid grid-cols-3 gap-4">
        {data.gallery.map((item) => (
          <div key={item.id} className="group flex flex-col break-inside-avoid">
            <div className="aspect-video rounded-lg overflow-hidden border border-slate-100 bg-slate-50 relative mb-3">
              <img
                src={item.url}
                alt={item.title || "Gallery image"}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {item.link && (
                <a
                  href={item.link.startsWith('http') ? item.link : `https://${item.link}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-2 right-2 p-2 bg-white/95 backdrop-blur rounded-full text-slate-900 shadow-lg translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all hover:bg-white"
                  title="Open Link"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <div className="flex flex-col flex-grow">
              <h4 className="font-bold text-[13px] text-slate-900 leading-snug line-clamp-1 min-h-[1.2rem] mb-1">
                {item.title || "Untitled Project"}
              </h4>
              <p className="text-slate-500 text-[11px] leading-snug line-clamp-2 min-h-[2.2rem] overflow-hidden">
                {item.description || "No description provided. Add details in the builder to showcase your work."}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const ModernTemplate = ({ data, color = "#2563EB" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white p-8 shadow-sm text-slate-800 font-sans relative overflow-hidden">
    {/* Header */}
    <div className="border-b-4 pb-6 mb-6" style={{ borderColor: color }}>
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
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
        {data.personalInfo.photo && (
          <img
            src={data.personalInfo.photo}
            alt={data.personalInfo.fullName}
            className="w-24 h-24 rounded-full object-cover border-4 border-slate-50 shadow-sm"
          />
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
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">Key Engineering Projects</h3>
            <div className="grid grid-cols-1 gap-8">
              {data.projects.map((project) => (
                <div key={project.id} className="relative pl-4 border-l-2 border-slate-100 group">
                  <div className="absolute -left-[2px] top-0 h-8 w-[2px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: color }} />

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-0.5">Project Name</span>
                      <h4 className="font-bold text-slate-900 text-lg leading-none">{project.name}</h4>
                    </div>

                    {project.link && (
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-0.5">Project Link</span>
                        <a
                          href={project.link.startsWith('http') ? project.link : `https://${project.link}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold flex items-center gap-1 hover:underline"
                          style={{ color: color }}
                        >
                          {project.link.replace(/^https?:\/\//, '')} <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}

                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1.5">Description</span>
                      <p className="text-sm text-slate-600 leading-relaxed">{project.description}</p>
                    </div>

                    {project.technologies.length > 0 && (
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-2">Technologies</span>
                        <div className="flex flex-wrap gap-1.5">
                          {project.technologies.map((tech, i) => (
                            <span key={i} className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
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
                  <span className="text-sm font-medium text-slate-800">{lang.name}</span>
                  <span className="text-xs text-slate-500">{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
    {/* Full Width Gallery */}
    <div className="mt-12 pt-8 border-t border-slate-100">
      <GallerySection data={data} color={color} />
    </div>
  </div>
);

const MinimalTemplate = ({ data, color = "#2563EB" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white p-10 text-slate-900 font-sans">
    <div className="text-center border-b border-slate-200 pb-8 mb-8">
      {data.personalInfo.photo && (
        <img
          src={data.personalInfo.photo}
          alt={data.personalInfo.fullName}
          className="w-28 h-28 rounded-full object-cover mx-auto mb-6 grayscale hover:grayscale-0 transition-all duration-500"
        />
      )}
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

      {/* Projects Section */}
      {data.projects.length > 0 && (
        <div className="col-span-12 mt-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-2 mb-4" style={{ borderColor: color }}>Projects</h3>
          <div className="grid grid-cols-2 gap-6">
            {data.projects.map((project) => (
              <div key={project.id}>
                <h4 className="text-sm font-bold text-slate-900">{project.name}</h4>
                {project.link && (
                  <a
                    href={project.link.startsWith('http') ? project.link : `https://${project.link}`}
                    target="_blank" rel="noreferrer"
                    className="text-[10px] uppercase tracking-wider hover:underline"
                    style={{ color: color }}
                  >
                    {project.link.replace(/^https?:\/\//, '')}
                  </a>
                )}
                <p className="text-xs leading-relaxed text-slate-600 mt-1">{project.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {project.technologies.map((tech, i) => (
                    <span key={i} className="text-[9px] uppercase font-bold text-slate-400">{tech}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gallery Section */}
      <div className="col-span-12 mt-8">
        <GallerySection data={data} color={color} />
      </div>
    </div>
  </div>
);

const ClassicTemplate = ({ data, color = "#2563EB" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white p-12 text-slate-900 font-serif">
    <div className="border-b-2 pb-6 mb-8 flex justify-between items-end" style={{ borderColor: color }}>
      <div className="flex-1">
        <h1 className="text-4xl font-bold mb-2" style={{ color: color }}>{data.personalInfo.fullName}</h1>
        <p className="text-lg italic text-slate-600">{data.personalInfo.role}</p>
      </div>
      <div className="text-right text-sm text-slate-600 font-sans flex flex-col items-end gap-2">
        {data.personalInfo.photo && (
          <img
            src={data.personalInfo.photo}
            alt={data.personalInfo.fullName}
            className="w-20 h-20 object-cover border border-slate-200 p-1 mb-2"
          />
        )}
        <div>
          <div>{data.personalInfo.email}</div>
          <div>{data.personalInfo.phone}</div>
          <div>{data.personalInfo.location}</div>
        </div>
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

      {/* Projects Section */}
      {data.projects.length > 0 && (
        <section>
          <h3 className="text-lg font-bold border-b border-slate-300 pb-1 mb-4 uppercase tracking-wider font-sans text-sm" style={{ borderColor: color }}>Projects</h3>
          <div className="space-y-6">
            {data.projects.map((project) => (
              <div key={project.id}>
                <div className="flex justify-between items-baseline mb-1">
                  <h4 className="font-bold text-md">{project.name}</h4>
                  {project.link && (
                    <a
                      href={project.link.startsWith('http') ? project.link : `https://${project.link}`}
                      target="_blank" rel="noreferrer"
                      className="text-xs italic underline"
                      style={{ color: color }}
                    >
                      {project.link}
                    </a>
                  )}
                </div>
                <p className="text-sm text-slate-700 mb-2">{project.description}</p>
                <div className="text-xs font-sans font-bold text-slate-500 uppercase tracking-widest">
                  Built with: {project.technologies.join(", ")}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery Section */}
      <div className="mt-8 pt-6 border-t border-slate-200">
        <GallerySection data={data} color={color} />
      </div>
    </div>
  </div>
);

const ProfessionalTemplate = ({ data, color = "#1e40af" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white p-8 text-slate-900 font-sans">
    {/* Header with gradient background */}
    <div className="bg-gradient-to-r from-slate-100 to-slate-50 p-6 -m-8 mb-6 border-l-4" style={{ borderColor: color }}>
      <div className="flex items-center gap-6">
        {data.personalInfo.photo && (
          <img
            src={data.personalInfo.photo}
            alt={data.personalInfo.fullName}
            className="w-24 h-24 rounded-lg object-cover shadow-sm bg-white"
          />
        )}
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-1">{data.personalInfo.fullName}</h1>
          <p className="text-lg font-medium" style={{ color: color }}>{data.personalInfo.role}</p>
          <div className="flex gap-4 mt-3 text-sm text-slate-600">
            {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
            {data.personalInfo.phone && <span>• {data.personalInfo.phone}</span>}
            {data.personalInfo.location && <span>• {data.personalInfo.location}</span>}
          </div>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-3 gap-6">
      {/* Main Column */}
      <div className="col-span-2 space-y-5">
        {data.summary && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider pb-2 mb-3 border-b-2" style={{ borderColor: color }}>Executive Summary</h3>
            <p className="text-sm leading-relaxed text-slate-700">{data.summary}</p>
          </section>
        )}

        {data.experience.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider pb-2 mb-3 border-b-2" style={{ borderColor: color }}>Professional Experience</h3>
            <div className="space-y-4">
              {data.experience.map((exp) => (
                <div key={exp.id} className="border-l-2 pl-4" style={{ borderColor: color }}>
                  <div className="flex justify-between items-baseline">
                    <h4 className="font-bold text-slate-900">{exp.role}</h4>
                    <span className="text-xs text-slate-500">{exp.startDate} - {exp.current ? "Present" : exp.endDate}</span>
                  </div>
                  <div className="text-sm font-semibold mb-1" style={{ color: color }}>{exp.company}</div>
                  <p className="text-sm text-slate-600 leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider pb-2 mb-3 border-b-2" style={{ borderColor: color }}>Signature Projects</h3>
            <div className="space-y-6">
              {data.projects.map((p) => (
                <div key={p.id} className="group">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-bold text-slate-900">{p.name}</h4>
                    {p.link && (
                      <a href={p.link.startsWith('http') ? p.link : `https://${p.link}`} target="_blank" rel="noreferrer" className="text-xs font-bold hover:underline" style={{ color: color }}>
                        View Site
                      </a>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{p.description}</p>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Stack: {p.technologies.join(", ")}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>

      {/* Sidebar */}
      <div className="space-y-5">
        {data.education.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider pb-2 mb-3 border-b-2" style={{ borderColor: color }}>Education</h3>
            <div className="space-y-3">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <h4 className="font-bold text-sm text-slate-900">{edu.degree}</h4>
                  <div className="text-xs" style={{ color: color }}>{edu.school}</div>
                  <div className="text-xs text-slate-500">{edu.startDate} - {edu.endDate}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills.length > 0 && (
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider pb-2 mb-3 border-b-2" style={{ borderColor: color }}>Skills</h3>
            <div className="flex flex-wrap gap-1">
              {data.skills.map((skill, i) => (
                <span key={i} className="text-xs px-2 py-1 bg-slate-100 text-slate-700 rounded">{skill}</span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
    {/* Full Width Gallery */}
    <div className="mt-10 pt-6 border-t-2" style={{ borderColor: `${color}40` }}>
      <GallerySection data={data} color={color} />
    </div>
  </div>
);

const CreativeTemplate = ({ data, color = "#8b5cf6" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-gradient-to-br from-slate-50 to-white p-8 text-slate-900 font-sans">
    {/* Creative Header */}
    <div className="relative mb-8 flex items-end justify-between">
      <div className="relative z-10">
        <h1 className="text-4xl font-black tracking-tight mb-2" style={{ color: color }}>{data.personalInfo.fullName}</h1>
        <p className="text-xl font-bold text-slate-700">{data.personalInfo.role}</p>
        <div className="flex gap-3 mt-3 text-sm text-slate-600">
          {data.personalInfo.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{data.personalInfo.phone}</span>}
        </div>
      </div>
      {data.personalInfo.photo && (
        <div className="relative z-10">
          <div className="w-24 h-24 absolute top-2 right-2 rounded-full opacity-20 -z-10" style={{ backgroundColor: color }} />
          <img
            src={data.personalInfo.photo}
            alt={data.personalInfo.fullName}
            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
          />
        </div>
      )}
      <div className="absolute top-0 left-0 w-20 h-20 rounded-full opacity-20 -z-10" style={{ backgroundColor: color }} />
    </div>

    {data.summary && (
      <div className="mb-6 p-4 rounded-lg border-l-4" style={{ backgroundColor: `${color}10`, borderColor: color }}>
        <p className="text-sm leading-relaxed text-slate-700 italic">{data.summary}</p>
      </div>
    )}

    {data.experience.length > 0 && (
      <section className="mb-6">
        <h3 className="text-lg font-black uppercase mb-4" style={{ color: color }}>Experience</h3>
        <div className="space-y-4">
          {data.experience.map((exp) => (
            <div key={exp.id} className="p-4 rounded-lg border border-slate-200 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-bold text-slate-900">{exp.role}</h4>
                  <div className="text-sm font-semibold" style={{ color: color }}>{exp.company}</div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: `${color}20`, color: color }}>
                  {exp.startDate} - {exp.current ? "Now" : exp.endDate}
                </span>
              </div>
              <p className="text-sm text-slate-600">{exp.description}</p>
            </div>
          ))}
        </div>
      </section>
    )}
    {/* Projects */}
    {data.projects.length > 0 && (
      <section className="mb-8">
        <h3 className="text-lg font-black uppercase mb-4" style={{ color: color }}>Projects</h3>
        <div className="grid grid-cols-1 gap-4">
          {data.projects.map((project) => (
            <div key={project.id} className="p-4 rounded-xl border-2 border-slate-100 bg-white shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-black text-slate-900">{project.name}</h4>
                {project.link && (
                  <a href={project.link.startsWith('http') ? project.link : `https://${project.link}`} target="_blank" rel="noreferrer" className="text-xs font-bold hover:underline" style={{ color: color }}>
                    VISIT PROJECT <ExternalLink className="w-3 h-3 inline ml-1" />
                  </a>
                )}
              </div>
              <p className="text-sm text-slate-600 mb-3">{project.description}</p>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, i) => (
                  <span key={i} className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${color}15`, color: color }}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Gallery */}
    <div className="mb-8">
      <GallerySection data={data} color={color} />
    </div>

    <div className="grid grid-cols-2 gap-6">
      {data.education.length > 0 && (
        <section>
          <h3 className="text-lg font-black uppercase mb-3" style={{ color: color }}>Education</h3>
          <div className="space-y-3">
            {data.education.map((edu) => (
              <div key={edu.id} className="p-3 rounded-lg" style={{ backgroundColor: `${color}10` }}>
                <h4 className="font-bold text-sm">{edu.school}</h4>
                <div className="text-xs text-slate-600">{edu.degree}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.skills.length > 0 && (
        <section>
          <h3 className="text-lg font-black uppercase mb-3" style={{ color: color }}>Skills</h3>
          <div className="flex flex-wrap gap-2">
            {data.skills.map((skill, i) => (
              <span key={i} className="text-xs px-3 py-1.5 rounded-full font-semibold" style={{ backgroundColor: color, color: 'white' }}>
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  </div>
);

const ExecutiveTemplate = ({ data, color = "#1e3a8a" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white p-10 text-slate-900 font-serif">
    {/* Executive Header */}
    <div className="text-center border-b-4 pb-6 mb-8" style={{ borderColor: color }}>
      {data.personalInfo.photo && (
        <div className="w-full flex justify-center mb-6">
          <img
            src={data.personalInfo.photo}
            alt={data.personalInfo.fullName}
            className="w-32 h-32 rounded-lg object-cover shadow-xl border-4 border-slate-50"
          />
        </div>
      )}
      <h1 className="text-5xl font-bold mb-2" style={{ color: color }}>{data.personalInfo.fullName}</h1>
      <p className="text-xl text-slate-600 italic mb-4">{data.personalInfo.role}</p>
      <div className="flex justify-center gap-4 text-sm text-slate-600 font-sans">
        {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
        {data.personalInfo.phone && <span>|</span>}
        {data.personalInfo.phone && <span>{data.personalInfo.phone}</span>}
        {data.personalInfo.location && <span>|</span>}
        {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
      </div>
    </div>

    {data.summary && (
      <section className="mb-8">
        <h3 className="text-lg font-bold mb-3 uppercase font-sans" style={{ color: color }}>Executive Profile</h3>
        <p className="text-sm leading-relaxed text-slate-700 text-justify italic">{data.summary}</p>
      </section>
    )}

    {data.experience.length > 0 && (
      <section className="mb-8">
        <h3 className="text-lg font-bold mb-4 uppercase font-sans" style={{ color: color }}>Professional Experience</h3>
        <div className="space-y-6">
          {data.experience.map((exp) => (
            <div key={exp.id}>
              <div className="flex justify-between items-baseline mb-1">
                <h4 className="text-lg font-bold">{exp.company}</h4>
                <span className="text-sm text-slate-600 font-sans">{exp.startDate} — {exp.current ? "Present" : exp.endDate}</span>
              </div>
              <div className="text-base italic mb-2" style={{ color: color }}>{exp.role}</div>
              <p className="text-sm text-slate-700 leading-relaxed">{exp.description}</p>
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Projects */}
    {data.projects.length > 0 && (
      <section className="mb-8 p-6 bg-slate-50 rounded-lg">
        <h3 className="text-lg font-bold mb-4 uppercase font-sans border-b-2 pb-2" style={{ color: color, borderColor: color }}>Signature Projects</h3>
        <div className="space-y-6">
          {data.projects.map((p) => (
            <div key={p.id}>
              <div className="flex justify-between items-baseline mb-1">
                <h4 className="text-md font-bold text-slate-900">{p.name}</h4>
                {p.link && (
                  <a href={p.link.startsWith('http') ? p.link : `https://${p.link}`} target="_blank" rel="noreferrer" className="text-xs font-sans font-bold" style={{ color: color }}>
                    {p.link}
                  </a>
                )}
              </div>
              <p className="text-sm text-slate-700 italic mb-2">{p.description}</p>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Core Stack: {p.technologies.join(" • ")}
              </div>
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Gallery */}
    <div className="mb-8 border-t-2 pt-6" style={{ borderColor: `${color}20` }}>
      <GallerySection data={data} color={color} />
    </div>

    <div className="grid grid-cols-2 gap-8">
      {data.education.length > 0 && (
        <section>
          <h3 className="text-lg font-bold mb-4 uppercase font-sans" style={{ color: color }}>Education</h3>
          <div className="space-y-3">
            {data.education.map((edu) => (
              <div key={edu.id}>
                <h4 className="font-bold">{edu.school}</h4>
                <div className="text-sm italic">{edu.degree}, {edu.field}</div>
                <div className="text-xs text-slate-500 font-sans">{edu.startDate} - {edu.endDate}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.skills.length > 0 && (
        <section>
          <h3 className="text-lg font-bold mb-4 uppercase font-sans" style={{ color: color }}>Core Competencies</h3>
          <p className="text-sm leading-relaxed text-slate-700">{data.skills.join(" • ")}</p>
        </section>
      )}
    </div>
  </div>
);

const ElegantTemplate = ({ data, color = "#000000" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-[#fdfbf7] p-12 text-slate-900 font-serif">
    {/* Centered Header */}
    {/* Centered Header */}
    <div className="text-center border-b-2 border-slate-900 pb-8 mb-8">
      {data.personalInfo.photo && (
        <img
          src={data.personalInfo.photo}
          alt={data.personalInfo.fullName}
          className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border border-slate-200 p-1"
        />
      )}
      <h1 className="text-5xl font-normal tracking-tight mb-3 uppercase">{data.personalInfo.fullName}</h1>
      <p className="text-xl italic text-slate-600 mb-4">{data.personalInfo.role}</p>
      <div className="flex justify-center gap-6 text-sm font-sans text-slate-500 uppercase tracking-widest">
        {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
        {data.personalInfo.phone && <span>{data.personalInfo.phone}</span>}
        {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
      </div>
    </div>

    <div className="grid grid-cols-1 gap-10 max-w-3xl mx-auto">
      {data.summary && (
        <section className="text-center">
          <p className="text-lg leading-relaxed text-slate-700 italic">{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section>
          <h3 className="text-center text-sm font-bold uppercase tracking-widest border-b border-slate-200 pb-2 mb-6">Experience</h3>
          <div className="space-y-8">
            {data.experience.map((exp) => (
              <div key={exp.id} className="grid grid-cols-4 gap-4">
                <div className="col-span-1 text-right text-sm text-slate-500 font-sans pt-1">
                  {exp.startDate} — {exp.current ? "Present" : exp.endDate}
                </div>
                <div className="col-span-3 border-l border-slate-200 pl-6">
                  <h4 className="text-xl font-medium mb-1">{exp.role}</h4>
                  <div className="text-md text-slate-600 italic mb-2">{exp.company}</div>
                  <p className="text-sm text-slate-700 leading-relaxed font-sans">{exp.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {data.projects.length > 0 && (
        <section className="mb-10">
          <h3 className="text-center text-sm font-bold uppercase tracking-widest border-b border-slate-200 pb-2 mb-6">Selected Projects</h3>
          <div className="space-y-8">
            {data.projects.map((p) => (
              <div key={p.id} className="text-center max-w-xl mx-auto">
                <h4 className="text-xl font-medium mb-1">{p.name}</h4>
                {p.link && (
                  <a href={p.link.startsWith('http') ? p.link : `https://${p.link}`} target="_blank" rel="noreferrer" className="text-xs tracking-widest uppercase text-slate-400 hover:text-slate-900 transition-colors">
                    {p.link.replace(/^https?:\/\//, '')}
                  </a>
                )}
                <p className="text-md text-slate-700 leading-relaxed font-sans mt-3 italic">{p.description}</p>
                <div className="text-[10px] uppercase tracking-widest text-slate-400 mt-2">
                  {p.technologies.join(" / ")}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery Section */}
      <div className="mt-6 border-t border-slate-200 pt-8">
        <GallerySection data={data} color={color} />
      </div>

      {data.education.length > 0 && (
        <section>
          <h3 className="text-center text-sm font-bold uppercase tracking-widest border-b border-slate-200 pb-2 mb-6">Education</h3>
          <div className="grid grid-cols-2 gap-8">
            {data.education.map((edu) => (
              <div key={edu.id} className="text-center">
                <h4 className="font-bold text-lg">{edu.school}</h4>
                <div className="text-md italic text-slate-600">{edu.degree}</div>
                <div className="text-sm text-slate-400 font-sans mt-1">{edu.startDate} - {edu.endDate}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  </div>
);

const BoldTemplate = ({ data, color = "#000000" }: { data: CVData; color?: string }) => (
  <div className="h-full bg-white text-slate-900 font-sans flex text-[12pt] leading-tight antialiased">
    {/* Left Dark Column - Sidebar */}
    <div className="w-[30%] bg-slate-900 text-white p-6 min-h-full flex flex-col box-border">
      <div className="mb-8 flex flex-col items-center text-center">
        {data.personalInfo.photo && (
          <img
            src={data.personalInfo.photo}
            alt={data.personalInfo.fullName}
            className="w-24 h-24 rounded-none object-cover mb-4 border-2 border-slate-700"
          />
        )}
        <h1 className="text-3xl font-black leading-none mb-2 tracking-tighter text-white uppercase">{data.personalInfo.fullName}</h1>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none">{data.personalInfo.role}</p>
      </div>

      <div className="space-y-8 flex-1">
        <section>
          <h3 className="text-[10pt] font-bold uppercase tracking-widest text-slate-500 mb-4 border-b border-slate-800 pb-1">Contact</h3>
          <div className="space-y-3 text-[9pt] text-slate-300">
            {data.personalInfo.email && <div className="flex items-center gap-2 break-all"><Mail className="w-3 h-3 flex-shrink-0" /> {data.personalInfo.email}</div>}
            {data.personalInfo.phone && <div className="flex items-center gap-2"><Phone className="w-3 h-3 flex-shrink-0" /> {data.personalInfo.phone}</div>}
            {data.personalInfo.location && <div className="flex items-center gap-2"><MapPin className="w-3 h-3 flex-shrink-0" /> {data.personalInfo.location}</div>}
            {data.personalInfo.website && <div className="flex items-center gap-2 break-all"><Globe className="w-3 h-3 flex-shrink-0" /> {data.personalInfo.website}</div>}
          </div>
        </section>

        {data.skills.length > 0 && (
          <section>
            <h3 className="text-[10pt] font-bold uppercase tracking-widest text-slate-500 mb-4 border-b border-slate-800 pb-1">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, i) => (
                <span key={i} className="bg-slate-800 text-slate-200 text-[8pt] px-2 py-1 rounded">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {data.languages.length > 0 && (
          <section>
            <h3 className="text-[10pt] font-bold uppercase tracking-widest text-slate-500 mb-4 border-b border-slate-800 pb-1">Languages</h3>
            <div className="space-y-2">
              {data.languages.map((lang, i) => (
                <div key={i} className="flex justify-between text-[9pt]">
                  <span className="text-slate-300 font-medium">{lang.name}</span>
                  <span className="text-slate-500 text-[8pt] italic text-right pl-2 leading-none whitespace-nowrap">{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>

    {/* Right Light Column - Main Content */}
    <div className="w-[70%] p-10 flex flex-col box-border min-h-full">
      {data.summary && (
        <section className="mb-10">
          <h3 className="text-[14pt] font-black uppercase mb-4 tracking-tight border-b-2 pb-1" style={{ color: color, borderColor: `${color}20` }}>Profile</h3>
          <p className="text-[10.5pt] leading-[1.4] text-slate-700">{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section className="mb-10">
          <h3 className="text-[14pt] font-black uppercase mb-6 tracking-tight border-b-2 pb-1" style={{ color: color, borderColor: `${color}20` }}>Experience</h3>
          <div className="space-y-8">
            {data.experience.map((exp) => (
              <div key={exp.id} className="relative pl-6 border-l-4 border-slate-100">
                <div className="flex justify-between items-start mb-2 gap-4">
                  <h4 className="text-[12pt] font-black text-slate-900 leading-[1.2] flex-grow">{exp.role}</h4>
                  <span className="text-[9pt] font-black text-slate-400 whitespace-nowrap pt-1 uppercase tracking-wider">{exp.startDate} — {exp.current ? "Present" : exp.endDate}</span>
                </div>
                <div className="text-[11pt] font-bold mb-3 leading-none italic" style={{ color: color }}>{exp.company}</div>
                <p className="text-[10pt] text-slate-600 leading-[1.5]">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section className="mb-10">
          <h3 className="text-[14pt] font-black uppercase mb-6 tracking-tight border-b-2 pb-1" style={{ color: color, borderColor: `${color}20` }}>Education</h3>
          <div className="space-y-6">
            {data.education.map((edu) => (
              <div key={edu.id} className="relative pl-6 border-l-4 border-transparent">
                <div className="flex justify-between items-start mb-1 gap-4">
                  <h4 className="text-[12pt] font-black text-slate-900 leading-[1.2]">{edu.school}</h4>
                  <span className="text-[9pt] font-black text-slate-400 whitespace-nowrap pt-1 uppercase tracking-wider">{edu.startDate} — {edu.endDate}</span>
                </div>
                <div className="text-[11pt] text-slate-600 font-medium">{edu.degree} in {edu.field}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects Section */}
      {data.projects.length > 0 && (
        <section className="mb-10">
          <h3 className="text-[14pt] font-black uppercase mb-6 tracking-tight border-b-2 pb-1" style={{ color: color, borderColor: `${color}20` }}>Projects</h3>
          <div className="grid grid-cols-1 gap-6">
            {data.projects.map((p) => (
              <div key={p.id} className="relative pl-6 border-l-4" style={{ borderColor: `${color}40` }}>
                <div className="flex justify-between items-center mb-1">
                  <h4 className="text-[12pt] font-black text-slate-900 leading-none">{p.name}</h4>
                  {p.link && (
                    <a href={p.link.startsWith('http') ? p.link : `https://${p.link}`} target="_blank" rel="noreferrer" className="text-[9pt] font-black uppercase tracking-wider" style={{ color: color }}>
                      VISIT LINK <ExternalLink className="w-3 h-3 inline ml-1" />
                    </a>
                  )}
                </div>
                <p className="text-[10pt] text-slate-600 leading-[1.4] mb-3">{p.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.technologies.map((t, i) => (
                    <span key={i} className="text-[8pt] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery Section */}
      <div className="mt-4">
        <GallerySection data={data} color={color} />
      </div>
    </div>
  </div>
);

// Template registry - maps template names to components
const templateRegistry: Record<string, React.ComponentType<{ data: CVData; color?: string }>> = {
  modern: ModernTemplate,
  minimal: MinimalTemplate,
  classic: ClassicTemplate,
  professional: ProfessionalTemplate,
  creative: CreativeTemplate,
  executive: ExecutiveTemplate,
  elegant: ElegantTemplate,
  bold: BoldTemplate,
};

const CVPreview = React.forwardRef<HTMLDivElement, CVPreviewProps>(
  ({ data, template = "modern", color = "#2563EB", scale = 1, customCode }, ref) => {
    // Get template component from registry, fallback to modern if not found
    const TemplateComponent = templateRegistry[template] || ModernTemplate;

    return (
      <div
        className="cv-preview-document w-[210mm] min-h-[297mm] bg-white shadow-2xl mx-auto origin-top transition-transform duration-200 ease-out"
        style={{ transform: `scale(${scale})` }}
        ref={ref}
      >
        {customCode ? (
          <JsxParser
            bindings={{ data, color }}
            components={{}}
            jsx={customCode}
            blacklistedTags={['script', 'iframe', 'object', 'embed']}
            className="h-full"
            renderInWrapper={true}
          />
        ) : (
          <TemplateComponent data={data} color={color} />
        )}
      </div>
    );
  }
);

CVPreview.displayName = "CVPreview";

export default CVPreview;
