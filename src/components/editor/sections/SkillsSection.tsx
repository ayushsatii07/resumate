import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';

interface SkillsSectionData {
  items: string[];
}

interface SkillsSectionProps {
  data: SkillsSectionData;
  onUpdate: (data: SkillsSectionData) => void;
}

interface SortableSkillChipProps {
  id: string;
  skill: string;
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
}

function SortableSkillChip({
  id,
  skill,
  index,
  total,
  onMove,
  onRemove,
}: SortableSkillChipProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`inline-flex items-center gap-1 bg-brand-500/15 border border-brand-500/25 text-brand-300 pl-1.5 pr-1.5 py-1 rounded-full text-sm transition-shadow ${
        isDragging ? 'shadow-md ring-2 ring-brand-500/40 z-10 opacity-90' : ''
      }`}
    >
      <button
        type="button"
        className="cursor-grab active:cursor-grabbing text-brand-400/70 hover:text-brand-200 p-0.5 touch-none"
        aria-label={`Drag to reorder ${skill}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-3.5 h-3.5" />
      </button>

      <span className="px-0.5">{skill}</span>

      <button
        type="button"
        onClick={() => onMove(index, index - 1)}
        disabled={index === 0}
        className="text-brand-400/80 hover:text-brand-200 disabled:opacity-30 disabled:cursor-not-allowed p-0.5"
        aria-label={`Move ${skill} earlier`}
        title="Move earlier"
      >
        <ChevronLeft className="w-3 h-3" />
      </button>

      <button
        type="button"
        onClick={() => onMove(index, index + 1)}
        disabled={index === total - 1}
        className="text-brand-400/80 hover:text-brand-200 disabled:opacity-30 disabled:cursor-not-allowed p-0.5"
        aria-label={`Move ${skill} later`}
        title="Move later"
      >
        <ChevronRight className="w-3 h-3" />
      </button>

      <button
        type="button"
        onClick={() => onRemove(index)}
        className="text-brand-400 hover:text-brand-200 p-0.5"
        aria-label={`Remove ${skill}`}
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}

export function SkillsSection({ data, onUpdate }: SkillsSectionProps) {
  const [newSkill, setNewSkill] = useState('');
  const items = data.items || [];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addSkill = () => {
    const value = newSkill.trim();
    if (!value) return;
    if (!items.some((s) => s.toLowerCase() === value.toLowerCase())) {
      onUpdate({ items: [...items, value] });
    }
    setNewSkill('');
  };

  const removeSkill = (index: number) => {
    onUpdate({ items: items.filter((_, i) => i !== index) });
  };

  const moveSkill = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    onUpdate({ items: arrayMove(items, from, to) });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((skill, i) => `${skill}::${i}` === active.id);
    const newIndex = items.findIndex((skill, i) => `${skill}::${i}` === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      moveSkill(oldIndex, newIndex);
    }
  };

  const sortableIds = items.map((skill, i) => `${skill}::${i}`);

  return (
    <div className="p-4 space-y-4">
      {items.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
            <div className="flex flex-wrap gap-2">
              {items.map((skill, index) => (
                <SortableSkillChip
                  key={sortableIds[index]}
                  id={sortableIds[index]}
                  skill={skill}
                  index={index}
                  total={items.length}
                  onMove={moveSkill}
                  onRemove={removeSkill}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <div className="flex space-x-2">
        <Input
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addSkill();
            }
          }}
          placeholder="Add a skill (e.g., JavaScript, Leadership)"
          className="flex-1"
        />
        <Button type="button" onClick={addSkill} disabled={!newSkill.trim()}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      <p className="text-sm text-gray-400">
        Drag the handle or use the arrows to reorder your skills.
      </p>
    </div>
  );
}
