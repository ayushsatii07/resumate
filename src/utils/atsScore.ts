import type { CVData, CVSection, SectionType } from '../types';

export interface AtsCheck {
  id: string;
  label: string;
  hint: string;
  weight: number;
  passed: boolean;
}

export interface AtsResult {
  score: number;
  checks: AtsCheck[];
  suggestions: string[];
  level: 'strong' | 'good' | 'needs-work';
}

function findSection(cv: CVData, type: SectionType): CVSection | undefined {
  return cv.sections.find((s) => s.type === type && s.visible);
}

export function computeAtsScore(cv: CVData): AtsResult {
  const contact = findSection(cv, 'contact')?.data ?? {};
  const summary = findSection(cv, 'summary')?.data?.content ?? '';
  const experience = findSection(cv, 'experience')?.data?.items ?? [];
  const education = findSection(cv, 'education')?.data?.items ?? [];
  const skills: string[] = findSection(cv, 'skills')?.data?.items ?? [];
  const projects = findSection(cv, 'projects')?.data?.items ?? [];
  const certifications = findSection(cv, 'certifications')?.data?.items ?? [];

  const experienceText = experience
    .map((item: any) => `${item.position ?? ''} ${item.company ?? ''} ${item.description ?? ''}`)
    .join(' ');
  const hasMetrics = /\d|%|\$/.test(experienceText);
  const hasDetailedExperience = experience.some(
    (item: any) => (item.position || '').trim() && (item.description || '').trim().length >= 40
  );

  const checks: AtsCheck[] = [
    {
      id: 'identity',
      label: 'Name and email are filled in',
      hint: 'Add your full name and a professional email in Contact Information.',
      weight: 8,
      passed: Boolean(contact.fullName?.trim() && contact.email?.trim()),
    },
    {
      id: 'contact',
      label: 'Phone and location are filled in',
      hint: 'Recruiters expect a phone number and city or region.',
      weight: 4,
      passed: Boolean(contact.phone?.trim() && contact.location?.trim()),
    },
    {
      id: 'summary',
      label: 'Summary has 40+ characters',
      hint: 'Write 2–3 sentences in Professional Summary about your role, strengths and goals.',
      weight: 14,
      passed: (summary || '').trim().length >= 40,
    },
    {
      id: 'experience',
      label: 'Experience includes a detailed role',
      hint: 'Add a job with a job title and a description of at least 40 characters.',
      weight: 18,
      passed: hasDetailedExperience,
    },
    {
      id: 'metrics',
      label: 'Experience includes numbers or results',
      hint: 'Add measurable results to your experience, for example "reduced load time by 35%".',
      weight: 8,
      passed: hasMetrics,
    },
    {
      id: 'education',
      label: 'Education is added',
      hint: 'Add at least one degree, diploma or course.',
      weight: 10,
      passed: education.length > 0,
    },
    {
      id: 'skills',
      label: 'At least 5 skills are listed',
      hint: 'List 5 or more relevant skills that match the job you want.',
      weight: 14,
      passed: skills.length >= 5,
    },
    {
      id: 'projects',
      label: 'Projects or certifications are added',
      hint: 'Add a project or certification to show proof of your skills.',
      weight: 12,
      passed: projects.length > 0 || certifications.length > 0,
    },
    {
      id: 'links',
      label: 'A professional link is included',
      hint: 'Add LinkedIn, GitHub or a portfolio website to Contact Information.',
      weight: 8,
      passed: Boolean(
        contact.linkedin?.trim() || contact.github?.trim() || contact.website?.trim()
      ),
    },
  ];

  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0);
  const earned = checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);
  const score = Math.round((earned / totalWeight) * 100);
  const suggestions = checks.filter((c) => !c.passed).map((c) => c.hint);

  return {
    score,
    checks,
    suggestions,
    level: score >= 80 ? 'strong' : score >= 55 ? 'good' : 'needs-work',
  };
}

export function atsScoreColor(score: number): string {
  if (score >= 80) return '#047857';
  if (score >= 55) return '#B45309';
  return '#B91C1C';
}
