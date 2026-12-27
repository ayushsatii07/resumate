export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export type SectionType =
  | 'contact'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages'
  | 'hobbies';

export type TemplateId = 'minimal' | 'modern' | 'creative' | 'executive';

export interface CVSection {
  id: string;
  type: SectionType;
  title: string;
  visible: boolean;
  order: number;
  data: any;
}

export interface CVData {
  id: string;
  title: string;
  sections: CVSection[];
  templateId: string;
  themeSettings: ThemeSettings;
  createdAt: string;
  updatedAt: string;
}

export interface ThemeSettings {
  accentColor: string;
  fontSize: 'sm' | 'md' | 'lg';
  spacing: 'compact' | 'normal' | 'relaxed';
}

export interface Template {
  id: TemplateId;
  name: string;
  description: string;
  previewImage: string;
  category: TemplateId;
  accent: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url?: string;
  github?: string;
  startDate: string;
  endDate: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
  url?: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface ContactInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
  github?: string;
}
