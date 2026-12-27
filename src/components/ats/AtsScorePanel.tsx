import { CheckCircle2, AlertCircle, Target } from 'lucide-react';
import type { CVData } from '../../types';
import { atsScoreColor, computeAtsScore } from '../../utils/atsScore';

interface AtsScorePanelProps {
  cv: CVData;
  compact?: boolean;
}

export function AtsScorePanel({ cv, compact = false }: AtsScorePanelProps) {
  const result = computeAtsScore(cv);
  const color = atsScoreColor(result.score);
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (result.score / 100) * circumference;
  const levelText =
    result.level === 'strong' ? 'Strong' : result.level === 'good' ? 'Good' : 'Needs work';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
            <circle cx="40" cy="40" r={radius} fill="none" stroke="#e4e1d8" strokeWidth="8" />
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-gray-100">{result.score}</span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4" style={{ color }} />
            <h3 className="text-base font-semibold text-gray-100">Resume strength</h3>
          </div>
          <p className="text-sm font-medium mt-0.5" style={{ color }}>
            {levelText}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {result.checks.filter((c) => c.passed).length} of {result.checks.length} checks passed
          </p>
        </div>
      </div>

      {!compact && (
        <div className="space-y-2.5">
          {result.checks.map((check) => (
            <div key={check.id} className="flex items-start gap-2.5">
              {check.passed ? (
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`text-sm ${check.passed ? 'text-gray-300' : 'text-gray-200'}`}>
                  {check.label}
                </p>
                {!check.passed && <p className="text-xs text-gray-500 mt-0.5">{check.hint}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {compact && result.suggestions.length > 0 && (
        <p className="text-xs text-gray-400">{result.suggestions[0]}</p>
      )}
    </div>
  );
}
