import OpenAI from 'openai';

export const isGeminiConfigured = () => {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key && key.length > 10 && !key.startsWith('replace_'));
};

const getGeminiClient = () => {
  if (!isGeminiConfigured()) return null;
  return new OpenAI({
    apiKey: process.env.GEMINI_API_KEY.trim(),
    baseURL:
      process.env.GEMINI_BASE_URL ||
      'https://generativelanguage.googleapis.com/v1beta/openai/',
  });
};

const GEMINI_MODEL = () => process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const STRONG_ACTION_VERBS = [
  'architected',
  'engineered',
  'spearheaded',
  'orchestrated',
  'optimized',
  'automated',
  'accelerated',
  'streamlined',
  'implemented',
  'developed',
  'designed',
  'deployed',
  'integrated',
  'scaled',
  'reduced',
  'increased',
  'elevated',
  'built',
  'transformed',
  'modernized',
  'refactored',
  'led',
  'delivered',
  'launched',
  'formulated',
  'synthesized',
  'pioneered',
  'fortified',
];

const KNOWN_TECH_DICTIONARY = [
  'React', 'React.js', 'Next.js', 'Vue.js', 'Angular', 'TypeScript', 'JavaScript',
  'Node.js', 'Express', 'Express.js', 'MongoDB', 'Mongoose', 'PostgreSQL', 'MySQL',
  'Redis', 'Python', 'Django', 'FastAPI', 'Flask', 'Java', 'Spring Boot', 'C++', 'C#',
  'Go', 'Rust', 'Tailwind CSS', 'HTML5', 'CSS3', 'GraphQL', 'REST API', 'RESTful APIs',
  'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Nginx', 'PM2', 'Linux', 'Git',
  'GitHub Actions', 'CI/CD', 'Pandas', 'NumPy', 'Scikit-Learn', 'PyTorch', 'TensorFlow',
  'Machine Learning', 'Deep Learning', 'NLP', 'LLM', 'Gemini', 'OpenAI', 'SQL',
  'Figma', 'UI/UX', 'Agile', 'Scrum', 'Microservices', 'JWT', 'OAuth',
];

function extractDetectedKeywords(text = '') {
  const found = [];
  for (const tech of KNOWN_TECH_DICTIONARY) {
    const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text) && !found.some((f) => f.toLowerCase() === tech.toLowerCase())) {
      found.push(tech);
    }
  }
  return found;
}

function inferRoleFromText(text = '') {
  const lower = text.toLowerCase();
  if (/data scien|machine learning|\bml\b|pandas|scikit|pytorch|tensorflow/.test(lower)) {
    return 'Data Science & Machine Learning Engineer';
  }
  if (/product manag|roadmap|stakeholder|user research|sprint/.test(lower)) {
    return 'Product Manager';
  }
  if (/devops|cloud|docker|kubernetes|aws|ci\/cd|terraform|nginx/.test(lower)) {
    return 'Cloud & DevOps Engineer';
  }
  if (/ui\/ux|figma|wireframe|usability|design system/.test(lower)) {
    return 'UI/UX Product Designer';
  }
  if (/react|node|mern|full\s*-?\s*stack|express|mongodb|web dev/.test(lower)) {
    return 'Full Stack Software Engineer';
  }
  if (/backend|api|java|spring|microservice|sql/.test(lower)) {
    return 'Backend Software Engineer';
  }
  if (/frontend|front-end|css|ui/.test(lower)) {
    return 'Frontend Software Engineer';
  }
  return 'Software & Technology Professional';
}

// ---------------- 1. PROFESSIONAL SUMMARY ENHANCEMENT ----------------

function localEnhanceSummary(userContent) {
  const clean = userContent.replace(/\s+/g, ' ').trim();
  const techs = extractDetectedKeywords(clean);
  const role = inferRoleFromText(clean);

  const techPhrase =
    techs.length >= 3
      ? `specializing in ${techs.slice(0, 4).join(', ')}${techs.length > 4 ? `, and ${techs[4]}` : ''}`
      : techs.length > 0
      ? `proficient in ${techs.join(' and ')} alongside modern software engineering workflows`
      : 'with strong foundations in scalable system architecture, clean code practices, and cross-functional delivery';

  // Preserve any years of experience mentioned
  const yearsMatch = clean.match(/(\d+\+?)\s*(?:years?|yrs?)/i);
  const expPrefix = yearsMatch
    ? `Results-driven ${role} with ${yearsMatch[1]} years of hands-on experience`
    : `Results-driven ${role}`;

  return (
    `${expPrefix} ${techPhrase}. ` +
    `Adept at architecting high-performance, user-centric applications, optimizing end-to-end data and API workflows, and translating complex business requirements into reliable production solutions. ` +
    `Committed to engineering excellence, measurable system performance, and continuous innovation within Agile teams.`
  );
}

