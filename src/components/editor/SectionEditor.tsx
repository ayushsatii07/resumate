import { useEffect, useState } from 'react';
import { GripVertical, Eye, EyeOff, ChevronDown, ChevronUp, Trash2, Check } from 'lucide-react';
import type { CVSection } from '../../types';
import { Button } from '../ui/Button';
import { ContactSection } from './sections/ContactSection';
import { SummarySection } from './sections/SummarySection';
import { ExperienceSection } from './sections/ExperienceSection';
import { EducationSection } from './sections/EducationSection';
import { SkillsSection } from './sections/SkillsSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { CertificationsSection } from './sections/CertificationsSection';
import { LanguagesSection } from './sections/LanguagesSection';
import { HobbiesSection } from './sections/HobbiesSection';

interface SectionEditorProps {
  section: CVSection;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onToggleVisibility: () => void;
  onUpdateData: (data: any) => void;
  onRename?: (title: string) => void;
  onDelete?: () => void;
  dragHandleProps?: any;
}

export function SectionEditor({
  section,
  isExpanded,
  onToggleExpanded,
  onToggleVisibility,
  onUpdateData,
  onRename,
  onDelete,
  dragHandleProps,
}: SectionEditorProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(section.title);

  useEffect(() => {
    setTitleDraft(section.title);
  }, [section.title]);

  const commitTitle = () => {
    const next = titleDraft.trim();
    if (next && next !== section.title && onRename) {
      onRename(next);
    } else {
      setTitleDraft(section.title);
    }
    setEditingTitle(false);
  };

  const renderSectionContent = () => {
    switch (section.type) {
      case 'contact':
        return <ContactSection data={section.data} onUpdate={onUpdateData} />;
      case 'summary':
        return <SummarySection data={section.data} onUpdate={onUpdateData} />;
      case 'experience':
        return <ExperienceSection data={section.data} onUpdate={onUpdateData} />;
      case 'education':
        return <EducationSection data={section.data} onUpdate={onUpdateData} />;
      case 'skills':
        return <SkillsSection data={section.data} onUpdate={onUpdateData} />;
      case 'projects':
        return <ProjectsSection data={section.data} onUpdate={onUpdateData} />;
      case 'certifications':
        return <CertificationsSection data={section.data} onUpdate={onUpdateData} />;
      case 'languages':
        return <LanguagesSection data={section.data} onUpdate={onUpdateData} />;
      case 'hobbies':
        return <HobbiesSection data={section.data} onUpdate={onUpdateData} />;
      default:
        return <div className="p-4 text-gray-400">Section type not implemented</div>;
    }
  };

  return (
    <div
      className={`bg-gray-800 border rounded-xl overflow-hidden transition-colors shadow-sm ${
        section.visible ? 'border-gray-700' : 'border-gray-700 opacity-60'
      }`}
    >
      <div className="flex items-center justify-between gap-2 p-3.5 bg-gray-900/70">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            {...dragHandleProps}
            className="text-gray-500 hover:text-gray-300 cursor-grab active:cursor-grabbing flex-shrink-0"
            aria-label="Drag to reorder section"
          >
            <GripVertical className="w-5 h-5" />
          </button>

          {editingTitle ? (
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <input
                autoFocus
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTitle();
                  if (e.key === 'Escape') {
                    setTitleDraft(section.title);
                    setEditingTitle(false);
                  }
                }}
                className="flex-1 min-w-0 px-2 py-1 bg-gray-900 border border-brand-500/50 rounded-md text-sm font-semibold text-gray-100 focus:outline-none"
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={commitTitle}
                className="text-green-400 hover:text-green-300 p-1"
                aria-label="Save section title"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onRename && setEditingTitle(true)}
              className={`text-left text-base font-semibold truncate ${
                section.visible ? 'text-gray-100' : 'text-gray-400 line-through'
              } ${onRename ? 'hover:text-brand-300 cursor-text' : 'cursor-default'}`}
              title={onRename ? 'Click to rename' : section.title}
            >
              {section.title}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggleVisibility}
            className="p-2"
            aria-label={section.visible ? 'Hide section' : 'Show section'}
            title={section.visible ? 'Hide section' : 'Show section'}
          >
            {section.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </Button>
          {onDelete && section.type !== 'contact' && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="p-2 text-red-400 hover:text-red-300"
              aria-label="Delete section"
              title="Delete section"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggleExpanded}
            className="p-2"
            aria-label={isExpanded ? 'Collapse section' : 'Expand section'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-gray-700/50">{renderSectionContent()}</div>
      )}
    </div>
  );
}
