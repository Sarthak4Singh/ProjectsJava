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

const ClassicTemplate = ({ data }) => {
  const accent = data?.accent_color || '#3B82F6';
  const info = data?.personal_info || {};
  const experiences = data?.experience || [];
  const projects = data?.project || [];
  const educations = data?.education || [];
  const skills = data?.skills || [];

  return (
    <article className="bg-white text-slate-900 px-10 py-9 min-h-[297mm] font-sans">
      {/* Header */}
      <header
        className="text-center pb-5 border-b-2"
        style={{ borderColor: accent }}
      >
        {info.image && (
          <div className="flex justify-center mb-3">
            <img
              src={info.image}
              alt={info.full_name || 'Candidate portrait'}
              className="w-20 h-20 rounded-full object-cover border-2"
              style={{ borderColor: accent }}
            />
          </div>
        )}
        <h1
          className="text-2xl font-bold tracking-tight font-serif uppercase"
          style={{ color: accent }}
        >
          {info.full_name || 'Your Full Name'}
        </h1>
        {info.profession && (
          <p className="text-sm font-semibold text-slate-700 mt-1 tracking-wide">
            {info.profession}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-3">
          {info.email && (
            <a href={`mailto:${info.email}`} className="inline-flex items-center gap-1 hover:underline">
              <Mail className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{info.email}</span>
            </a>
          )}
          {info.phone && (
            <a href={`tel:${info.phone}`} className="inline-flex items-center gap-1 hover:underline">
              <Phone className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{info.phone}</span>
            </a>
          )}
          {info.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{info.location}</span>
            </span>
          )}
          {info.linkedin && (
            <a
              href={formatLinkHref(info.linkedin)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Linkedin className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{info.linkedin}</span>
            </a>
          )}
          {info.website && (
            <a
              href={formatLinkHref(info.website)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Globe className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>{info.website}</span>
            </a>
          )}
        </div>
      </header>

      {/* Professional Summary */}
      {data?.professional_summary && (
        <section className="mt-5">
          <h2
            className="text-xs font-bold uppercase tracking-widest pb-1 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Professional Summary
          </h2>
          <p className="text-[12.5px] leading-relaxed text-slate-700 mt-2">
            {data.professional_summary}
          </p>
        </section>
      )}

      {/* Experience */}
      {experiences.length > 0 && (
        <section className="mt-5">
          <h2
            className="text-xs font-bold uppercase tracking-widest pb-1 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Professional Experience
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {experiences.map((exp, idx) => (
              <div key={exp._id || idx}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[13.5px] font-bold text-slate-900">
                    {exp.position || 'Role Title'}
                    {exp.company ? (
                      <span className="font-semibold text-slate-600"> — {exp.company}</span>
                    ) : null}
                  </h3>
                  <span className="text-xs font-medium text-slate-500 shrink-0">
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

      {/* Key Projects */}
      {projects.length > 0 && (
        <section className="mt-5">
          <h2
            className="text-xs font-bold uppercase tracking-widest pb-1 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Technical Projects
          </h2>
          <div className="mt-2.5 space-y-3">
            {projects.map((proj, idx) => (
              <div key={proj._id || idx}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[13.5px] font-bold text-slate-900">
                    {proj.name || 'Project Title'}
                    {proj.type && (
                      <span className="text-xs font-medium text-slate-500 ml-2">
                        ({proj.type})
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
        <section className="mt-5">
          <h2
            className="text-xs font-bold uppercase tracking-widest pb-1 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Education
          </h2>
          <div className="mt-2.5 space-y-2.5">
            {educations.map((edu, idx) => (
              <div key={edu._id || idx} className="flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-[13px] font-bold text-slate-900">
                    {edu.degree || 'Degree'}
                    {edu.field ? ` in ${edu.field}` : ''}
                  </h3>
                  <p className="text-xs text-slate-600">{edu.institution}</p>
                </div>
                <div className="text-right text-xs text-slate-600 shrink-0">
                  {edu.graduation_date && <p className="font-medium">{edu.graduation_date}</p>}
                  {edu.gpa && <p className="text-slate-500">GPA/CGPA: {edu.gpa}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mt-5">
          <h2
            className="text-xs font-bold uppercase tracking-widest pb-1 border-b"
            style={{ color: accent, borderColor: `${accent}40` }}
          >
            Technical Skills
          </h2>
          <p className="text-[12.5px] leading-relaxed text-slate-800 mt-2">
            {skills.join('  •  ')}
          </p>
        </section>
      )}
    </article>
  );
};

export default ClassicTemplate;