export const enhanceProfessionalSummary = async (userContent) => {
  const client = getGeminiClient();

  if (client) {
    try {
      const response = await client.chat.completions.create({
        model: GEMINI_MODEL(),
        temperature: 0.5,
        max_tokens: 350,
        messages: [
          {
            role: 'system',
            content:
              'You are a Senior Technical Recruiter and ATS Resume Strategist. Rewrite the candidate draft into a crisp, high-impact 3-4 sentence executive professional summary. Eliminate first-person pronouns (I, me, my), front-load core technical competencies and domain strengths, weave in high-signal ATS keywords naturally, and return ONLY the polished paragraph without quotes, headings, or markdown. Refine and restructure ONLY the facts provided by the candidate; never fabricate employers, degrees, certifications, years of experience, or metrics that were not implied.',
          },
          {
            role: 'user',
            content: userContent,
          },
        ],
      });
      const out = response.choices?.[0]?.message?.content?.trim();
      if (out) {
        return { enhancedContent: out, provider: 'gemini-cloud' };
      }
    } catch (err) {
      console.warn('[Gemini] Summary enhancement fallback triggered:', err.message);
    }
  }

  return {
    enhancedContent: localEnhanceSummary(userContent),
    provider: 'local-smart-nlp',
  };
};

// ---------------- 2. EXPERIENCE / PROJECT CAR BULLET ENHANCEMENT ----------------

const PASSIVE_OPENERS = [
  /^i\s+(worked\s+on|helped\s+(with|the\s+team\s+)?|was\s+responsible\s+for|made|did|built|created|used|developed|wrote)\s+/i,
  /^(worked\s+on|helped\s+(with|the\s+team\s+to\s+|the\s+team\s+|to\s+)?|responsible\s+for|assisted\s+in|participated\s+in|involved\s+in|tasked\s+with|duties\s+included|made|did)\s+/i,
];

const CAR_OUTCOME_CLAUSES = [
  'improving system reliability, maintainability, and overall user experience',
  'streamlining team workflows and accelerating production delivery cycles',
  'enhancing execution efficiency and measurable operational accuracy',
  'reducing manual processing overhead and elevating code quality standards',
];

function transformLineToCARBullet(rawLine, index) {
  let line = rawLine
    .replace(/^[\s•\-*▪◦\d.)]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!line) return null;

  // Strip passive or first-person openings
  for (const regex of PASSIVE_OPENERS) {
    line = line.replace(regex, '');
  }
  line = line.replace(/\bi\b\s+/gi, '');

  const lower = line.toLowerCase();
  let chosenVerb = 'Engineered';
  if (/model|churn|predict|dataset|pandas|python|ml|classif|train/.test(lower)) {
    chosenVerb = index % 2 === 0 ? 'Engineered' : 'Optimized';
  } else if (/launch|product|user|research|roadmap|sprint|checkout|team/.test(lower)) {
    chosenVerb = index % 2 === 0 ? 'Spearheaded' : 'Orchestrated';
  } else if (/api|server|database|mongo|sql|backend|query|auth|jwt/.test(lower)) {
    chosenVerb = index % 2 === 0 ? 'Architected' : 'Implemented';
  } else if (/ui|react|frontend|page|component|css|design|responsive/.test(lower)) {
    chosenVerb = index % 2 === 0 ? 'Developed' : 'Streamlined';
  } else if (/deploy|docker|cloud|ci\/cd|test|automat|pipeline/.test(lower)) {
    chosenVerb = index % 2 === 0 ? 'Automated' : 'Deployed';
  }

  // Check if line already starts with a strong action verb
  const firstWord = line.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') || '';
  const alreadyStrong = STRONG_ACTION_VERBS.includes(firstWord);

  let core = line.replace(/[.]+$/, '').trim();
  if (alreadyStrong) {
    core = core.charAt(0).toUpperCase() + core.slice(1);
  } else {
    // Convert leading gerund (e.g., "building a dashboard" -> "a dashboard") if needed
    core = core.replace(/^(building|creating|developing|making|writing|managing|testing|cleaning)\s+/i, '');
    core = `${chosenVerb} ${core.charAt(0).toLowerCase()}${core.slice(1)}`;
  }

  // Add CAR result framing if no outcome/metric clause is present
  const hasMetricOrResult =
    /\b(\d+%|\d+x|\d+\+|ms\b|seconds?\b|resulting in|improving|reducing|increasing|cutting|achieving|to reduce|to improve)\b/i.test(
      core
    );

  if (!hasMetricOrResult && core.length < 125) {
    const suffix = CAR_OUTCOME_CLAUSES[index % CAR_OUTCOME_CLAUSES.length];
    core = `${core}, ${suffix}`;
  }

  return `• ${core}.`;
}

