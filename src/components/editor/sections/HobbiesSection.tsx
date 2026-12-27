import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';

interface HobbiesSectionData {
  items: string[];
}

interface HobbiesSectionProps {
  data: HobbiesSectionData;
  onUpdate: (data: HobbiesSectionData) => void;
}

export function HobbiesSection({ data, onUpdate }: HobbiesSectionProps) {
  const [newItem, setNewItem] = useState('');

  const addItem = () => {
    const value = newItem.trim();
    if (!value) return;
    const existing = data.items || [];
    if (!existing.some((s) => s.toLowerCase() === value.toLowerCase())) {
      onUpdate({ items: [...existing, value] });
    }
    setNewItem('');
  };

  const removeItem = (index: number) => {
    onUpdate({ items: (data.items || []).filter((_, i) => i !== index) });
  };

  return (
    <div className="p-4 space-y-4">
      {data.items?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {data.items.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="inline-flex items-center gap-2 bg-gray-700/60 text-gray-200 px-3 py-1 rounded-full text-sm"
            >
              {item}
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="text-gray-400 hover:text-red-400"
                aria-label={`Remove ${item}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex space-x-2">
        <Input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder="Add a hobby or interest (e.g., Photography)"
          className="flex-1"
        />
        <Button type="button" onClick={addItem} disabled={!newItem.trim()}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
