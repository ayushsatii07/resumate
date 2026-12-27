import type { CVData, CVSection } from '../types';
import { GEMINI_MODEL, aiService } from './aiService';

interface ParsedResumePayload {
  title?: string;
  contact?: {
    fullName?: string;
    email?: string;
    phone?: string;
    location?: string;
    website?: string;
    linkedin?: string;
    github?: string;
  };
  summary?: string;
  experience?: Array<{
    position?: string;
    company?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    current?: boolean;
    description?: string;
  }>;
  education?: Array<{
    degree?: string;
    field?: string;
    institution?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    gpa?: string;
    description?: string;
  }>;
  skills?: string[];
  projects?: Array<{
    name?: string;
    description?: string;
    technologies?: string[];
    url?: string;
    github?: string;
    startDate?: string;
    endDate?: string;
  }>;
  certifications?: Array<{
    name?: string;
    issuer?: string;
    issueDate?: string;
    credentialId?: string;
    url?: string;
  }>;
  languages?: Array<{
    name?: string;
    level?: string;
  }>;
  hobbies?: string[];
}

function makeId(prefix: string, index: number): string {
  return `${prefix}-${Date.now()}-${index}`;
}

function buildCVFromParsed(
  parsed: ParsedResumePayload,
  templateId: string,
  accentColor: string
): CVData {
  const now = new Date().toISOString();
  const sections: CVSection[] = [
    {
      id: 'contact',
      type: 'contact',
      title: 'Contact Information',
      visible: true,
      order: 0,
      data: {
        fullName: parsed.contact?.fullName?.trim() || '',
        email: parsed.contact?.email?.trim() || '',
        phone: parsed.contact?.phone?.trim() || '',
        location: parsed.contact?.location?.trim() || '',
        website: parsed.contact?.website?.trim() || '',
        linkedin: parsed.contact?.linkedin?.trim() || '',
        github: parsed.contact?.github?.trim() || '',
      },
    },
    {
      id: 'summary',
      type: 'summary',
      title: 'Professional Summary',
      visible: true,
      order: 1,
      data: {
        content: parsed.summary?.trim() || '',
      },
    },
    {
      id: 'experience',
      type: 'experience',
      title: 'Experience',
      visible: true,
      order: 2,
      data: {
        items: (parsed.experience ?? []).map((item, i) => ({
          id: makeId('exp', i),
          position: item.position?.trim() || '',
          company: item.company?.trim() || '',
          location: item.location?.trim() || '',
          startDate: item.startDate?.trim() || '',
          endDate: item.endDate?.trim() || '',
          current: Boolean(item.current),
          description: item.description?.trim() || '',
        })),
      },
    },
    {
      id: 'education',
      type: 'education',
      title: 'Education',
      visible: true,
      order: 3,
      data: {
        items: (parsed.education ?? []).map((item, i) => ({
          id: makeId('edu', i),
          degree: item.degree?.trim() || '',
          field: item.field?.trim() || '',
          institution: item.institution?.trim() || '',
          location: item.location?.trim() || '',
          startDate: item.startDate?.trim() || '',
          endDate: item.endDate?.trim() || '',
          gpa: item.gpa?.trim() || '',
          description: item.description?.trim() || '',
        })),
      },
    },
    {
      id: 'skills',
      type: 'skills',
      title: 'Skills',
      visible: true,
      order: 4,
      data: {
        items: Array.from(
          new Set(
            (parsed.skills ?? [])
              .map((s) => s.trim())
              .filter(Boolean)
          )
        ),
      },
    },
    {
      id: 'projects',
      type: 'projects',
      title: 'Projects',
      visible: true,
      order: 5,
      data: {
        items: (parsed.projects ?? []).map((item, i) => ({
          id: makeId('proj', i),
          name: item.name?.trim() || '',
          description: item.description?.trim() || '',
          technologies: (item.technologies ?? []).map((t) => t.trim()).filter(Boolean),
          url: item.url?.trim() || '',
          github: item.github?.trim() || '',
          startDate: item.startDate?.trim() || '',
          endDate: item.endDate?.trim() || '',
        })),
      },
    },
  ];

  if (parsed.certifications?.length) {
    sections.push({
      id: makeId('cert-sec', 0),
      type: 'certifications',
      title: 'Certifications',
      visible: true,
      order: sections.length,
      data: {
        items: parsed.certifications.map((item, i) => ({
          id: makeId('cert', i),
          name: item.name?.trim() || '',
          issuer: item.issuer?.trim() || '',
          issueDate: item.issueDate?.trim() || '',
          credentialId: item.credentialId?.trim() || '',
          url: item.url?.trim() || '',
        })),
      },
    });
  }

  if (parsed.languages?.length) {
    sections.push({
      id: makeId('lang-sec', 0),
      type: 'languages',
      title: 'Languages',
      visible: true,
      order: sections.length,
      data: {
        items: parsed.languages.map((item, i) => ({
          id: makeId('lang', i),
          name: item.name?.trim() || '',
          level: item.level?.trim() || 'Intermediate',
        })),
      },
    });
  }

  if (parsed.hobbies?.length) {
    sections.push({
      id: makeId('hob-sec', 0),
      type: 'hobbies',
      title: 'Hobbies & Interests',
      visible: true,
      order: sections.length,
      data: {
        items: parsed.hobbies.map((h) => h.trim()).filter(Boolean),
      },
    });
  }

  const namePart = parsed.contact?.fullName?.trim();
  const title =
    parsed.title?.trim() || (namePart ? `${namePart} — Resume` : 'Imported Resume');

  return {
    id: `imported-${Date.now()}`,
    title,
    templateId,
    themeSettings: {
      accentColor,
      fontSize: 'md',
      spacing: 'normal',
    },
    sections,
    createdAt: now,
    updatedAt: now,
  };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

function extractJsonObject(raw: string): ParsedResumePayload {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Could not parse structured resume data from the response.');
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as ParsedResumePayload;
}

const IMPORT_PROMPT = `Extract all resume information accurately into a single JSON object.
Do NOT invent, exaggerate, or omit facts. Keep bullet points separated with "\\n" and prefixed with "• ".
Format dates as "YYYY-MM" when possible, otherwise keep the original string.
Return ONLY valid JSON matching this exact schema (no markdown fences, no commentary):
{
  "title": "Full Name — Resume",
  "contact": { "fullName": "", "email": "", "phone": "", "location": "", "website": "", "linkedin": "", "github": "" },
  "summary": "",
  "experience": [{ "position": "", "company": "", "location": "", "startDate": "", "endDate": "", "current": false, "description": "" }],
  "education": [{ "degree": "", "field": "", "institution": "", "location": "", "startDate": "", "endDate": "", "gpa": "", "description": "" }],
  "skills": [""],
  "projects": [{ "name": "", "description": "", "technologies": [""], "url": "", "github": "", "startDate": "", "endDate": "" }],
  "certifications": [{ "name": "", "issuer": "", "issueDate": "", "credentialId": "", "url": "" }],
  "languages": [{ "name": "", "level": "" }],
  "hobbies": [""]
}`;

export async function parseResumeWithAI(options: {
  text?: string;
  file?: File | null;
  templateId: string;
  accentColor: string;
}): Promise<CVData> {
  const apiKey = aiService.getApiKey();
  if (!apiKey) {
    throw new Error('Gemini API key not configured.');
  }

  const parts: Array<Record<string, unknown>> = [{ text: IMPORT_PROMPT }];

  if (options.file && !isTextFile(options.file)) {
    const base64 = await fileToBase64(options.file);
    parts.push({
      inlineData: {
        mimeType: options.file.type || 'application/pdf',
        data: base64,
      },
    });
  } else if (options.text?.trim()) {
    parts.push({ text: `\nResume text:\n${options.text.trim()}` });
  } else {
    throw new Error('Please upload a resume file or paste your resume text.');
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Import failed with status ${response.status}`);
  }

  const data = await response.json();
  const rawText: string | undefined = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('The AI returned an empty response. Please try again.');
  }

  const parsed = extractJsonObject(rawText);
  return buildCVFromParsed(parsed, options.templateId, options.accentColor);
}

export function isTextFile(file: File): boolean {
  return (
    file.type.startsWith('text/') ||
    /\.(txt|md|markdown)$/i.test(file.name)
  );
}

const SECTION_HEADINGS: Array<{ key: keyof ParsedResumePayload; pattern: RegExp }> = [
  { key: 'summary', pattern: /^(professional\s+)?(summary|profile|objective|about(\s+me)?)$/i },
  { key: 'experience', pattern: /^(work\s+)?(experience|employment(\s+history)?|career\s+history)$/i },
  { key: 'education', pattern: /^(education|academic(\s+background)?)$/i },
  { key: 'skills', pattern: /^(technical\s+)?(skills|core\s+competencies|technologies|tech\s+stack)$/i },
  { key: 'projects', pattern: /^(key\s+|selected\s+|personal\s+)?projects$/i },
  { key: 'certifications', pattern: /^(certifications?|licenses?|certificates?)$/i },
  { key: 'languages', pattern: /^languages?$/i },
  { key: 'hobbies', pattern: /^(hobbies|interests|hobbies\s*(&|and)\s*interests)$/i },
];

/**
 * Basic offline parser for plain text / pasted resumes when no Gemini key is set.
 */
export function parseResumeTextOffline(
  rawText: string,
  templateId: string,
  accentColor: string
): CVData {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim());

  const nonEmpty = lines.filter(Boolean);
  const fullText = nonEmpty.join('\n');

  const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = fullText.match(/(\+?\d[\d\s().-]{7,}\d)/);
  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s,|]+/i);
  const githubMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s,|]+/i);

  const buckets: Record<string, string[]> = { header: [] };
  let currentKey = 'header';

  for (const line of lines) {
    if (!line) continue;
    const normalizedHeading = line.replace(/[:\-–—_]+$/, '').trim();
    const matched = SECTION_HEADINGS.find((entry) => entry.pattern.test(normalizedHeading));
    if (matched) {
      currentKey = matched.key;
      if (!buckets[currentKey]) buckets[currentKey] = [];
      continue;
    }
    if (!buckets[currentKey]) buckets[currentKey] = [];
    buckets[currentKey].push(line);
  }

  const fullName =
    buckets.header.find(
      (l) => !l.includes('@') && !/\d{5,}/.test(l) && l.split(/\s+/).length <= 4
    ) || '';

  const skillsRaw = (buckets.skills ?? []).join(', ');
  const skills = skillsRaw
    .split(/[,•|·;]+/)
    .map((s) => s.replace(/^[-*]\s*/, '').trim())
    .filter((s) => s.length > 0 && s.length <= 40);

  const expText = (buckets.experience ?? []).join('\n').trim();
  const eduText = (buckets.education ?? []).join('\n').trim();
  const projText = (buckets.projects ?? []).join('\n').trim();
  const certLines = (buckets.certifications ?? []).filter(Boolean);
  const langLines = (buckets.languages ?? []).filter(Boolean);
  const hobbyRaw = (buckets.hobbies ?? []).join(', ');

  const parsed: ParsedResumePayload = {
    contact: {
      fullName,
      email: emailMatch?.[0] || '',
      phone: phoneMatch?.[0]?.trim() || '',
      linkedin: linkedinMatch?.[0] || '',
      github: githubMatch?.[0] || '',
      location: '',
      website: '',
    },
    summary: (buckets.summary ?? []).join(' ').trim(),
    experience: expText
      ? [
          {
            position: 'Imported Experience (review & split roles)',
            company: '',
            location: '',
            startDate: '',
            endDate: '',
            current: false,
            description: expText,
          },
        ]
      : [],
    education: eduText
      ? [
          {
            degree: eduText.split('\n')[0] || '',
            field: '',
            institution: eduText.split('\n')[1] || '',
            location: '',
            startDate: '',
            endDate: '',
            gpa: '',
            description: eduText.split('\n').slice(2).join('\n'),
          },
        ]
      : [],
    skills,
    projects: projText
      ? [
          {
            name: 'Imported Projects',
            description: projText,
            technologies: [],
            url: '',
            github: '',
            startDate: '',
            endDate: '',
          },
        ]
      : [],
    certifications: certLines.map((line) => ({
      name: line.replace(/^[-*•]\s*/, ''),
      issuer: '',
      issueDate: '',
    })),
    languages: langLines.map((line) => ({
      name: line.replace(/^[-*•]\s*/, ''),
      level: '',
    })),
    hobbies: hobbyRaw
      .split(/[,•|;]+/)
      .map((h) => h.replace(/^[-*]\s*/, '').trim())
      .filter(Boolean),
  };

  return buildCVFromParsed(parsed, templateId, accentColor);
}