function localEnhanceJobDescription(userContent) {
  // Split by newlines or sentence boundaries
  const rawSegments = userContent
    .split(/\n+|(?<=[.!?])\s+(?=[A-Z•\-*])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);

  const segments =
    rawSegments.length > 0
      ? rawSegments
      : userContent
          .split(/\.\s+/)
          .map((s) => s.trim())
          .filter(Boolean);

  const bullets = segments
    .map((seg, idx) => transformLineToCARBullet(seg, idx))
    .filter(Boolean);

  return bullets.join('\n');
}

export const enhanceJobDescription = async (userContent, meta = {}) => {
  const client = getGeminiClient();

  if (client) {
    try {
      const roleContext =
        meta.position || meta.company
          ? `Role Context: ${meta.position || 'Professional'} at ${meta.company || 'Organization'}.\n`
          : '';
      const response = await client.chat.completions.create({
        model: GEMINI_MODEL(),
        temperature: 0.5,
        max_tokens: 450,
        messages: [
          {
            role: 'system',
            content:
              'You are an expert ATS Resume Optimizer. Rewrite the candidate work experience duties into 2 to 4 concise, high-impact bullet points using the Challenge-Action-Result (CAR) framework. Start every bullet with "• " followed by a strong past-tense action verb (e.g., Engineered, Architected, Spearheaded, Optimized, Automated). Eliminate first-person pronouns, preserve factual technologies mentioned by the user, never invent fake numbers if none were implied, and output ONLY the bullet points.',
          },
          {
            role: 'user',
            content: `${roleContext}Draft Description:\n${userContent}`,
          },
        ],
      });
      const out = response.choices?.[0]?.message?.content?.trim();
      if (out) {
        return { enhancedContent: out, provider: 'gemini-cloud' };
      }
    } catch (err) {
      console.warn('[Gemini] Job description enhancement fallback triggered:', err.message);
    }
  }

  return {
    enhancedContent: localEnhanceJobDescription(userContent),
    provider: 'local-smart-nlp',
  };
};

// ---------------- 3. LEGACY PDF STRUCTURED JSON EXTRACTION ----------------

