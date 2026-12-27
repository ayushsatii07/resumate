import React, { useCallback, useMemo, useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Download,
  Eye,
  ArrowLeft,
  Plus,
  ZoomIn,
  ZoomOut,
  Palette,
  Target,
  FileText,
  Loader2,
  Check,
} from 'lucide-react';
import { useCV } from '../../contexts/CVContext';
import { SECTION_LIBRARY } from '../../contexts/CVContext';
import { SectionEditor } from './SectionEditor';
import { DesignPanel } from './DesignPanel';
import { AtsScorePanel } from '../ats/AtsScorePanel';
import { CVPreview } from '../preview/CVPreview';
import { ScaledCVPreview } from '../preview/ScaledCVPreview';
import { Button } from '../ui/Button';
import { useNavigate } from 'react-router-dom';
import type { CVSection, SectionType } from '../../types';
import { exportToPDF } from '../../services/exportService';

interface SortableSectionProps {
  section: CVSection;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onToggleVisibility: () => void;
  onUpdateData: (data: any) => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}

function SortableSection({
  section,
  isExpanded,
  onToggleExpanded,
  onToggleVisibility,
  onUpdateData,
  onRename,
  onDelete,
}: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <SectionEditor
        section={section}
        isExpanded={isExpanded}
        onToggleExpanded={onToggleExpanded}
        onToggleVisibility={onToggleVisibility}
        onUpdateData={onUpdateData}
        onRename={onRename}
        onDelete={onDelete}
        dragHandleProps={listeners}
      />
    </div>
  );
}

type PanelTab = 'preview' | 'design' | 'score';

const PANEL_TABS: { id: PanelTab; label: string; icon: React.ReactNode }[] = [
  { id: 'preview', label: 'Preview', icon: <Eye className="w-4 h-4" /> },
  { id: 'design', label: 'Design', icon: <Palette className="w-4 h-4" /> },
  { id: 'score', label: 'Score', icon: <Target className="w-4 h-4" /> },
];

