import React, { useRef, useState } from 'react';
import { Upload, FileText, AlertCircle, Key, Sparkles, X } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { TemplateCard } from './TemplateCard';
import { TEMPLATES } from '../../data/templates';
import { aiService } from '../../services/aiService';
import {
  isTextFile,
  parseResumeTextOffline,
  parseResumeWithAI,
} from '../../services/resumeImportService';
import type { CVData, Template } from '../../types';

interface ImportResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImported: (cv: CVData) => void;
  onOpenApiKey: () => void;
}

const ACCEPTED_FILES = '.pdf,.txt,.md,.markdown,.png,.jpg,.jpeg,.webp';

export function ImportResumeModal({
  isOpen,
  onClose,
  onImported,
  onOpenApiKey,
}: ImportResumeModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template>(TEMPLATES[0]);
  const [isConverting, setIsConverting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasApiKey = aiService.hasApiKey();

  const resetAndClose = () => {
    setError('');
    setSelectedFile(null);
    setPastedText('');
    setIsConverting(false);
    setIsDragging(false);
    onClose();
  };

  const handleFile = (file: File | null) => {
    setError('');
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('File is too large. Please upload a file under 10 MB.');
      return;
    }
    setSelectedFile(file);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    handleFile(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    handleFile(file);
  };

  const handleConvert = async () => {
    setError('');

    if (!selectedFile && !pastedText.trim()) {
      setError('Upload your old resume (PDF, image, or text) or paste its text below.');
      return;
    }

    const fileIsBinary = selectedFile && !isTextFile(selectedFile);

    if (fileIsBinary && !hasApiKey) {
      setError(
        'PDF and image imports use Google Gemini to read the layout accurately. Add a free Gemini API key, or copy and paste the text from your resume below.'
      );
      return;
    }

    setIsConverting(true);

    try {
      let textToParse = pastedText.trim();
      if (selectedFile && isTextFile(selectedFile)) {
        textToParse = await selectedFile.text();
      }

      let importedCV: CVData;
      if (hasApiKey) {
        importedCV = await parseResumeWithAI({
          text: fileIsBinary ? undefined : textToParse,
          file: fileIsBinary ? selectedFile : null,
          templateId: selectedTemplate.id,
          accentColor: selectedTemplate.accent,
        });
      } else {
        importedCV = parseResumeTextOffline(
          textToParse,
          selectedTemplate.id,
          selectedTemplate.accent
        );
      }

      onImported(importedCV);
      resetAndClose();
    } catch (err: any) {
      setError(err?.message || 'Could not convert this resume. Try again or paste the text directly.');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title="Import Old Resume"
      maxWidth="2xl"
    >
      <div className="space-y-5">
        <p className="text-sm text-gray-400">
          Upload an old resume or paste its text, pick a layout, and we&apos;ll convert it
          into an editable ResuMate draft you can tweak and export.
        </p>

        {/* Parser mode banner */}
        <div
          className={`flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-xs border ${
            hasApiKey
              ? 'bg-brand-50 border-brand-100 text-brand-700'
              : 'bg-gray-900 border-gray-700 text-gray-400'
          }`}
        >
          <span className="flex items-center gap-2">
            {hasApiKey ? (
              <>
                <Sparkles className="w-4 h-4 text-brand-500 flex-shrink-0" />
                <span>AI import active — PDF, image, and text files parsed cleanly.</span>
              </>
            ) : (
              <>
                <Key className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <span>
                  Offline mode parses pasted/text resumes. Add a free Gemini key for PDF/image import.
                </span>
              </>
            )}
          </span>
          <button
            type="button"
            onClick={onOpenApiKey}
            className="font-medium text-brand-500 hover:text-brand-600 underline underline-offset-2 whitespace-nowrap"
          >
            {hasApiKey ? 'Change key' : 'Set API Key'}
          </button>
        </div>

        {/* File dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
            isDragging
              ? 'border-brand-500 bg-brand-50'
              : 'border-gray-600 bg-gray-900 hover:border-brand-500'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_FILES}
            onChange={handleFileChange}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex items-center justify-center gap-3 text-sm text-gray-100">
              <FileText className="w-5 h-5 text-brand-500 flex-shrink-0" />
              <span className="font-medium truncate max-w-xs">{selectedFile.name}</span>
              <span className="text-xs text-gray-500">
                ({(selectedFile.size / 1024).toFixed(0)} KB)
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-gray-100"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Upload className="w-6 h-6 text-brand-500 mx-auto" />
              <p className="text-sm font-medium text-gray-100">
                Drop your old resume here or click to browse
              </p>
              <p className="text-xs text-gray-500">
                Supports PDF, PNG, JPG, TXT, or Markdown (max 10 MB)
              </p>
            </div>
          )}
        </div>

        {/* Paste text alternative */}
        <div>
          <label
            htmlFor="import-resume-text"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            Or paste your resume text
          </label>
          <textarea
            id="import-resume-text"
            rows={4}
            value={pastedText}
            onChange={(e) => {
              setPastedText(e.target.value);
              if (error) setError('');
            }}
            placeholder="Paste your existing resume content here..."
            className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-y"
          />
        </div>

        {/* Target template picker */}
        <div>
          <p className="text-sm font-medium text-gray-300 mb-2">
            Convert into this format
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TEMPLATES.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                isSelected={selectedTemplate.id === template.id}
                onSelect={setSelectedTemplate}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-3 pt-4 border-t border-gray-700">
          <Button variant="ghost" onClick={resetAndClose} disabled={isConverting}>
            Cancel
          </Button>
          <Button
            onClick={handleConvert}
            disabled={isConverting || (!selectedFile && !pastedText.trim())}
            className="w-full sm:w-auto"
          >
            {isConverting ? 'Converting...' : `Convert to ${selectedTemplate.name}`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
