import { useMemo, useState } from 'react';
import { Plus, Search, Grid, List, FileText, Target, Clock, Layers, Upload } from 'lucide-react';
import { useCV } from '../contexts/CVContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { CVCard } from '../components/dashboard/CVCard';
import { TemplateCard } from '../components/dashboard/TemplateCard';
import { ImportResumeModal } from '../components/dashboard/ImportResumeModal';
import { APIKeyModal } from '../components/ai/APIKeyModal';
import { Modal } from '../components/ui/Modal';
import { TEMPLATES } from '../data/templates';
import { computeAtsScore } from '../utils/atsScore';
import type { CVData, Template } from '../types';

type SortMode = 'recent' | 'name' | 'score';

export function Dashboard() {
  const navigate = useNavigate();
  const { cvs, createCV, importCV, duplicateCV, deleteCV, setCurrentCV } = useCV();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template>(TEMPLATES[0]);

  const filteredCVs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = cvs.filter((cv) => cv.title.toLowerCase().includes(query));
    return [...list].sort((a, b) => {
      if (sortMode === 'name') return a.title.localeCompare(b.title);
      if (sortMode === 'score') return computeAtsScore(b).score - computeAtsScore(a).score;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [cvs, searchQuery, sortMode]);

  const averageScore = useMemo(() => {
    if (cvs.length === 0) return 0;
    const total = cvs.reduce((sum, cv) => sum + computeAtsScore(cv).score, 0);
    return Math.round(total / cvs.length);
  }, [cvs]);

  const lastUpdated = useMemo(() => {
    if (cvs.length === 0) return '—';
    const latest = cvs.reduce(
      (max, cv) => Math.max(max, new Date(cv.updatedAt).getTime()),
      0
    );
    return new Date(latest).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }, [cvs]);

  const handleCreateCV = (useSample = false) => {
    createCV(selectedTemplate.id, { sample: useSample });
    setShowTemplateModal(false);
    navigate('/editor');
  };

  const handleImportedCV = (cv: CVData) => {
    importCV(cv);
    navigate('/editor');
  };

  const handleEditCV = (cv: CVData) => {
    setCurrentCV(cv);
    navigate('/editor');
  };

  const handlePreviewCV = (cv: CVData) => {
    setCurrentCV(cv);
    navigate('/preview');
  };

  const stats = [
    { label: 'Total resumes', value: cvs.length, icon: <FileText className="w-5 h-5" />, color: 'text-brand-400' },
    { label: 'Average strength', value: cvs.length ? `${averageScore}/100` : '—', icon: <Target className="w-5 h-5" />, color: 'text-green-400' },
    { label: 'Last updated', value: lastUpdated, icon: <Clock className="w-5 h-5" />, color: 'text-sky-400' },
  ];

  return (
    <div className="min-h-screen bg-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-100 mb-1">My Resumes</h1>
            <p className="text-gray-400">Create, review and improve your resumes</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setShowImportModal(true)} size="lg">
              <Upload className="w-4 h-4 mr-2" />
              Import Old Resume
            </Button>
            <Button onClick={() => setShowTemplateModal(true)} size="lg">
              <Plus className="w-5 h-5 mr-2" />
              New Resume
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label} className="!p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0">
                <span className={stat.color}>{stat.icon}</span>
              </div>
              <div>
                <p className="text-xs text-gray-400">{stat.label}</p>
                <p className="text-xl font-bold text-gray-100">{stat.value}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search resumes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
              aria-label="Sort resumes"
            >
              <option value="recent">Most recent</option>
              <option value="name">Name (A–Z)</option>
              <option value="score">Strength score</option>
            </select>

            <div className="flex items-center bg-gray-800/70 border border-gray-700/60 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'grid' ? 'bg-gray-700 text-gray-100' : 'text-gray-400 hover:text-gray-200'
                }`}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list' ? 'bg-gray-700 text-gray-100' : 'text-gray-400 hover:text-gray-200'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* CV list */}
        {filteredCVs.length > 0 ? (
          <div
            className={`grid ${
              viewMode === 'grid'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid-cols-1'
            } gap-5`}
          >
            {filteredCVs.map((cv) => (
              <CVCard
                key={cv.id}
                cv={cv}
                view={viewMode}
                onEdit={handleEditCV}
                onDuplicate={duplicateCV}
                onDelete={deleteCV}
                onPreview={handlePreviewCV}
              />
            ))}
          </div>
        ) : (
          <Card className="text-center py-14">
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-100 mb-2">
              {searchQuery ? 'No resumes found' : 'No resumes yet'}
            </h3>
            <p className="text-gray-400 mb-6">
              {searchQuery
                ? 'Try a different search term.'
                : 'Create your first resume, or start with sample content to see how it works.'}
            </p>
            {!searchQuery && (
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={() => setShowTemplateModal(true)}>
                  <Plus className="w-5 h-5 mr-2" />
                  Create Resume
                </Button>
                <Button variant="secondary" onClick={() => setShowImportModal(true)}>
                  <Upload className="w-4 h-4 mr-2" />
                  Import Old Resume
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSelectedTemplate(TEMPLATES[0]);
                    setShowTemplateModal(true);
                  }}
                >
                  <Layers className="w-4 h-4 mr-2" />
                  Browse templates
                </Button>
              </div>
            )}
          </Card>
        )}
      </div>

      {/* Template selection modal */}
      <Modal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        title="Choose a Template"
        maxWidth="2xl"
      >
        <div className="space-y-6">
          <p className="text-gray-400">
            Pick a starting design. You can change the template, colors and spacing at any time.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TEMPLATES.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                isSelected={selectedTemplate.id === template.id}
                onSelect={setSelectedTemplate}
              />
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-5 border-t border-gray-700">
            <Button variant="ghost" onClick={() => setShowTemplateModal(false)}>
              Cancel
            </Button>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button variant="secondary" onClick={() => handleCreateCV(true)}>
                <FileText className="w-4 h-4 mr-2" />
                Create with sample content
              </Button>
              <Button onClick={() => handleCreateCV(false)}>
                <Plus className="w-4 h-4 mr-2" />
                Create blank resume
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      <ImportResumeModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImported={handleImportedCV}
        onOpenApiKey={() => setShowApiKeyModal(true)}
      />

      <APIKeyModal
        isOpen={showApiKeyModal}
        onClose={() => setShowApiKeyModal(false)}
      />
    </div>
  );
}
