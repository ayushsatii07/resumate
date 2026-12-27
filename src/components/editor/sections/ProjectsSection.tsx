import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';
import type { ProjectItem } from '../../../types';

interface ProjectsSectionData {
  items: ProjectItem[];
}

interface ProjectsSectionProps {
  data: ProjectsSectionData;
  onUpdate: (data: ProjectsSectionData) => void;
}

const createNewProject = (): ProjectItem => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: '',
  description: '',
  technologies: [],
  url: '',
  github: '',
  startDate: '',
  endDate: '',
});

function TechInput({ value, onChange }: { value: string[]; onChange: (tech: string[]) => void }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const parts = draft
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
      .filter((p) => !value.some((v) => v.toLowerCase() === p.toLowerCase()));
    if (parts.length) onChange([...value, ...parts]);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <Input
        label="Technologies"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            add();
          }
        }}
        placeholder="React, TypeScript, Node.js"
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((tech, index) => (
            <span
              key={`${tech}-${index}`}
              className="inline-flex items-center gap-1.5 bg-brand-500/20 text-brand-300 px-2.5 py-1 rounded-full text-xs"
            >
              {tech}
              <button
                type="button"
                onClick={() => onChange(value.filter((t) => t !== tech))}
                className="text-brand-400 hover:text-brand-200"
                aria-label={`Remove ${tech}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <p className="text-xs text-gray-500">Press Enter or comma to add a technology.</p>
    </div>
  );
}

export function ProjectsSection({ data, onUpdate }: ProjectsSectionProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const addProject = () => {
    const newItem = createNewProject();
    onUpdate({ items: [...(data.items || []), newItem] });
    setExpandedItems((prev) => new Set(prev).add(newItem.id));
  };

  const updateProject = (index: number, updates: Partial<ProjectItem>) => {
    const updated = (data.items || []).map((item, i) =>
      i === index ? { ...item, ...updates } : item
    );
    onUpdate({ items: updated });
  };

  const removeProject = (index: number) => {
    onUpdate({ items: (data.items || []).filter((_, i) => i !== index) });
  };

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="p-4 space-y-4">
      {data.items?.map((item, index) => {
        const expanded = expandedItems.has(item.id);
        return (
          <div key={item.id} className="border border-gray-700 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between gap-2 p-3 bg-gray-900/60">
              <button
                type="button"
                onClick={() => toggleExpanded(item.id)}
                className="text-left flex-1 min-w-0"
              >
                <div className="font-medium text-gray-100 truncate">
                  {item.name || 'New Project'}
                </div>
                {item.technologies?.length > 0 && (
                  <div className="text-xs text-gray-400 truncate">
                    {item.technologies.join(', ')}
                  </div>
                )}
              </button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleExpanded(item.id)}
                className="text-xs text-gray-400"
              >
                {expanded ? 'Collapse' : 'Edit'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeProject(index)}
                className="text-red-400 hover:text-red-300 p-2"
                aria-label="Remove project"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {expanded && (
              <div className="p-4 space-y-4 border-t border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Project Name"
                    value={item.name}
                    onChange={(e) => updateProject(index, { name: e.target.value })}
                    placeholder="Portfolio Website"
                  />
                  <Input
                    label="Project URL"
                    value={item.url || ''}
                    onChange={(e) => updateProject(index, { url: e.target.value })}
                    placeholder="myproject.com"
                  />
                  <Input
                    label="GitHub"
                    value={item.github || ''}
                    onChange={(e) => updateProject(index, { github: e.target.value })}
                    placeholder="github.com/username/project"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Start Date"
                      type="month"
                      value={item.startDate}
                      onChange={(e) => updateProject(index, { startDate: e.target.value })}
                    />
                    <Input
                      label="End Date"
                      type="month"
                      value={item.endDate}
                      onChange={(e) => updateProject(index, { endDate: e.target.value })}
                    />
                  </div>
                </div>

                <TechInput
                  value={item.technologies || []}
                  onChange={(technologies) => updateProject(index, { technologies })}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={item.description}
                    onChange={(e) => updateProject(index, { description: e.target.value })}
                    placeholder="What did you build, what problem did it solve, and what was the result?"
                    className="w-full h-24 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}

      <Button type="button" onClick={addProject} variant="ghost" className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Add Project
      </Button>
    </div>
  );
}
