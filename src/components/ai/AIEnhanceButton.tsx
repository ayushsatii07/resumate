import { useState } from 'react';
import { PenLine, Copy, Check, RefreshCw, KeyRound, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { aiService } from '../../services/aiService';
import { useCV } from '../../contexts/CVContext';

interface AIEnhanceButtonProps {
  sectionType: string;
  content: string;
  onApply: (text: string) => void;
  label?: string;
  className?: string;
}

export function AIEnhanceButton({
  sectionType,
  content,
  onApply,
  label = 'Polish text',
  className = '',
}: AIEnhanceButtonProps) {
  const navigate = useNavigate();
  const { currentCV } = useCV();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [needsKey, setNeedsKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const run = async () => {
    if (!content.trim()) {
      setError('Write a draft first, then let AI improve it.');
      setNeedsKey(false);
      setOpen(true);
      return;
    }
    if (!aiService.hasApiKey()) {
      setNeedsKey(true);
      setError('');
      setOpen(true);
      return;
    }

    setOpen(true);
    setLoading(true);
    setError('');
    setNeedsKey(false);
    setResult('');

    try {
      const improved = await aiService.improveSection(currentCV, sectionType, content);
      setResult(improved);
    } catch (err: any) {
      setError(err?.message || 'Could not get a suggestion. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const apply = () => {
    onApply(result);
    setOpen(false);
    setResult('');
  };

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={run}
        className={`gap-1.5 ${className}`}
      >
        <PenLine className="w-3.5 h-3.5 text-brand-400" />
        {label}
      </Button>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Polish suggestion" maxWidth="xl">
        {needsKey ? (
          <div className="space-y-5 text-center py-2">
            <div className="w-12 h-12 mx-auto rounded-full bg-brand-500/15 flex items-center justify-center">
              <KeyRound className="w-6 h-6 text-brand-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-100">Add a Google Gemini key first</h3>
              <p className="text-sm text-gray-400 mt-1">
                Writing help uses the Google Gemini API. You can set a key on the assistant page.
              </p>
            </div>
            <div className="flex justify-center gap-3">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Not now
              </Button>
              <Button
                onClick={() => {
                  setOpen(false);
                  navigate('/ai-assistant');
                }}
              >
                Open assistant
              </Button>
            </div>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center gap-3 py-10 text-gray-400">
            <Loader2 className="w-7 h-7 animate-spin text-brand-400" />
            <p className="text-sm">Writing a stronger version...</p>
          </div>
        ) : error ? (
          <div className="space-y-4">
            <p className="text-sm text-red-400 bg-red-900/20 border border-red-500/30 rounded-lg p-3">{error}</p>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Close
              </Button>
              <Button onClick={run}>Try again</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500 mb-2">Original</p>
              <p className="text-sm text-gray-400 bg-gray-900 border border-gray-700 rounded-lg p-3 max-h-28 overflow-y-auto whitespace-pre-line">
                {content}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-brand-400 mb-2">Suggested version</p>
              <div className="text-sm text-gray-100 bg-gray-800 border border-brand-500/30 rounded-lg p-3 max-h-64 overflow-y-auto whitespace-pre-line">
                {result}
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={run} className="gap-1.5">
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </Button>
              <Button variant="secondary" onClick={copyResult} className="gap-1.5">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button onClick={apply}>Use this version</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