export function CVEditor() {
  const navigate = useNavigate();
  const {
    currentCV,
    updateCV,
    reorderSections,
    updateSection,
    updateSectionTitle,
    toggleSectionVisibility,
    addSection,
    removeSection,
  } = useCV();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['contact']));
  const [activeTab, setActiveTab] = useState<PanelTab>('preview');
  const [mobilePanel, setMobilePanel] = useState<'edit' | PanelTab>('edit');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedSections = useMemo(
    () => (currentCV ? [...currentCV.sections].sort((a, b) => a.order - b.order) : []),
    [currentCV]
  );

  const availableSectionTypes = useMemo(() => {
    if (!currentCV) return [];
    const existing = new Set(currentCV.sections.map((s) => s.type));
    return SECTION_LIBRARY.filter((item) => item.type === 'hobbies' || !existing.has(item.type));
  }, [currentCV]);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;

      if (over && active.id !== over.id && currentCV) {
        const ordered = [...currentCV.sections].sort((a, b) => a.order - b.order);
        const oldIndex = ordered.findIndex((section) => section.id === active.id);
        const newIndex = ordered.findIndex((section) => section.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const newSections = arrayMove(ordered, oldIndex, newIndex).map((section, index) => ({
          ...section,
          order: index,
        }));
        reorderSections(newSections);
      }
    },
    [currentCV, reorderSections]
  );

  const toggleExpanded = (sectionId: string) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) newSet.delete(sectionId);
      else newSet.add(sectionId);
      return newSet;
    });
  };

  const handleAddSection = (type: SectionType) => {
    const addedId = addSection(type);
    if (addedId) {
      setExpandedSections((prev) => new Set(prev).add(addedId));
    }
    setShowAddMenu(false);
  };

  const handleDeleteSection = (section: CVSection) => {
    if (window.confirm(`Delete the "${section.title}" section?`)) {
      removeSection(section.id);
    }
  };

  const handleExportPDF = async () => {
    if (!currentCV || exporting) return;
    setExporting(true);
    setExportError('');
    try {
      await exportToPDF(currentCV, 'cv-export');
    } catch (error: any) {
      console.error('Error generating PDF:', error);
      setExportError(error?.message || 'Could not export PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  if (!currentCV) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">No resume selected</p>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  const tabSwitcher = (
    active: 'edit' | PanelTab,
    onChange: (tab: 'edit' | PanelTab) => void
  ) => (
    <div className="grid grid-cols-4 gap-1 p-1 bg-gray-800/70 rounded-xl border border-gray-700/60">
      {[
        { id: 'edit' as const, label: 'Edit', icon: <FileText className="w-4 h-4" /> },
        ...PANEL_TABS,
      ].map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-sm font-medium transition-colors ${
            active === tab.id ? 'bg-gray-700 text-gray-100' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );

  const renderPanel = (tab: PanelTab) => {
    if (tab === 'design') {
      return (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-sm">
          <DesignPanel />
        </div>
      );
    }
    if (tab === 'score') {
      return (
        <div className="space-y-4">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-sm">
            <AtsScorePanel cv={currentCV} />
          </div>
          <div className="bg-brand-500/10 border border-brand-500/25 rounded-xl p-4">
            <p className="text-sm text-brand-200 font-medium mb-1">Need a second pair of eyes?</p>
            <p className="text-xs text-gray-400 mb-3">
              The writing assistant can tighten your summary, rewrite a bullet or help draft a cover letter.
            </p>
            <Button size="sm" variant="secondary" onClick={() => navigate('/ai-assistant')}>
              Open writing assistant
            </Button>
          </div>
        </div>
      );
    }
    return (
      <div className="bg-gray-950 border border-gray-700 rounded-xl p-3">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-medium text-gray-400">Live Preview</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Math.round((z - 0.1) * 10) / 10))}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-100 hover:bg-gray-700"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs text-gray-400 w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, Math.round((z + 0.1) * 10) / 10))}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-100 hover:bg-gray-700"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="max-h-[calc(100vh-220px)] overflow-auto rounded-lg">
          <ScaledCVPreview cv={currentCV} zoom={zoom} />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Editor top bar */}
      <div className="sticky top-0 z-30 bg-gray-900 border-b border-gray-700">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" onClick={() => navigate('/dashboard')} className="p-2 flex-shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="min-w-0">
              <input
                type="text"
                value={currentCV.title}
                onChange={(e) => updateCV({ ...currentCV, title: e.target.value })}
                className="w-full max-w-[260px] text-base sm:text-lg font-semibold bg-transparent text-gray-100 border border-transparent hover:border-gray-700 focus:border-brand-500 focus:bg-gray-800 outline-none px-2 py-0.5 rounded-lg transition-colors"
                aria-label="Resume title"
              />
              <p className="text-xs text-gray-500 px-2 flex items-center gap-1">
                <Check className="w-3 h-3 text-green-400" />
                Auto-saved · {new Date(currentCV.updatedAt).toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              onClick={() => navigate('/preview')}
              className="hidden sm:inline-flex"
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button onClick={handleExportPDF} disabled={exporting} className="px-3 sm:px-4">
              {exporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              <span className="hidden sm:inline">{exporting ? 'Exporting...' : 'Export PDF'}</span>
              <span className="sm:hidden">PDF</span>
            </Button>
          </div>
        </div>
        {exportError && (
          <div className="px-4 pb-2 text-xs text-red-400">{exportError}</div>
        )}
      </div>

      {/* Mobile tabs */}
      <div className="lg:hidden px-4 pt-4">{tabSwitcher(mobilePanel, setMobilePanel)}</div>

      <div className="lg:grid lg:grid-cols-2 lg:h-[calc(100vh-65px)]">
        {/* Editor pane */}
        <div
          className={`p-4 sm:p-6 space-y-4 overflow-y-auto lg:h-full ${
            mobilePanel === 'edit' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-gray-300">Sections</h2>
              <p className="text-xs text-gray-500">Drag the handle to reorder. Click a title to rename.</p>
            </div>
            <div className="relative">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShowAddMenu((v) => !v)}
                disabled={availableSectionTypes.length === 0}
                className="gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add section
              </Button>
              {showAddMenu && (
                <>
                  <button
                    type="button"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setShowAddMenu(false)}
                    aria-label="Close section menu"
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-gray-800 border border-gray-700 rounded-xl shadow-xl p-1.5 z-20">
                    {availableSectionTypes.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => handleAddSection(item.type)}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-700 flex items-center justify-between"
                      >
                        {item.title}
                        <Plus className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sortedSections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {sortedSections.map((section) => (
                  <SortableSection
                    key={section.id}
                    section={section}
                    isExpanded={expandedSections.has(section.id)}
                    onToggleExpanded={() => toggleExpanded(section.id)}
                    onToggleVisibility={() => toggleSectionVisibility(section.id)}
                    onUpdateData={(data) => updateSection(section.id, data)}
                    onRename={(title) => updateSectionTitle(section.id, title)}
                    onDelete={() => handleDeleteSection(section)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        {/* Desktop side pane */}
        <div className="hidden lg:flex flex-col h-full border-l border-gray-700/60 bg-gray-900/40 overflow-hidden">
          <div className="p-4 pb-3 border-b border-gray-800">
            <div className="grid grid-cols-3 gap-1 p-1 bg-gray-800/70 rounded-xl border border-gray-700/60">
              {PANEL_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id ? 'bg-gray-700 text-gray-100' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{renderPanel(activeTab)}</div>
        </div>

        {/* Mobile side panel */}
        {mobilePanel !== 'edit' && (
          <div className="p-4 pt-3 lg:hidden">{renderPanel(mobilePanel)}</div>
        )}
      </div>

      {/* Off-screen full-size surface for PDF export */}
      <div className="fixed left-[-10000px] top-0 pointer-events-none" aria-hidden="true">
        <CVPreview cv={currentCV} id="cv-export" />
      </div>
    </div>
  );
}
