import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe } from 'lucide-react';

const formatLinkHref = (raw = '') => {
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const renderBulletsOrParagraph = (text = '') => {
  const lines = String(text)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;
  const hasExplicitBullets = lines.length > 1 || /^[•\-*▪◦]/.test(lines[0]);

  if (!hasExplicitBullets) {
    return <p className="text-[12.5px] leading-relaxed text-slate-700 mt-1">{lines[0]}</p>;
  }

  return (
    <ul className="mt-1.5 space-y-1 list-disc pl-4 text-[12.5px] leading-relaxed text-slate-700">
      {lines.map((line, i) => (
        <li key={i}>{line.replace(/^[•\-*▪◦]\s*/, '')}</li>
      ))}
    </ul>
  );
};

const ModernTemplate = ({ data }) => {
  const accent = data?.accent_color || '#3B82F6';
  const info = data?.personal_info || {};
  const experiences = data?.experience || [];
  const projects = data?.project || [];
  const educations = data?.education || [];
  const skills = data?.skills || [];

  return (
    <article className="bg-white text-slate-900 min-h-[297mm] font-sans">
      {/* Accent Banner Block */}
      <header
        className="px-10 py-7 text-white"
        style={{ backgroundColor: accent }}
      >
        <div className="flex items-center gap-6">
          {info.image && (
            <div className="w-24 h-24 rounded-full bg-white/95 p-1 shrink-0 shadow-md">
              <img
                src={info.image}
                alt={info.full_name || 'Candidate portrait'}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight">
              {info.full_name || 'Your Full Name'}
            </h1>
            {info.profession && (
              <p className="text-sm font-medium text-white/90 mt-0.5">
                {info.profession}
              </p>
            )}

            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-white/90 mt-3">
              {info.email && (
                <a href={`mailto:${info.email}`} className="inline-flex items-center gap-1.5 truncate hover:underline">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{info.email}</span>
                </a>
              )}
              {info.phone && (
                <a href={`tel:${info.phone}`} className="inline-flex items-center gap-1.5 truncate hover:underline">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{info.phone}</span>
                </a>
              )}
              {info.location && (
                <span className="inline-flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{info.location}</span>
                </span>
              )}
              {info.linkedin && (
                <a
                  href={formatLinkHref(info.linkedin)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 truncate hover:underline"
                >
                  <Linkedin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{info.linkedin}</span>
                </a>
              )}
              {info.website && (
                <a
                  href={formatLinkHref(info.website)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 truncate hover:underline col-span-2"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{info.website}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="px-10 py-7 space-y-5">
        {/* Summary */}
        {data?.professional_summary && (
          <section>
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-2 h-4 rounded-sm"
                style={{ backgroundColor: accent }}
              />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Executive Summary
              </h2>
            </div>
            <p className="text-[12.5px] leading-relaxed text-slate-700">
              {data.professional_summary}
            </p>
          </section>
        )}

        {/* Skills Pills */}
        {skills.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-2 h-4 rounded-sm"
                style={{ backgroundColor: accent }}
              />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Core Technical Stack
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-md text-[11.5px] font-semibold"
                  style={{
                    backgroundColor: `${accent}14`,
                    color: accent,
                    border: `1px solid ${accent}30`,
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {experiences.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-2.5">
              <span
                className="w-2 h-4 rounded-sm"
                style={{ backgroundColor: accent }}
              />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Work Experience
              </h2>
            </div>
            <div className="space-y-3.5">
              {experiences.map((exp, idx) => (
                <div
                  key={exp._id || idx}
                  className="pl-3.5 border-l-2"
                  style={{ borderColor: `${accent}45` }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-slate-900">
                        {exp.position || 'Position'}
                      </h3>
                      {exp.company && (
                        <p className="text-xs font-semibold" style={{ color: accent }}>
                          {exp.company}
                        </p>
                      )}
                    </div>
                    <span className="text-[11.5px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                      {exp.start_date}
                      {exp.start_date || exp.end_date || exp.is_current ? ' – ' : ''}
                      {exp.is_current ? 'Present' : exp.end_date}
                    </span>
                  </div>
                  {renderBulletsOrParagraph(exp.description)}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-2.5">
              <span
                className="w-2 h-4 rounded-sm"
                style={{ backgroundColor: accent }}
              />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Featured Projects
              </h2>
            </div>
            <div className="space-y-3">
              {projects.map((proj, idx) => (
                <div key={proj._id || idx}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[13.5px] font-bold text-slate-900">
                      {proj.name || 'Project'}
                      {proj.type && (
                        <span
                          className="ml-2 text-[11px] font-semibold px-2 py-0.5 rounded"
                          style={{ backgroundColor: `${accent}14`, color: accent }}
                        >
                          {proj.type}
                        </span>
                      )}
                    </h3>
                    {proj.link && (
                      <a
                        href={formatLinkHref(proj.link)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs hover:underline shrink-0"
                        style={{ color: accent }}
                      >
                        {proj.link}
                      </a>
                    )}
                  </div>
                  {renderBulletsOrParagraph(proj.description)}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {educations.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-2 h-4 rounded-sm"
                style={{ backgroundColor: accent }}
              />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Education
              </h2>
            </div>
            <div className="space-y-2.5">
              {educations.map((edu, idx) => (
                <div key={edu._id || idx} className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-[13px] font-bold text-slate-900">
                      {edu.degree || 'Degree'}
                      {edu.field ? ` — ${edu.field}` : ''}
                    </h3>
                    <p className="text-xs text-slate-600">{edu.institution}</p>
                  </div>
                  <div className="text-right text-xs shrink-0">
                    {edu.graduation_date && (
                      <p className="font-semibold text-slate-700">{edu.graduation_date}</p>
                    )}
                    {edu.gpa && (
                      <p className="font-medium" style={{ color: accent }}>
                        GPA: {edu.gpa}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
};

export default ModernTemplate;
