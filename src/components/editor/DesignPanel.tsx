import { Check, Palette, Type, AlignLeft } from 'lucide-react';
import { useCV } from '../../contexts/CVContext';
import { TEMPLATES } from '../../data/templates';
import { ACCENT_PRESETS } from '../../utils/theme';

const FONT_SIZES: { value: 'sm' | 'md' | 'lg'; label: string }[] = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
];

const SPACING_OPTIONS: { value: 'compact' | 'normal' | 'relaxed'; label: string }[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'normal', label: 'Normal' },
  { value: 'relaxed', label: 'Relaxed' },
];

export function DesignPanel() {
  const { currentCV, setTemplate, updateTheme } = useCV();
  if (!currentCV) return null;

  const { themeSettings } = currentCV;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Palette className="w-4 h-4 text-brand-400" />
          <h3 className="text-sm font-semibold text-gray-100">Template</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {TEMPLATES.map((template) => {
            const selected = currentCV.templateId === template.id;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => setTemplate(template.id)}
                className={`relative text-left rounded-xl border p-3 transition-all ${
                  selected
                    ? 'border-brand-500 bg-brand-500/10 ring-1 ring-brand-500'
                    : 'border-gray-700 bg-gray-800/40 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: template.accent }}
                  />
                  <span className="text-sm font-medium text-gray-100">{template.name}</span>
                </div>
                <p className="text-xs text-gray-400 leading-snug line-clamp-2">
                  {template.description}
                </p>
                {selected && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-4 h-4 rounded-full border-2 border-brand-400" />
          <h3 className="text-sm font-semibold text-gray-100">Accent color</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_PRESETS.map((color) => {
            const selected = themeSettings.accentColor.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                onClick={() => updateTheme({ accentColor: color })}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                  selected ? 'ring-2 ring-gray-100 ring-offset-2 ring-offset-gray-900' : ''
                }`}
                style={{ backgroundColor: color }}
                aria-label={`Set accent color ${color}`}
              >
                {selected && <Check className="w-4 h-4 text-white" />}
              </button>
            );
          })}
          <label className="relative w-8 h-8 rounded-full border border-gray-600 overflow-hidden cursor-pointer">
            <input
              type="color"
              value={themeSettings.accentColor}
              onChange={(e) => updateTheme({ accentColor: e.target.value })}
              className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
              aria-label="Custom accent color"
            />
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'conic-gradient(#ef4444, #f59e0b, #10b981, #0ea5e9, #7c5cff, #ec4899, #ef4444)',
              }}
            />
          </label>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Type className="w-4 h-4 text-brand-400" />
          <h3 className="text-sm font-semibold text-gray-100">Font size</h3>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {FONT_SIZES.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => updateTheme({ fontSize: option.value })}
              className={`px-3 py-2 rounded-lg text-sm border transition-colors ${
                themeSettings.fontSize === option.value
                  ? 'border-brand-500 bg-brand-500/15 text-brand-200'
                  : 'border-gray-700 bg-gray-800/40 text-gray-300 hover:border-gray-600'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <AlignLeft className="w-4 h-4 text-brand-400" />
          <h3 className="text-sm font-semibold text-gray-100">Spacing</h3>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {SPACING_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => updateTheme({ spacing: option.value })}
              className={`px-3 py-2 rounded-lg text-sm border transition-colors ${
                themeSettings.spacing === option.value
                  ? 'border-brand-500 bg-brand-500/15 text-brand-200'
                  : 'border-gray-700 bg-gray-800/40 text-gray-300 hover:border-gray-600'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