function stripJsonFences(raw = '') {
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

/**
 * react-pdftotext (Section 4.2.2) joins every PDF text run with single spaces,
 * which removes line breaks. Before section parsing, re-insert structural line
 * breaks around section headings, bullets, degree lines and contact details.
 */
const REFLOW_HEADINGS = [
  'Professional Summary', 'Executive Summary', 'Career Objective', 'Summary', 'Profile', 'Objective',
  'Work Experience', 'Professional Experience', 'Employment History', 'Experience', 'Internships', 'Internship',
  'Academic Projects', 'Personal Projects', 'Key Projects', 'Projects',
  'Academic Background', 'Education', 'Qualifications',
  'Technical Skills', 'Core Skills', 'Tech Stack', 'Skills', 'Technologies', 'Competencies',
  'Certifications', 'Achievements',
];
const ROLE_WORDS = /\b(Developer|Engineer|Analyst|Designer|Scientist|Manager|Intern|Student|Consultant|Architect|Specialist|Lead|Administrator|Programmer)\b/;
const ROLE_PREFIX_WORDS = new Set([
  'full', 'stack', 'data', 'software', 'senior', 'junior', 'frontend', 'front-end', 'backend', 'back-end',
  'web', 'cloud', 'devops', 'machine', 'learning', 'product', 'ui', 'ux', 'ui/ux', 'mern', 'java', 'python',
  'react', 'android', 'ios', 'mobile', 'ai', 'ml', 'qa', 'test', 'graduate', 'aspiring', 'associate',
]);
const REFLOW_ACTION_VERBS =
  'Developed|Built|Created|Designed|Implemented|Engineered|Architected|Led|Managed|Optimized|Automated|Spearheaded|Delivered|Integrated|Deployed|Worked|Collaborated|Improved|Reduced|Increased';

function reflowFlatPdfText(rawText = '') {
  let text = rawText.replace(/\r\n/g, '\n');
  const newlineCount = (text.match(/\n/g) || []).length;
  if (newlineCount >= 5) return text; // already line-structured

  text = text.replace(/[ \t]+/g, ' ').trim();

  // 1) Split the header (everything before the first section heading).
  const headingAlternation = REFLOW_HEADINGS.flatMap((h) => [h.toUpperCase(), h])
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const headingRegex = new RegExp(`(^|\\s)(${headingAlternation})(?=\\s*[:\\-–—]?\\s+[A-Z0-9•▪●◦\\-])`, 'g');
  text = text.replace(headingRegex, (_m, pre, heading) => `${pre ? '\n' : ''}${heading}\n`);

  // 2) Bullets start new lines.
  text = text.replace(/\s*([•▪●◦])\s*/g, '\n$1 ');

  // 3) Degree / score lines and action-verb sentences start new lines.
  text = text.replace(
    /\s+(?=(B\.?\s?Tech|B\.?E\.|M\.?\s?Tech|B\.?Sc|M\.?Sc|BCA|MCA|MBA|Bachelor|Master|Diploma|Class\s+X{1,2}I*|Senior\s+Secondary|Higher\s+Secondary)\b)/g,
    '\n'
  );
  text = text.replace(/\s+(?=(CGPA|GPA|SGPA|Percentage)\s*[:\-])/g, '\n');
  text = text.replace(new RegExp(`([a-zA-Z0-9,)])\\s+(?=(${REFLOW_ACTION_VERBS})\\b)`, 'g'), '$1\n');

  // 4) Header: "Name Profession email | phone | city linkedin.com/... github.com/..."
  const lines = text.split('\n');
  const header = lines[0] || '';
  const contactIdx = header.search(/[a-zA-Z0-9._%+-]+@|\+?\d[\d\s-]{8,}|linkedin\.com|github\.com/i);
  if (contactIdx > 0) {
    const identity = header.slice(0, contactIdx).trim();
    const contacts = header
      .slice(contactIdx)
      .replace(/\s+(?=(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com))/gi, '\n')
      .trim();
    const words = identity.split(/\s+/);
    let nameLen = Math.min(2, words.length);
    if (
      words.length >= 4 &&
      /^[A-Z][a-z]+$/.test(words[2]) &&
      !ROLE_PREFIX_WORDS.has(words[2].toLowerCase()) &&
      !ROLE_WORDS.test(words[2])
    ) {
      nameLen = 3;
    }
    const name = words.slice(0, nameLen).join(' ');
    const profession = words.slice(nameLen).join(' ');
    lines[0] = [name, profession, contacts].filter(Boolean).join('\n');
  }

  return lines.join('\n').replace(/\n{2,}/g, '\n').trim();
}

function localDeterministicPdfExtract(rawText = '') {
  const normalized = reflowFlatPdfText(rawText)
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();

  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = normalized.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = normalized.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,5}/);
  const linkedinMatch = normalized.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  // Ignore e-mail domains and LinkedIn when looking for a portfolio / GitHub link.
  const textWithoutEmails = normalized
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, ' ')
    .replace(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/\S*/gi, ' ');
  const githubOrSiteMatch =
    textWithoutEmails.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i) ||
    textWithoutEmails.match(
      /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.(?:dev|io|me|tech|app|com|in|net|org)(?:\/[^\s,)]*)?/i
    );

  // First clean line that isn't an email/heading is likely candidate name
  const SECTION_HEADER_REGEX =
    /^(professional\s+summary|executive\s+summary|summary|profile|objective|career\s+objective|work\s+experience|professional\s+experience|experience|employment\s+history|internships?|education|academic\s+background|academics|projects?|academic\s+projects|personal\s+projects|technical\s+skills|core\s+skills|skills|technologies|competencies|certifications?|achievements?)$/i;

  let fullName = '';
  let profession = '';
  for (let i = 0; i < Math.min(lines.length, 6); i++) {
    const candidate = lines[i];
    if (
      !SECTION_HEADER_REGEX.test(candidate) &&
      !candidate.includes('@') &&
      candidate.length >= 3 &&
      candidate.length <= 48 &&
      !/^\+?\d/.test(candidate)
    ) {
      if (!fullName) {
        fullName = candidate.replace(/[|•].*$/, '').trim();
      } else if (!profession && candidate.length <= 60) {
        profession = candidate.replace(/[|•].*$/, '').trim();
        break;
      }
    }
  }

  if (!profession) {
    profession = inferRoleFromText(normalized);
  }

  // Detect location if common city/country pattern appears in first 8 lines
  const headerBlob = lines.slice(0, 8).join(' | ');
  const locMatch = headerBlob.match(
    /\b([A-Z][a-zA-Z]{2,20}(?:\s[A-Z][a-zA-Z]{2,20})?,\s*[A-Z][a-zA-Z]{1,20}(?:\s[A-Z][a-zA-Z]{2,20})?)\b/
  );

  // Partition lines into sections
  const sections = {
    header: [],
    summary: [],
    experience: [],
    education: [],
    project: [],
    skills: [],
  };

  let current = 'header';
  for (const line of lines) {
    const cleanHeading = line.replace(/[:\-–—|]+$/, '').trim();
    if (/^(professional\s+summary|executive\s+summary|summary|profile|career\s+objective|objective)$/i.test(cleanHeading)) {
      current = 'summary';
      continue;
    }
    if (/^(work\s+experience|professional\s+experience|experience|employment|internships?)$/i.test(cleanHeading)) {
      current = 'experience';
      continue;
    }
    if (/^(education|academic\s+background|academics|qualifications?)$/i.test(cleanHeading)) {
      current = 'education';
      continue;
    }
    if (/^(projects?|key\s+projects|personal\s+projects|academic\s+projects)$/i.test(cleanHeading)) {
      current = 'project';
      continue;
    }
    if (/^(technical\s+skills|core\s+skills|skills|technologies|tech\s+stack|competencies)$/i.test(cleanHeading)) {
      current = 'skills';
      continue;
    }
    sections[current].push(line);
  }

  // Summary
  let professional_summary = sections.summary.join(' ').trim();
  if (!professional_summary) {
    const longHeaderLines = sections.header.filter(
      (l) => l.split(/\s+/).length >= 12 && !l.includes('@')
    );
    professional_summary = longHeaderLines.join(' ').trim();
  }

  // Skills
  const explicitSkills = sections.skills
    .join(', ')
    .replace(/^[A-Za-z\s/&]+:\s*/gm, '')
    .split(/[,|•·;/\n]+/)
    .map((s) => s.replace(/^[-*]\s*/, '').trim())
    .filter((s) => s.length >= 2 && s.length <= 34);

  const detectedTechs = extractDetectedKeywords(normalized);
  const mergedSkills = [...explicitSkills];
  for (const t of detectedTechs) {
    if (!mergedSkills.some((s) => s.toLowerCase() === t.toLowerCase())) {
      mergedSkills.push(t);
    }
  }

  // Experience parser
  const DATE_RANGE_RE =
    /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4}-\d{2}|\b(?:19|20)\d{2}\b)\s*(?:[-–—]|to)\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4}-\d{2}|\b(?:19|20)\d{2}\b|Present|Current|Now)/i;

  const experience = [];
  let curExp = null;
  for (const line of sections.experience) {
    const dateMatch = line.match(DATE_RANGE_RE);
    const isBullet = /^[•\-*▪◦]/.test(line);

    if (dateMatch && !isBullet) {
      if (curExp) experience.push(curExp);
      const withoutDate = line.replace(DATE_RANGE_RE, '').replace(/[|–—,-]+\s*$/, '').trim();
      const parts = withoutDate.split(/\s*\|\s*|\s+[—–-]\s+|\s*[—–]\s*|\s*,\s*|\s+at\s+|\s+@\s+/i).filter(Boolean);
      curExp = {
        position: parts[0] || 'Software Engineer',
        company: parts[1] || 'Organization',
        start_date: dateMatch[1],
        end_date: dateMatch[2],
        is_current: /present|current|now/i.test(dateMatch[2]),
        description: '',
      };
    } else if (!curExp && !isBullet && line.length < 80) {
      const parts = line.split(/\s*\|\s*|\s+[—–-]\s+|\s*[—–]\s*|\s*,\s*|\s+at\s+|\s+@\s+/i).filter(Boolean);
      curExp = {
        position: parts[0] || line,
        company: parts[1] || '',
        start_date: '',
        end_date: '',
        is_current: false,
        description: '',
      };
    } else if (curExp) {
      curExp.description = curExp.description ? `${curExp.description}\n${line}` : line;
    }
  }
  if (curExp) experience.push(curExp);

  // Education parser
  const education = [];
  let curEdu = null;
  for (const line of sections.education) {
    if (
      /\b(b\.?\s*tech|m\.?\s*tech|bachelor|master|b\.?\s*e\.?|b\.?\s*sc|m\.?\s*sc|bca|mca|mba|ph\.?d|university|institute|college|school)\b/i.test(
        line
      )
    ) {
      const yearMatch = line.match(/\b(19|20)\d{2}\b/g);
      const gpaMatch = line.match(/(?:cgpa|gpa|score)[:\s]*([\d.]+\s*(?:\/\s*\d+(?:\.\d+)?)?)/i);

      if (/\b(university|institute|college|school)\b/i.test(line) && (!curEdu || curEdu.institution)) {
        if (curEdu) education.push(curEdu);
        curEdu = {
          institution: line.replace(/\b(19|20)\d{2}\s*[-–—]\s*(19|20)\d{2}\b/, '').trim(),
          degree: '',
          field: '',
          graduation_date: yearMatch ? yearMatch[yearMatch.length - 1] : '',
          gpa: gpaMatch ? gpaMatch[1] : '',
        };
      } else {
        if (!curEdu) {
          curEdu = { institution: '', degree: '', field: '', graduation_date: '', gpa: '' };
        }
        if (!curEdu.degree) {
          // "B.Tech in Information Technology | 2027" -> degree + field
          const degreeText = line
            .replace(/(?:c?gpa|sgpa|percentage)[:\s].*$/i, '')
            .replace(/\s*[|,–—-]?\s*\(?(19|20)\d{2}(?:\s*[-–—]\s*(?:(19|20)\d{2}|present))?\)?\s*$/i, '')
            .replace(/[|]+\s*$/, '')
            .trim();
          const inMatch = degreeText.match(/^(.+?)\s+(?:in|of)\s+(.+)$/i);
          if (inMatch) {
            curEdu.degree = inMatch[1].trim();
            if (!curEdu.field) curEdu.field = inMatch[2].trim();
          } else {
            curEdu.degree = degreeText;
          }
        }
        if (yearMatch && !curEdu.graduation_date) curEdu.graduation_date = yearMatch[yearMatch.length - 1];
        if (gpaMatch && !curEdu.gpa) curEdu.gpa = gpaMatch[1];
      }
    } else if (!/(?:c?gpa|sgpa|percentage)\s*[:\-]/i.test(line) && (!curEdu || !curEdu.institution) && line.length <= 90) {
      // Institution lines without keywords, e.g. "GLBITM, Greater Noida"
      if (!curEdu) curEdu = { institution: '', degree: '', field: '', graduation_date: '', gpa: '' };
      curEdu.institution = line.replace(/\b(19|20)\d{2}\s*[-–—]\s*(19|20)\d{2}\b/, '').trim();
      const yearMatch = line.match(/\b(19|20)\d{2}\b/g);
      if (yearMatch && !curEdu.graduation_date) curEdu.graduation_date = yearMatch[yearMatch.length - 1];
    } else if (curEdu) {
      const gpaMatch = line.match(/(?:cgpa|gpa|percentage)[:\s]*([\d.%]+(?:\s*\/\s*\d+(?:\.\d+)?)?)/i);
      if (gpaMatch && !curEdu.gpa) curEdu.gpa = gpaMatch[1];
      const yearMatch = line.match(/\b(19|20)\d{2}\b/g);
      if (yearMatch && !curEdu.graduation_date) curEdu.graduation_date = yearMatch[yearMatch.length - 1];
    }
  }
  if (curEdu) education.push(curEdu);

  // Projects parser
  const project = [];
  let curProj = null;
  for (const line of sections.project) {
    const isBullet = /^[•\-*▪◦]/.test(line);
    if (!isBullet && line.length <= 85 && (!curProj || curProj.description.length > 20)) {
      if (curProj) project.push(curProj);
      const parts = line.split(/\s*\|\s*|\s+[—–-]\s+|\s*[—–]\s*|:\s+/).filter(Boolean);
      curProj = {
        name: parts[0] || line,
        type: parts[1] || '',
        link: '',
        description: '',
      };
    } else if (curProj) {
      curProj.description = curProj.description ? `${curProj.description} ${line}` : line;
    }
  }
  if (curProj) project.push(curProj);

  return {
    professional_summary,
    skills: mergedSkills.slice(0, 20),
    personal_info: {
      image: '',
      full_name: fullName || 'Candidate Name',
      profession,
      email: emailMatch ? emailMatch[0] : '',
      phone: phoneMatch ? phoneMatch[0].trim() : '',
      location: locMatch ? locMatch[1].trim() : '',
      linkedin: linkedinMatch ? linkedinMatch[0].replace(/^https?:\/\//, '') : '',
      website:
        githubOrSiteMatch && (!linkedinMatch || githubOrSiteMatch[0] !== linkedinMatch[0])
          ? githubOrSiteMatch[0].replace(/^https?:\/\//, '')
          : '',
    },
    experience,
    project,
    education,
  };
}

export const extractResumeFromText = async (resumeText) => {
  const client = getGeminiClient();

  if (client) {
    try {
      const systemPrompt = `You are a deterministic ATS Resume Data Extractor. Parse the candidate's raw resume text into a valid JSON object matching this exact schema (no markdown fences, no commentary). Use ONLY information explicitly present in the text; if a field is missing, return an empty string or empty array. Never invent employers, dates, degrees, links, or metrics:
{
  "professional_summary": "string",
  "skills": ["string"],
  "personal_info": {
    "full_name": "string",
    "profession": "string",
    "email": "string",
    "phone": "string",
    "location": "string",
    "linkedin": "string",
    "website": "string"
  },
  "experience": [
    {
      "company": "string",
      "position": "string",
      "start_date": "string",
      "end_date": "string",
      "description": "string",
      "is_current": false
    }
  ],
  "project": [
    {
      "name": "string",
      "type": "string",
      "link": "string",
      "description": "string"
    }
  ],
  "education": [
    {
      "institution": "string",
      "degree": "string",
      "field": "string",
      "graduation_date": "string",
      "gpa": "string"
    }
  ]
}`;

      const response = await client.chat.completions.create({
        model: GEMINI_MODEL(),
        temperature: 0.1,
        max_tokens: 2048,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: resumeText },
        ],
      });

      const rawOutput = response.choices?.[0]?.message?.content || '';
      const parsed = JSON.parse(stripJsonFences(rawOutput));
      return { extractedData: parsed, provider: 'gemini-cloud' };
    } catch (err) {
      console.warn('[Gemini] Structured PDF JSON extraction fallback triggered:', err.message);
    }
  }

  return {
    extractedData: localDeterministicPdfExtract(resumeText),
    provider: 'local-smart-nlp',
  };
};

