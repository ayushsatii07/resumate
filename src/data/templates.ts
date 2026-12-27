import type { Template, TemplateId } from '../types';

export const TEMPLATES: Template[] = [
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean single-column layout that reads well in any applicant tracking system.',
    previewImage: '',
    category: 'minimal',
    accent: '#1F6F5C',
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Two-column design with a bold color sidebar for skills and contact details.',
    previewImage: '',
    category: 'modern',
    accent: '#0369A1',
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Gradient header and card sections for design, marketing and creative roles.',
    previewImage: '',
    category: 'creative',
    accent: '#BE185D',
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Classic serif style with strong headings for senior and leadership roles.',
    previewImage: '',
    category: 'executive',
    accent: '#1E3A8A',
  },
];

export function getTemplate(id: string): Template {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

export function isTemplateId(id: string): id is TemplateId {
  return TEMPLATES.some((t) => t.id === id);
}
