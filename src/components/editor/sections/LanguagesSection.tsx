import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';
import type { LanguageItem } from '../../../types';

interface LanguagesSectionData {
  items: LanguageItem[];
}

interface LanguagesSectionProps {
  data: LanguagesSectionData;
  onUpdate: (data: LanguagesSectionData) => void;
}

const LEVELS = ['Basic', 'Conversational', 'Professional', 'Fluent', 'Native'];

export function LanguagesSection({ data, onUpdate }: LanguagesSectionProps) {
  const [name, setName] = useState('');
  const [level, setLevel] = useState('Professional');

  const addLanguage = () => {
    const value = name.trim();
    if (!value) return;
    onUpdate({
      items: [
        ...(data.items || []),
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: value, level },
      ],
    });
    setName('');
  };

  const updateLanguage = (index: number, updates: Partial<LanguageItem>) => {
    onUpdate({
      items: (data.items || []).map((item, i) => (i === index ? { ...item, ...updates } : item)),
    });
  };

  const removeLanguage = (index: number) => {
    onUpdate({ items: (data.items || []).filter((_, i) => i !== index) });
  };

  return (
    <div className="p-4 space-y-4">
      {data.items?.length > 0 && (
        <div className="space-y-2">
          {data.items.map((item, index) => (
            <div
              key={item.id || index}
              className="flex items-center gap-2 p-2.5 bg-gray-900/60 border border-gray-700 rounded-lg"
            >
              <span className="flex-1 text-sm font-medium text-gray-100 truncate">{item.name}</span>
              <select
                value={item.level}
                onChange={(e) => updateLanguage(index, { level: e.target.value })}
                className="text-xs bg-gray-900 border border-gray-700 rounded-md px-2 py-1.5 text-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {LEVELS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeLanguage(index)}
                className="text-gray-400 hover:text-red-400 p-1"
                aria-label={`Remove ${item.name}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addLanguage();
            }
          }}
          placeholder="Language (e.g., Spanish)"
          className="flex-1"
        />
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          {LEVELS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <Button type="button" onClick={addLanguage} disabled={!name.trim()}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
