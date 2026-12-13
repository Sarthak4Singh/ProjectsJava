import React from 'react';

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
    return <p className="text-[12.5px] leading-relaxed text-slate-600 mt-1">{lines[0]}</p>;
  }

  return (
    <ul className="mt-1.5 space-y-1 list-disc pl-4 text-[12.5px] leading-relaxed text-slate-600">
      {lines.map((line, i) => (
        <li key={i}>{line.replace(/^[•\-*▪◦]\s*/, '')}</li>
      ))}
    </ul>
  );
};

const MinimalTemplate = ({ data }) => {
  const accent = data?.accent_color || '#3B82F6';
  const info = data?.personal_info || {};
  const experiences = data?.experience || [];
  const projects = data?.project || [];
  const educations = data?.education || [];
  const skills = data?.skills || [];

  const contactItems = [
    info.email && { label: info.email, href: `mailto:${info.email}` },
    info.phone && { label: info.phone, href: `tel:${info.phone}` },
    info.location && { label: info.location },
    info.linkedin && { label: info.linkedin, href: formatLinkHref(info.linkedin) },
    info.website && { label: info.website, href: formatLinkHref(info.website) },
  ].filter(Boolean);

  return (
    <article className="bg-white text-slate-900 px-11 py-10 min-h-[297mm] font-sans">
      {/* Editorial Minimal Header */}
      <header className="flex items-start justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-light tracking-tight text-slate-900">
            {info.full_name || 'Your Full Name'}
          </h1>
          {info.profession && (
            <p className="text-sm font-medium mt-1" style={{ color: accent }}>
              {info.profession}
            </p>
          )}
          {contactItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-3">
              {contactItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="text-slate-300">/</span>}
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className="hover:text-slate-800 hover:underline"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <span>{item.label}</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
        {info.image && (
          <img
            src={info.image}
            alt={info.full_name || 'Portrait'}
            className="w-16 h-16 rounded-full object-cover shrink-0 ring-1 ring-slate-200"
          />
        )}
      </header>

      {/* Summary */}
      {data?.professional_summary && (
        <section className="mt-6">
          <h2
            className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
            style={{ color: accent }}
          >
            Profile
          </h2>
          <p className="text-[12.5px] leading-relaxed text-slate-700">
            {data.professional_summary}
          </p>
        </section>
      )}

      {/* Experience */}
      {experiences.length > 0 && (
        <section className="mt-6">
          <h2
            className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-3"
            style={{ color: accent }}
          >
            Experience
          </h2>
          <div className="space-y-4">
            {experiences.map((exp, idx) => (
              <div key={exp._id || idx}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[13.5px] font-semibold text-slate-900">
                    {exp.position || 'Position'}
                    {exp.company && (
                      <span className="font-normal text-slate-500"> · {exp.company}</span>
                    )}
                  </h3>
                  <span className="text-xs text-slate-400 shrink-0">
                    {exp.start_date}
                    {exp.start_date || exp.end_date || exp.is_current ? ' — ' : ''}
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
        <section className="mt-6">
          <h2
            className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-3"
            style={{ color: accent }}
          >
            Selected Projects
          </h2>
          <div className="space-y-3.5">
            {projects.map((proj, idx) => (
              <div key={proj._id || idx}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[13.5px] font-semibold text-slate-900">
                    {proj.name || 'Project'}
                    {proj.type && (
                      <span className="font-normal text-xs text-slate-400 ml-2">
                        {proj.type}
                      </span>
                    )}
                  </h3>
                  {proj.link && (
                    <a
                      href={formatLinkHref(proj.link)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-500 hover:underline shrink-0"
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
        <section className="mt-6">
          <h2
            className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-2.5"
            style={{ color: accent }}
          >
            Education
          </h2>
          <div className="space-y-2.5">
            {educations.map((edu, idx) => (
              <div key={edu._id || idx} className="flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-[13px] font-medium text-slate-900">
                    {edu.degree || 'Degree'}
                    {edu.field ? `, ${edu.field}` : ''}
                  </h3>
                  <p className="text-xs text-slate-500">{edu.institution}</p>
                </div>
                <div className="text-right text-xs text-slate-400 shrink-0">
                  {edu.graduation_date && <span>{edu.graduation_date}</span>}
                  {edu.gpa && <span className="ml-2">· GPA {edu.gpa}</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mt-6">
          <h2
            className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
            style={{ color: accent }}
          >
            Skills
          </h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-slate-700">
            {skills.map((skill, idx) => (
              <span key={idx} className="border-b border-slate-200 pb-0.5">
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};

export default MinimalTemplate;
