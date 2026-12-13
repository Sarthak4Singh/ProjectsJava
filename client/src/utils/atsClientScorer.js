const STRONG_VERBS = new Set([
  'architected', 'engineered', 'spearheaded', 'orchestrated', 'optimized',
  'automated', 'accelerated', 'streamlined', 'implemented', 'developed',
  'designed', 'deployed', 'integrated', 'scaled', 'reduced', 'increased',
  'elevated', 'built', 'transformed', 'modernized', 'refactored', 'led',
  'delivered', 'launched', 'formulated', 'synthesized', 'pioneered', 'fortified',
]);

export function computeQuickATSScore(resume = {}) {
  const info = resume.personal_info || {};
  const summary = String(resume.professional_summary || '').trim();
  const skills = Array.isArray(resume.skills) ? resume.skills.filter(Boolean) : [];
  const experiences = Array.isArray(resume.experience) ? resume.experience : [];
  const projects = Array.isArray(resume.project) ? resume.project : [];
  const educations = Array.isArray(resume.education) ? resume.education : [];

  const structuralScore = ['classic', 'modern', 'minimal'].includes(resume.template) ? 99 : 92;

  let comp = 0;
  if (info.full_name?.trim()) comp += 12;
  if (info.profession?.trim()) comp += 8;
  if (info.email?.trim() && info.phone?.trim()) comp += 12;
  if (info.linkedin?.trim() || info.website?.trim()) comp += 8;
  const words = summary ? summary.split(/\s+/).length : 0;
  if (words >= 28 && words <= 100) comp += 18;
  else if (words > 0) comp += 10;
  if (experiences.length >= 1) comp += 16;
  if (projects.length >= 1) comp += 10;
  if (educations.length >= 1) comp += 8;
  if (skills.length >= 8) comp += 8;
  else if (skills.length >= 4) comp += 4;

  const bullets = experiences
    .flatMap((e) => String(e.description || '').split(/\n+|(?<=\.)\s+/))
    .map((l) => l.replace(/^[\s•\-*▪◦]+/, '').trim())
    .filter((l) => l.length > 6);

  let strong = 0;
  let metrics = 0;
  let passive = 0;
  for (const b of bullets) {
    const fw = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') || '';
    if (STRONG_VERBS.has(fw)) strong++;
    if (/\b(\d+%|\d+x|\d+\+|ms\b|req\/s|users?\b|\$\d+)/i.test(b)) metrics++;
    if (/\b(i|my|me|worked on|helped|responsible for)\b/i.test(b)) passive++;
  }
  if (/\b(i|my|me|i'm)\b/i.test(summary)) passive++;

  let verbScore = 45;
  if (bullets.length > 0) {
    verbScore = Math.max(
      25,
      Math.min(
        98,
        Math.round(
          48 + (strong / bullets.length) * 42 + Math.min(22, metrics * 9) - Math.min(25, passive * 10)
        )
      )
    );
  } else if (projects.length > 0) {
    verbScore = 58;
  }

  const kwScore = Math.min(96, Math.max(38, 42 + skills.length * 4.5));

  const overall = Math.round(
    structuralScore * 0.22 + verbScore * 0.30 + Math.min(100, comp) * 0.26 + kwScore * 0.22
  );

  return {
    overallScore: overall,
    shortlistReady: overall >= 70,
    structuralScore,
    verbScore,
    completenessScore: Math.min(100, comp),
    keywordScore: Math.round(kwScore),
  };
}
