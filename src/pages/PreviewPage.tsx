import { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Share2,
  Edit3,
  ZoomIn,
  ZoomOut,
  FileText,
  FileDown,
  Check,
  Loader2,
  ChevronDown,
  Target,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCV } from '../contexts/CVContext';
import { Button } from '../components/ui/Button';
import { CVPreview } from '../components/preview/CVPreview';
import { ScaledCVPreview } from '../components/preview/ScaledCVPreview';
import { AtsScorePanel } from '../components/ats/AtsScorePanel';
import { getTemplate } from '../data/templates';
import {
  buildPlainText,
  exportToPDF,
  exportToPDFRaster,
  exportToText,
  exportToWord,
} from '../services/exportService';

export function PreviewPage() {
  const navigate = useNavigate();
  const { currentCV } = useCV();
  const [zoom, setZoom] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [showFormats, setShowFormats] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleExportPDF = async () => {
    if (!currentCV || exporting) return;
    setExporting(true);
    setError('');
    setShowFormats(false);
    try {
      await exportToPDF(currentCV, 'cv-export');
    } catch (err: any) {
      console.error('Error generating PDF:', err);
      setError(err?.message || 'Could not generate the PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportPDFRaster = async () => {
    if (!currentCV || exporting) return;
    setExporting(true);
    setError('');
    setShowFormats(false);
    try {
      await exportToPDFRaster(currentCV, 'cv-export');
    } catch (err: any) {
      console.error('Error generating HD image PDF:', err);
      setError(err?.message || 'Could not generate the PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    if (!currentCV) return;
    const text = buildPlainText(currentCV);
    try {
      if (navigator.share) {
        await navigator.share({ title: currentCV.title, text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // User canceled share or clipboard is unavailable
    }
  };

  if (!currentCV) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">No resume selected for preview</p>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  const template = getTemplate(currentCV.templateId);

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-gray-900 border-b border-gray-700">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" onClick={() => navigate('/dashboard')} className="p-2 flex-shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-gray-100 truncate">
                {currentCV.title}
              </h1>
              <p className="text-xs text-gray-400">
                {template.name} template · Preview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button variant="ghost" onClick={() => navigate('/editor')} className="hidden sm:inline-flex">
              <Edit3 className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button variant="ghost" onClick={handleShare} className="p-2 sm:px-3 sm:py-2" title="Share resume text">
              {copied ? <Check className="w-5 h-5 text-green-400" /> : <Share2 className="w-5 h-5" />}
            </Button>

            <div className="relative">
              <div className="flex items-center gap-1">
                <Button onClick={handleExportPDF} disabled={exporting} className="px-3 sm:px-4">
                  {exporting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  <span className="hidden sm:inline">{exporting ? 'Generating...' : 'Download PDF'}</span>
                  <span className="sm:hidden">PDF</span>
                </Button>
                <button
                  type="button"
                  onClick={() => setShowFormats((v) => !v)}
                  disabled={exporting}
                  className="h-full px-2 py-2.5 bg-brand-500 hover:bg-brand-600 rounded-lg text-white transition-colors disabled:opacity-50"
                  aria-label="More export formats"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {showFormats && (
                <>
                  <button
                    type="button"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setShowFormats(false)}
                    aria-label="Close export menu"
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-gray-800 border border-gray-700 rounded-xl shadow-xl py-1.5 z-20">
                    <button
                      type="button"
                      onClick={handleExportPDFRaster}
                      className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-gray-700 flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      PDF (Direct HD download)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportToWord(currentCV);
                        setShowFormats(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-gray-700 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Word (.doc)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportToText(currentCV);
                        setShowFormats(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-gray-700 flex items-center gap-2"
                    >
                      <FileDown className="w-4 h-4" />
                      Plain text (.txt)
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        {error && <div className="max-w-[1400px] mx-auto px-4 pb-2 text-xs text-red-400">{error}</div>}
      </div>

      {/* Content */}
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6">
        <div className="min-w-0 lg:flex lg:flex-col lg:h-[calc(100vh-7.5rem)]">
          {/* Zoom bar */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500">A4 preview · {currentCV.sections.filter((s) => s.visible).length} visible sections</p>
            <div className="flex items-center gap-1 bg-gray-800/70 border border-gray-700/60 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.6, Math.round((z - 0.1) * 10) / 10))}
                className="p-1.5 rounded-md text-gray-400 hover:text-gray-100 hover:bg-gray-700"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs text-gray-300 w-10 text-center">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.4, Math.round((z + 0.1) * 10) / 10))}
                className="p-1.5 rounded-md text-gray-400 hover:text-gray-100 hover:bg-gray-700"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-gray-950 border border-gray-700 rounded-2xl p-3 sm:p-6 overflow-auto lg:flex-1 lg:min-h-0">
            <div className="mx-auto">
              <ScaledCVPreview cv={currentCV} zoom={zoom} />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-4 h-4 text-brand-400" />
              <h2 className="text-sm font-semibold text-gray-100">Resume strength</h2>
            </div>
            <AtsScorePanel cv={currentCV} />
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-2.5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-100 mb-3">Export tips</h2>
            <p className="text-xs text-gray-400">
              <strong className="text-gray-200">Download PDF</strong> opens the print dialog — pick{' '}
              <strong className="text-gray-200">Save as PDF</strong> (with Background graphics on) for
              razor-sharp, selectable, ATS-ready text.
            </p>
            <Button variant="secondary" size="sm" onClick={() => navigate('/editor')} className="w-full mt-2">
              <Edit3 className="w-4 h-4 mr-2" />
              Back to editor
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/ai-assistant')}
              className="w-full"
            >
              Open writing assistant
            </Button>
          </div>
        </aside>
      </div>

      {/* Off-screen full-size surface for PDF export */}
      <div className="fixed left-[-10000px] top-0 pointer-events-none" aria-hidden="true">
        <CVPreview cv={currentCV} id="cv-export" />
      </div>
    </div>
  );
}
