import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Key, Eye, EyeOff, Check, AlertCircle, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { aiService } from '../../services/aiService';

interface APIKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function APIKeyModal({ isOpen, onClose }: APIKeyModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setApiKey(aiService.getApiKey() || '');
      setValidationStatus('idle');
      setErrorMessage('');
      setShowKey(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSave = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setValidationStatus('error');
      setErrorMessage('Please enter your Google Gemini API key.');
      return;
    }

    setIsValidating(true);
    setValidationStatus('idle');

    try {
      await aiService.validateApiKey(trimmed);
      aiService.setApiKey(trimmed);
      setValidationStatus('success');
      setTimeout(() => onClose(), 1200);
    } catch (error: any) {
      setValidationStatus('error');
      setErrorMessage(
        error?.message || 'Invalid API key. Check the key and try again.'
      );
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemove = () => {
    aiService.setApiKey('');
    setApiKey('');
    setValidationStatus('idle');
    setErrorMessage('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-md bg-gray-800 border border-gray-700 rounded-2xl shadow-xl p-6 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-100 hover:bg-gray-700/70"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6 pr-8">
          <div className="w-10 h-10 bg-brand-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Key className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-100">Google Gemini API key</h2>
            <p className="text-sm text-gray-400">Optional, for writing help</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">API key</label>
            <div className="relative">
              <Input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIza..."
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                aria-label={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {validationStatus === 'error' && (
            <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-400 break-words">{errorMessage}</p>
            </div>
          )}

          {validationStatus === 'success' && (
            <div className="flex items-center gap-2 p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
              <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
              <p className="text-sm text-green-400">API key saved. Writing help is ready.</p>
            </div>
          )}

          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-100 mb-2">How to get a free key</h3>
            <ol className="text-xs text-gray-400 space-y-1 list-decimal list-inside">
              <li>
                Open{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-400 hover:text-brand-300 underline"
                >
                  Google AI Studio
                </a>
              </li>
              <li>Sign in with your Google account</li>
              <li>Click "Create API key"</li>
              <li>Copy the key and paste it here</li>
            </ol>
            <p className="text-xs text-gray-500 mt-2">
              The key is stored only in this browser.
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={isValidating || !apiKey.trim()}
              className="flex-1"
            >
              {isValidating ? 'Checking...' : 'Save key'}
            </Button>
            {aiService.hasApiKey() && (
              <Button variant="secondary" onClick={handleRemove} disabled={isValidating}>
                Remove
              </Button>
            )}
            <Button variant="ghost" onClick={onClose} disabled={isValidating}>
              Cancel
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
