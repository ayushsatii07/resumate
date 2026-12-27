import type { CVData } from '../../types';
import { MinimalTemplate } from './templates/MinimalTemplate';
import { ModernTemplate } from './templates/ModernTemplate';
import { CreativeTemplate } from './templates/CreativeTemplate';
import { ExecutiveTemplate } from './templates/ExecutiveTemplate';

export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;

interface CVPreviewProps {
  cv: CVData;
  className?: string;
  id?: string;
}

export function CVPreview({ cv, className = '', id }: CVPreviewProps) {
  const renderTemplate = () => {
    switch (cv.templateId) {
      case 'modern':
        return <ModernTemplate cv={cv} />;
      case 'creative':
        return <CreativeTemplate cv={cv} />;
      case 'executive':
        return <ExecutiveTemplate cv={cv} />;
      case 'minimal':
      default:
        return <MinimalTemplate cv={cv} />;
    }
  };

  return (
    <div
      id={id}
      className={`bg-white text-[#111827] overflow-hidden ${className}`}
      style={{ width: A4_WIDTH, minHeight: A4_HEIGHT }}
    >
      {renderTemplate()}
    </div>
  );
}
