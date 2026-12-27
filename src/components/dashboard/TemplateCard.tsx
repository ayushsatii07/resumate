import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { Template } from '../../types';
import { Card } from '../ui/Card';
import { ScaledCVPreview } from '../preview/ScaledCVPreview';
import { createSampleCV } from '../../data/sampleCv';

interface TemplateCardProps {
  template: Template;
  isSelected?: boolean;
  onSelect: (template: Template) => void;
}

export function TemplateCard({ template, isSelected, onSelect }: TemplateCardProps) {
  let sample = null;
  try {
    sample = createSampleCV(template.id, template.accent);
  } catch {
    sample = null;
  }

  return (
    <Card
      className={`relative cursor-pointer transition-all duration-200 !p-4 overflow-hidden ${
        isSelected ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-gray-900' : ''
      }`}
      hover
    >
      <div onClick={() => onSelect(template)} className="space-y-3">
        <div className="relative -mx-4 -mt-4 mb-4 border-b border-gray-700">
          <ScaledCVPreview cv={sample!} clip />
          {isSelected && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-2 right-2 w-6 h-6 bg-brand-500 rounded-full flex items-center justify-center shadow-lg"
            >
              <Check className="w-4 h-4 text-white" />
            </motion.div>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full border border-white/20"
              style={{ backgroundColor: template.accent }}
            />
            <h3 className="text-base font-semibold text-gray-100">{template.name}</h3>
          </div>
          <p className="text-xs text-gray-400 leading-snug">{template.description}</p>
        </div>
      </div>
    </Card>
  );
}
