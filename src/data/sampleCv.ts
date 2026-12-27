import type { CVData } from '../types';

export function createSampleCV(templateId = 'minimal', accent = '#1F6F5C'): CVData {
  const now = new Date().toISOString();

  return {
    id: `sample-${templateId}-${Date.now()}`,
    title: 'Sample Resume',
    templateId,
    themeSettings: {
      accentColor: accent,
      fontSize: 'md',
      spacing: 'normal',
    },
    sections: [
      {
        id: 'contact',
        type: 'contact',
        title: 'Contact Information',
        visible: true,
        order: 0,
        data: {
          fullName: 'Alex Morgan',
          email: 'alex.morgan@email.com',
          phone: '+1 (555) 234-5678',
          location: 'Austin, TX',
          website: 'alexmorgan.dev',
          linkedin: 'linkedin.com/in/alexmorgan',
          github: 'github.com/alexmorgan',
        },
      },
      {
        id: 'summary',
        type: 'summary',
        title: 'Professional Summary',
        visible: true,
        order: 1,
        data: {
          content:
            'Senior Software Engineer with 7+ years of experience designing scalable web applications, REST APIs, and cloud infrastructure on AWS. Specializes in React, TypeScript, Node.js, and PostgreSQL, with a track record of leading small engineering teams to improve performance, reliability, and deployment velocity in B2B SaaS products.',
        },
      },
      {
        id: 'experience',
        type: 'experience',
        title: 'Experience',
        visible: true,
        order: 2,
        data: {
          items: [
            {
              id: 'exp-1',
              position: 'Senior Software Engineer',
              company: 'Northwind Cloud',
              location: 'Austin, TX',
              startDate: '2022-03',
              endDate: '',
              current: true,
              description:
                '• Led a team of 4 engineers to re-architect the customer billing dashboard in React and TypeScript, reducing billing-related support tickets by 32%.\n• Cut median page load time by 35% (2.8s to 1.8s) through route-based code splitting, query caching, and CDN asset optimization.\n• Established Jest and Playwright testing with GitHub Actions CI/CD pipelines, accelerating release velocity by 40% and lowering production regressions by 28%.\n• Mentored 3 mid-level engineers through design reviews and pairing, improving sprint predictability across two quarterly roadmap cycles.',
            },
            {
              id: 'exp-2',
              position: 'Software Engineer',
              company: 'Bright Labs',
              location: 'Remote',
              startDate: '2019-06',
              endDate: '2022-02',
              current: false,
              description:
                '• Designed and maintained Node.js and PostgreSQL REST APIs serving 50,000+ monthly active users at 99.95% uptime.\n• Reduced p95 API latency by 42% by adding composite database indexes and Redis caching for high-traffic endpoints.\n• Partnered with Product and Design to launch a guided onboarding flow, increasing 30-day user activation by 18%.\n• Containerized legacy services with Docker to standardize local dev environments and shorten new-hire onboarding from 5 days to 1 day.',
            },
          ],
        },
      },
      {
        id: 'education',
        type: 'education',
        title: 'Education',
        visible: true,
        order: 3,
        data: {
          items: [
            {
              id: 'edu-1',
              degree: 'Bachelor of Science',
              field: 'Computer Science',
              institution: 'University of Texas at Austin',
              location: 'Austin, TX',
              startDate: '2015-08',
              endDate: '2019-05',
              gpa: '3.8/4.0',
              description: 'Relevant coursework: Data Structures, Distributed Systems, Databases, and Human-Computer Interaction.',
            },
          ],
        },
      },
      {
        id: 'skills',
        type: 'skills',
        title: 'Skills',
        visible: true,
        order: 4,
        data: {
          items: [
            'TypeScript',
            'JavaScript',
            'React',
            'Node.js',
            'REST APIs',
            'PostgreSQL',
            'Redis',
            'AWS',
            'Docker',
            'CI/CD',
            'GitHub Actions',
            'Jest',
            'Playwright',
            'System Design',
            'Tailwind CSS',
          ],
        },
      },
      {
        id: 'projects',
        type: 'projects',
        title: 'Projects',
        visible: true,
        order: 5,
        data: {
          items: [
            {
              id: 'proj-1',
              name: 'OpenBudget',
              description:
                'Built an open-source budgeting app with shared workspaces, role-based access, and streaming CSV import handling 50k+ rows in under 2s. Adopted by 1,200+ active users.',
              technologies: ['React', 'TypeScript', 'PostgreSQL', 'Supabase'],
              url: 'openbudget.app',
              github: 'github.com/alexmorgan/openbudget',
              startDate: '2023-01',
              endDate: '2023-09',
            },
          ],
        },
      },
      {
        id: 'certifications',
        type: 'certifications',
        title: 'Certifications',
        visible: true,
        order: 6,
        data: {
          items: [
            {
              id: 'cert-1',
              name: 'AWS Certified Solutions Architect – Associate',
              issuer: 'Amazon Web Services',
              issueDate: '2023-05',
              credentialId: 'AWS-123456',
              url: 'aws.amazon.com/verification',
            },
          ],
        },
      },
      {
        id: 'languages',
        type: 'languages',
        title: 'Languages',
        visible: true,
        order: 7,
        data: {
          items: [
            { id: 'lang-1', name: 'English', level: 'Native' },
            { id: 'lang-2', name: 'Spanish', level: 'Professional' },
          ],
        },
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}