// ---------------- 4. ATS COMPATIBILITY & KEYWORD ANALYZER (CHAPTER 5 ENGINE) ----------------

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your', 'you',
  'are', 'our', 'who', 'all', 'can', 'has', 'was', 'were', 'been', 'their', 'they',
  'into', 'about', 'role', 'team', 'work', 'working', 'ability', 'strong', 'good',
  'experience', 'years', 'year', 'looking', 'seeking', 'join', 'must', 'plus', 'using',
  'build', 'building', 'across', 'within', 'such', 'including', 'well', 'able', 'other',
]);

export const analyzeResumeATS = (resume = {}, jobDescription = '') => {
  const info = resume.personal_info || {};
  const summary = String(resume.professional_summary || '').trim();
  const skills = Array.isArray(resume.skills) ? resume.skills.filter(Boolean) : [];
  const experiences = Array.isArray(resume.experience) ? resume.experience : [];
  const projects = Array.isArray(resume.project) ? resume.project : [];
  const educations = Array.isArray(resume.education) ? resume.education : [];

  // 1. Structural Parseability (99.2% baseline for semantic HTML/vector templates)
  const validTemplate = ['classic', 'modern', 'minimal'].includes(resume.template);
  const structuralScore = validTemplate ? 99 : 92;

  // 2. Section & Profile Completeness (0 - 100)
  let completenessPoints = 0;
  const suggestions = [];

  if (info.full_name?.trim()) completenessPoints += 12;
  else suggestions.push('Add your full name in the Personal Info section.');

  if (info.profession?.trim()) completenessPoints += 8;
  else suggestions.push('Specify a target role title (e.g., "Full Stack Software Engineer") below your name.');

  if (info.email?.trim() && info.phone?.trim()) completenessPoints += 12;
  else suggestions.push('Include both a professional email address and phone number.');

  if (info.linkedin?.trim() || info.website?.trim()) completenessPoints += 8;
  else suggestions.push('Add your LinkedIn or GitHub/Portfolio link to boost recruiter trust.');

  const summaryWords = summary ? summary.split(/\s+/).length : 0;
  if (summaryWords >= 28 && summaryWords <= 100) {
    completenessPoints += 18;
  } else if (summaryWords > 0) {
    completenessPoints += 10;
    suggestions.push(
      `Adjust your Professional Summary to 30–80 words (currently ${summaryWords} words) or click "AI Enhance".`
    );
  } else {
    suggestions.push('Write a 3–4 sentence Executive Professional Summary.');
  }

  if (experiences.length >= 1) completenessPoints += 16;
  else suggestions.push('Add at least one internship, work experience, or technical leadership role.');

  if (projects.length >= 1) completenessPoints += 10;
  else suggestions.push('Include 1–3 technical projects to demonstrate practical engineering skills.');

  if (educations.length >= 1) completenessPoints += 8;
  else suggestions.push('Add your academic degree and institution in Education.');

  if (skills.length >= 8) completenessPoints += 8;
  else if (skills.length >= 4) {
    completenessPoints += 4;
    suggestions.push(`Add at least 8 normalized technical skills (currently ${skills.length}).`);
  } else {
    suggestions.push('Populate the Skills tab with at least 8 core technologies and tools.');
  }

  const completenessScore = Math.min(100, completenessPoints);

  // 3. Action-Verb & CAR Bullet Impact Density (0 - 100)
  const expBulletLines = experiences
    .flatMap((e) => String(e.description || '').split(/\n+|(?<=\.)\s+/))
    .map((l) => l.replace(/^[\s•\-*▪◦]+/, '').trim())
    .filter((l) => l.length > 6);

  let strongBulletCount = 0;
  let quantifiedCount = 0;
  let passiveOrPronounIssues = 0;

  for (const line of expBulletLines) {
    const firstWord = line.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') || '';
    if (STRONG_ACTION_VERBS.includes(firstWord)) strongBulletCount++;
    if (/\b(\d+%|\d+x|\d+\+|ms\b|req\/s|users?\b|\$\d+)/i.test(line)) quantifiedCount++;
    if (/\b(i|my|me|worked on|helped|responsible for)\b/i.test(line)) passiveOrPronounIssues++;
  }

  const summaryHasPronouns = /\b(i|my|me|i'm|iam)\b/i.test(summary);
  if (summaryHasPronouns) passiveOrPronounIssues++;

  let actionVerbScore = 45;
  if (expBulletLines.length > 0) {
    const verbRatio = strongBulletCount / expBulletLines.length;
    const metricBonus = Math.min(22, quantifiedCount * 9);
    const penalty = Math.min(25, passiveOrPronounIssues * 10);
    actionVerbScore = Math.max(25, Math.min(98, Math.round(48 + verbRatio * 42 + metricBonus - penalty)));
  } else if (projects.length > 0) {
    actionVerbScore = 58;
  }

  if (passiveOrPronounIssues > 0) {
    suggestions.push(
      'Passive phrasing or first-person pronouns ("I", "worked on", "helped") detected — click "AI Enhance" on Summary & Experience to convert into CAR action bullets.'
    );
  }
  if (expBulletLines.length > 0 && quantifiedCount === 0) {
    suggestions.push(
      'Quantify achievements with concrete metrics (e.g., latency reduced by 40%, 200+ users, 99.9% uptime) to maximize ATS impact.'
    );
  }

  // 4. Keyword Alignment (against Target Job Description if provided, else Career Track)
  const fullResumeCorpus = [
    info.profession,
    summary,
    skills.join(' '),
    ...experiences.map((e) => `${e.position} ${e.company} ${e.description}`),
    ...projects.map((p) => `${p.name} ${p.type} ${p.description}`),
    ...educations.map((ed) => `${ed.degree} ${ed.field} ${ed.institution}`),
  ]
    .join(' ')
    .toLowerCase();

  let matchedKeywords = [];
  let missingKeywords = [];
  let keywordScore = 0;

  if (jobDescription && jobDescription.trim().length > 20) {
    const jdTechs = extractDetectedKeywords(jobDescription);
    const jdTokens = Array.from(
      new Set(
        jobDescription
          .toLowerCase()
          .match(/\b[a-z][a-z0-9+#.-]{2,22}\b/g) || []
      )
    ).filter((tok) => !STOPWORDS.has(tok) && tok.length >= 4);

    // Prioritize technical dictionary matches + top recurring JD terms
    const targetTerms = [
      ...jdTechs,
      ...jdTokens
        .filter((t) => !jdTechs.some((jt) => jt.toLowerCase().includes(t)))
        .slice(0, 12),
    ].slice(0, 20);

    for (const term of targetTerms) {
      if (fullResumeCorpus.includes(term.toLowerCase())) {
        matchedKeywords.push(term);
      } else {
        missingKeywords.push(term);
      }
    }

    keywordScore =
      targetTerms.length > 0
        ? Math.min(98, Math.round((matchedKeywords.length / targetTerms.length) * 100))
        : 80;

    if (missingKeywords.length > 0) {
      suggestions.push(
        `Target JD is missing ${missingKeywords.slice(0, 5).join(', ')} — add relevant ones to your Skills or Project descriptions.`
      );
    }
  } else {
    matchedKeywords = extractDetectedKeywords(fullResumeCorpus);
    keywordScore = Math.min(96, Math.max(38, 42 + matchedKeywords.length * 5));
  }

  const overallScore = Math.round(
    structuralScore * 0.22 +
      actionVerbScore * 0.30 +
      completenessScore * 0.26 +
      keywordScore * 0.22
  );

  return {
    overallScore,
    shortlistReady: overallScore >= 70,
    enterpriseThreshold: 70,
    breakdown: {
      structuralParseability: structuralScore,
      actionVerbDensity: actionVerbScore,
      sectionCompleteness: completenessScore,
      keywordAlignment: keywordScore,
    },
    telemetry: {
      totalExperienceBullets: expBulletLines.length,
      strongActionVerbBullets: strongBulletCount,
      quantifiedImpactBullets: quantifiedCount,
      passiveOrPronounFlags: passiveOrPronounIssues,
      skillsCount: skills.length,
      summaryWordCount: summaryWords,
    },
    matchedKeywords: matchedKeywords.slice(0, 18),
    missingKeywords: missingKeywords.slice(0, 12),
    suggestions: suggestions.slice(0, 6),
  };
};
