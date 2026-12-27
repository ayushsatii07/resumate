import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';
import type { CertificationItem } from '../../../types';

interface CertificationsSectionData {
  items: CertificationItem[];
}

interface CertificationsSectionProps {
  data: CertificationsSectionData;
  onUpdate: (data: CertificationsSectionData) => void;
}

const createNewCertification = (): CertificationItem => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: '',
  issuer: '',
  issueDate: '',
  credentialId: '',
  url: '',
});

export function CertificationsSection({ data, onUpdate }: CertificationsSectionProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const addCertification = () => {
    const newItem = createNewCertification();
    onUpdate({ items: [...(data.items || []), newItem] });
    setExpandedItems((prev) => new Set(prev).add(newItem.id));
  };

  const updateCertification = (index: number, updates: Partial<CertificationItem>) => {
    const updated = (data.items || []).map((item, i) =>
      i === index ? { ...item, ...updates } : item
    );
    onUpdate({ items: updated });
  };

  const removeCertification = (index: number) => {
    onUpdate({ items: (data.items || []).filter((_, i) => i !== index) });
  };

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="p-4 space-y-4">
      {data.items?.map((item, index) => {
        const expanded = expandedItems.has(item.id);
        return (
          <div key={item.id} className="border border-gray-700 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between gap-2 p-3 bg-gray-900/60">
              <button
                type="button"
                onClick={() => toggleExpanded(item.id)}
                className="text-left flex-1 min-w-0"
              >
                <div className="font-medium text-gray-100 truncate">
                  {item.name || 'New Certification'}
                </div>
                {item.issuer && <div className="text-xs text-gray-400 truncate">{item.issuer}</div>}
              </button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleExpanded(item.id)}
                className="text-xs text-gray-400"
              >
                {expanded ? 'Collapse' : 'Edit'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeCertification(index)}
                className="text-red-400 hover:text-red-300 p-2"
                aria-label="Remove certification"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {expanded && (
              <div className="p-4 space-y-4 border-t border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Certification Name"
                    value={item.name}
                    onChange={(e) => updateCertification(index, { name: e.target.value })}
                    placeholder="AWS Certified Solutions Architect"
                  />
                  <Input
                    label="Issuing Organization"
                    value={item.issuer}
                    onChange={(e) => updateCertification(index, { issuer: e.target.value })}
                    placeholder="Amazon Web Services"
                  />
                  <Input
                    label="Issue Date"
                    type="month"
                    value={item.issueDate}
                    onChange={(e) => updateCertification(index, { issueDate: e.target.value })}
                  />
                  <Input
                    label="Credential ID (Optional)"
                    value={item.credentialId || ''}
                    onChange={(e) => updateCertification(index, { credentialId: e.target.value })}
                    placeholder="ABC-123456"
                  />
                </div>
                <Input
                  label="Verification URL (Optional)"
                  value={item.url || ''}
                  onChange={(e) => updateCertification(index, { url: e.target.value })}
                  placeholder="credly.com/verify/..."
                />
              </div>
            )}
          </div>
        );
      })}

      <Button type="button" onClick={addCertification} variant="ghost" className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Add Certification
      </Button>
    </div>
  );
}
