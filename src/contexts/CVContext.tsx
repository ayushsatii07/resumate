import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { CVData, CVSection, SectionType, ThemeSettings } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { createSampleCV } from '../data/sampleCv';

interface CVContextType {
  cvs: CVData[];
  currentCV: CVData | null;
  setCurrentCV: (cv: CVData | null) => void;
  createCV: (templateId?: string, options?: { sample?: boolean }) => CVData;
  importCV: (cv: CVData) => CVData;
  updateCV: (cv: CVData) => void;
  deleteCV: (id: string) => void;
  duplicateCV: (id: string) => void;
  updateSection: (sectionId: string, data: any) => void;
  updateSectionTitle: (sectionId: string, title: string) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  addSection: (type: SectionType) => string | null;
  removeSection: (sectionId: string) => void;
  reorderSections: (sections: CVSection[]) => void;
  updateTheme: (theme: Partial<ThemeSettings>) => void;
  setTemplate: (templateId: string) => void;
}

const CVContext = createContext<CVContextType | null>(null);
const CURRENT_CV_KEY = 'cv-builder-current-cv-id';
const DEFAULT_THEME: ThemeSettings = {
  accentColor: '#1F6F5C',
  fontSize: 'md',
  spacing: 'normal',
};

export function useCV() {
  const context = useContext(CVContext);
  if (!context) {
    throw new Error('useCV must be used within a CVProvider');
  }
  return context;
}

