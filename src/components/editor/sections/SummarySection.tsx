import { AIEnhanceButton } from '../../ai/AIEnhanceButton';

interface SummarySectionData {
  content: string;
}

interface SummarySectionProps {
  data: SummarySectionData;
  onUpdate: (data: SummarySectionData) => void;
}

export function SummarySection({ data, onUpdate }: SummarySectionProps) {
  const content = data.content || '';

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label className="block text-sm font-medium text-gray-300">
          Professional Summary
        </label>
        <AIEnhanceButton
          sectionType="professional summary"
          content={content}
          onApply={(text) => onUpdate({ ...data, content: text })}
        />
      </div>
      <textarea
        value={content}
        onChange={(e) => onUpdate({ ...data, content: e.target.value })}
        placeholder="Write a compelling summary of your professional background, key skills, and career objectives..."
        className="w-full h-32 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 resize-none"
      />
      <p className="text-xs text-gray-500">
        {content.trim().length} characters · Aim for 2–3 sentences with your role, strengths and a key result.
      </p>
    </div>
  );
}
