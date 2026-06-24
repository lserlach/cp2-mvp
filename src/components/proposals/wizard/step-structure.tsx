"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Switch } from "@/components/ui/switch";
import { isRequiredBlockType, normalizeWizardSections } from "@/types";
import { DotsSixVertical, Eye, EyeSlash, LockSimple } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

function SortableSection({
  id,
  title,
  type,
  enabled,
  required,
  onToggle,
}: {
  id: string;
  title: string;
  type: string;
  enabled: boolean;
  required: boolean;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5",
        enabled ? "bg-[var(--base-blue)]" : "bg-[var(--base-blue)] opacity-50"
      )}
    >
      <button
        type="button"
        className="cursor-grab touch-none text-[var(--text-secondary)] hover:text-[var(--accent-blue)]"
        {...attributes}
        {...listeners}
      >
        <DotsSixVertical className="size-5" />
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-[var(--text-primary)]">{title}</p>
          {required && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-light)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-blue)]">
              <LockSimple className="size-3" weight="bold" />
              Обязательный
            </span>
          )}
        </div>
        <p className="text-xs text-[var(--text-secondary)]">{type}</p>
      </div>
      <div className="flex items-center gap-2">
        {required ? (
          <LockSimple className="size-4 text-[var(--text-secondary)]/70" weight="bold" aria-hidden />
        ) : enabled ? (
          <Eye className="size-4 text-[var(--accent-blue)]" weight="duotone" />
        ) : (
          <EyeSlash className="size-4 text-[var(--text-secondary)]" />
        )}
        {required ? (
          <Switch checked disabled locked aria-label={`${title} — обязательный раздел`} />
        ) : (
          <Switch checked={enabled} onCheckedChange={onToggle} />
        )}
      </div>
    </div>
  );
}

export function StepStructure() {
  const { mode, sections, setField } = useWizardFields((s) => ({
    mode: s.mode,
    sections: s.sections,
    setField: s.setField,
  }));
  const isTemplate = mode === "template";

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const sorted = [...sections].sort((a, b) => a.order - b.order);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sorted.findIndex((s) => s.id === active.id);
    const newIndex = sorted.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(sorted, oldIndex, newIndex).map((s, i) => ({ ...s, order: i }));
    setField("sections", normalizeWizardSections(reordered));
  };

  const toggleSection = (id: string) => {
    const section = sections.find((s) => s.id === id);
    if (!section || isRequiredBlockType(section.type)) return;

    setField(
      "sections",
      normalizeWizardSections(
        sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
      )
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          {isTemplate ? "Структура шаблона" : "Структура КП"}
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Порядок разделов и включение блоков. Контент настраивается отдельно в разделе «Контент-блоки».
        </p>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sorted.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {sorted.map((section) => (
              <SortableSection
                key={section.id}
                id={section.id}
                title={section.title}
                type={section.type}
                enabled={section.enabled}
                required={isRequiredBlockType(section.type)}
                onToggle={() => toggleSection(section.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="space-y-1">
        <p className="text-sm text-[var(--text-secondary)]">
          Включено разделов:{" "}
          <span className="font-medium text-[var(--text-primary)]">
            {sections.filter((s) => s.enabled).length} из {sections.length}
          </span>
        </p>
        <p className="text-xs text-[var(--text-secondary)]">{WIZARD_FIELD_HINTS.sectionsCount}</p>
      </div>
    </div>
  );
}