let idCounter = 0;
function generateId(prefix = 'id'): string {
  idCounter += 1;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${idCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

interface SectionBlueprint {
  type: Exclude<SectionType, 'contact'>;
  title: string;
  data: any;
  initial?: boolean;
}

const SECTION_BLUEPRINTS: SectionBlueprint[] = [
  { type: 'summary', title: 'Professional Summary', data: { content: '' }, initial: true },
  { type: 'experience', title: 'Experience', data: { items: [] }, initial: true },
  { type: 'education', title: 'Education', data: { items: [] }, initial: true },
  { type: 'skills', title: 'Skills', data: { items: [] }, initial: true },
  { type: 'projects', title: 'Projects', data: { items: [] }, initial: true },
  { type: 'certifications', title: 'Certifications', data: { items: [] } },
  { type: 'languages', title: 'Languages', data: { items: [] } },
  { type: 'hobbies', title: 'Hobbies & Interests', data: { items: [] } },
];

export const SECTION_LIBRARY = SECTION_BLUEPRINTS.map(({ type, title }) => ({ type, title }));

export function createSectionByType(type: SectionType, order: number, id?: string): CVSection {
  if (type === 'contact') {
    return {
      id: id || 'contact',
      type: 'contact',
      title: 'Contact Information',
      visible: true,
      order,
      data: {
        fullName: '',
        email: '',
        phone: '',
        location: '',
        website: '',
        linkedin: '',
        github: '',
      },
    };
  }

  const blueprint = SECTION_BLUEPRINTS.find((b) => b.type === type) ?? SECTION_BLUEPRINTS[0];
  const stableInitialIds = ['summary', 'experience', 'education', 'skills', 'projects'];
  const sectionId =
    id || (blueprint.initial && stableInitialIds.includes(type) ? type : generateId(type));

  return {
    id: sectionId,
    type,
    title: blueprint.title,
    visible: true,
    order,
    data: JSON.parse(JSON.stringify(blueprint.data)),
  };
}

const createDefaultCV = (templateId = 'minimal'): CVData => {
  const now = new Date().toISOString();
  const sections: CVSection[] = [createSectionByType('contact', 0)];

  SECTION_BLUEPRINTS.filter((b) => b.initial).forEach((blueprint) => {
    sections.push(createSectionByType(blueprint.type, sections.length));
  });

  return {
    id: generateId('cv'),
    title: 'Untitled Resume',
    templateId,
    themeSettings: { ...DEFAULT_THEME },
    sections,
    createdAt: now,
    updatedAt: now,
  };
};

function normalizeCV(cv: CVData): CVData {
  const sections = Array.isArray(cv.sections) && cv.sections.length > 0
    ? cv.sections.map((section, index) => ({
        ...section,
        visible: section.visible !== false,
        order: typeof section.order === 'number' ? section.order : index,
      }))
    : createDefaultCV(cv.templateId).sections;

  return {
    ...cv,
    sections,
    templateId: cv.templateId || 'minimal',
    themeSettings: { ...DEFAULT_THEME, ...(cv.themeSettings || {}) },
  };
}

export function CVProvider({ children }: { children: React.ReactNode }) {
  const [cvs, setCVs] = useLocalStorage<CVData[]>('cv-builder-cvs', []);
  const [currentCV, setCurrentCVState] = useState<CVData | null>(null);

  const setCurrentCV = useCallback((cv: CVData | null) => {
    setCurrentCVState(cv);
    try {
      if (cv) {
        localStorage.setItem(CURRENT_CV_KEY, cv.id);
      } else {
        localStorage.removeItem(CURRENT_CV_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Normalize stored data once and restore the last opened CV after a reload.
  useEffect(() => {
    const normalized = cvs.map(normalizeCV);
    const changed = normalized.some((cv, i) => cv !== cvs[i] && JSON.stringify(cv) !== JSON.stringify(cvs[i]));
    if (changed) {
      setCVs(normalized);
    }
    try {
      const savedId = localStorage.getItem(CURRENT_CV_KEY);
      const match = (changed ? normalized : cvs).find((cv) => cv.id === savedId);
      if (match) {
        setCurrentCVState(match);
      }
    } catch {
      // Ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createCV = (templateId = 'minimal', options?: { sample?: boolean }) => {
    const newCV = options?.sample ? createSampleCV(templateId) : createDefaultCV(templateId);
    newCV.id = generateId('cv');
    setCVs((prev) => [...prev, newCV]);
    setCurrentCV(newCV);
    return newCV;
  };

  const importCV = (cv: CVData) => {
    const now = new Date().toISOString();
    const imported: CVData = normalizeCV({
      ...cv,
      id: generateId('cv'),
      createdAt: now,
      updatedAt: now,
    });
    setCVs((prev) => [...prev, imported]);
    setCurrentCV(imported);
    return imported;
  };

  const updateCV = (updatedCV: CVData) => {
    const updated = { ...updatedCV, updatedAt: new Date().toISOString() };
    setCVs((prev) => prev.map((cv) => (cv.id === updated.id ? updated : cv)));
    setCurrentCVState((prev) => (prev?.id === updated.id ? updated : prev));
  };

  const deleteCV = (id: string) => {
    setCVs((prev) => prev.filter((cv) => cv.id !== id));
    setCurrentCVState((prev) => {
      if (prev?.id === id) {
        try {
          localStorage.removeItem(CURRENT_CV_KEY);
        } catch {
          // Ignore storage errors
        }
        return null;
      }
      return prev;
    });
  };

  const duplicateCV = (id: string) => {
    const cv = cvs.find((item) => item.id === id);
    if (!cv) return;
    const now = new Date().toISOString();
    const duplicate: CVData = {
      ...JSON.parse(JSON.stringify(cv)),
      id: generateId('cv'),
      title: `${cv.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    duplicate.sections = duplicate.sections.map((section) => ({
      ...section,
      id: generateId(section.type),
    }));
    setCVs((prev) => [...prev, duplicate]);
  };

  const updateSection = (sectionId: string, data: any) => {
    if (!currentCV) return;
    const updatedSections = currentCV.sections.map((section) =>
      section.id === sectionId ? { ...section, data } : section
    );
    updateCV({ ...currentCV, sections: updatedSections });
  };

  const updateSectionTitle = (sectionId: string, title: string) => {
    if (!currentCV) return;
    const updatedSections = currentCV.sections.map((section) =>
      section.id === sectionId ? { ...section, title } : section
    );
    updateCV({ ...currentCV, sections: updatedSections });
  };

  const toggleSectionVisibility = (sectionId: string) => {
    if (!currentCV) return;
    const updatedSections = currentCV.sections.map((section) =>
      section.id === sectionId ? { ...section, visible: !section.visible } : section
    );
    updateCV({ ...currentCV, sections: updatedSections });
  };

  const addSection = (type: SectionType): string | null => {
    if (!currentCV) return null;
    if (type !== 'hobbies' && currentCV.sections.some((section) => section.type === type)) {
      return null;
    }
    const order = currentCV.sections.reduce((max, s) => Math.max(max, s.order), -1) + 1;
    const newSection = createSectionByType(type, order);
    updateCV({ ...currentCV, sections: [...currentCV.sections, newSection] });
    return newSection.id;
  };

  const removeSection = (sectionId: string) => {
    if (!currentCV) return;
    if (sectionId === 'contact') return;
    updateCV({
      ...currentCV,
      sections: currentCV.sections.filter((section) => section.id !== sectionId),
    });
  };

  const reorderSections = (sections: CVSection[]) => {
    if (!currentCV) return;
    updateCV({ ...currentCV, sections });
  };

  const updateTheme = (theme: Partial<ThemeSettings>) => {
    if (!currentCV) return;
    updateCV({
      ...currentCV,
      themeSettings: { ...currentCV.themeSettings, ...theme },
    });
  };

  const setTemplate = (templateId: string) => {
    if (!currentCV) return;
    updateCV({ ...currentCV, templateId });
  };

  return (
    <CVContext.Provider
      value={{
        cvs,
        currentCV,
        setCurrentCV,
        createCV,
        importCV,
        updateCV,
        deleteCV,
        duplicateCV,
        updateSection,
        updateSectionTitle,
        toggleSectionVisibility,
        addSection,
        removeSection,
        reorderSections,
        updateTheme,
        setTemplate,
      }}
    >
      {children}
    </CVContext.Provider>
  );
}
