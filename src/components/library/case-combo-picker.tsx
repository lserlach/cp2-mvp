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
import type { CaseStudy } from "@/types";
import { getCaseDisplayDescription, getCaseDisplayTitle } from "@/lib/library/case-combo";
import { COMBO_FIELD_HINTS } from "@/lib/library/form-field-hints";
import type { ComboCardPickerPart } from "@/components/library/combo-dialog-layout";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils";
import { DotsSixVertical, Trash } from "@phosphor-icons/react";

interface CaseComboPickerProps {
  cases: CaseStudy[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
  className?: string;
  part?: ComboCardPickerPart;
}

function CaseThumbnail({ caseItem }: { caseItem: CaseStudy }) {
  return (
    <div className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[var(--border-custom)] bg-[var(--base-blue)]">
      {caseItem.image ? (
        <img src={caseItem.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="text-[10px] text-[var(--text-secondary)]">—</span>
      )}
    </div>
  );
}

function SortableSelectedCase({
  caseItem,
  onRemove,
}: {
  caseItem: CaseStudy;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: caseItem.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-start gap-2 rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-white p-3"
    >
      <button
        type="button"
        className="cursor-grab touch-none pt-0.5 text-[var(--text-secondary)] hover:text-[var(--accent-blue)]"
        {...attributes}
        {...listeners}
      >
        <DotsSixVertical className="size-5" />
      </button>
      <CaseThumbnail caseItem={caseItem} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[var(--text-primary)]">
          {getCaseDisplayTitle(caseItem)}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
          {getCaseDisplayDescription(caseItem)}
        </p>
      </div>
      <button
        type="button"
        aria-label="Убрать из комбо"
        className="shrink-0 rounded-[var(--radius-control)] p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--error-bg)] hover:text-[var(--error)]"
        onClick={onRemove}
      >
        <Trash size={16} />
      </button>
    </div>
  );
}

function useCaseComboPicker({
  cases,
  selectedIds,
  onChange,
}: Pick<CaseComboPickerProps, "cases" | "selectedIds" | "onChange">) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const selectedCases = selectedIds
    .map((id) => cases.find((caseItem) => caseItem.id === id))
    .filter((caseItem): caseItem is CaseStudy => !!caseItem);

  const toggleCase = (caseId: string, checked: boolean) => {
    if (checked) {
      onChange([...selectedIds, caseId]);
      return;
    }
    onChange(selectedIds.filter((id) => id !== caseId));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = selectedIds.indexOf(String(active.id));
    const newIndex = selectedIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    onChange(arrayMove(selectedIds, oldIndex, newIndex));
  };

  return { sensors, selectedCases, toggleCase, handleDragEnd };
}

function CaseComboSelection({
  cases,
  selectedIds,
  toggleCase,
  splitLayout,
  className,
}: {
  cases: CaseStudy[];
  selectedIds: string[];
  toggleCase: (caseId: string, checked: boolean) => void;
  splitLayout: boolean;
  className?: string;
}) {
  if (cases.length === 0) {
    return (
      <p className="rounded-[var(--radius-control)] bg-[var(--base-blue)] px-3 py-2 text-sm text-[var(--text-secondary)]">
        Сначала создайте карточки кейсов — из них собираются комбо.
      </p>
    );
  }

  return (
    <div className={cn("space-y-2", splitLayout && "flex min-h-0 flex-1 flex-col", className)}>
      <FormField label="Выберите карточки для комбо" hint={COMBO_FIELD_HINTS.cardSelection}>
        <div
        className={cn(
          "space-y-2 overflow-y-auto rounded-[var(--radius-control)] border border-[var(--border-custom)] p-3",
          splitLayout ? "min-h-0 flex-1" : "max-h-48"
        )}
      >
        {cases.map((caseItem) => {
          const checked = selectedIds.includes(caseItem.id);
          return (
            <label
              key={caseItem.id}
              className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] px-1 py-1.5 hover:bg-[var(--base-blue)]/40"
            >
              <Checkbox
                checked={checked}
                onCheckedChange={(value) => toggleCase(caseItem.id, value === true)}
              />
              <CaseThumbnail caseItem={caseItem} />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-[var(--text-primary)]">
                  {getCaseDisplayTitle(caseItem)}
                </span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  {getCaseDisplayDescription(caseItem)}
                </span>
              </span>
            </label>
          );
        })}
        </div>
      </FormField>
    </div>
  );
}

function CaseComboOrder({
  selectedIds,
  selectedCases,
  sensors,
  toggleCase,
  handleDragEnd,
  splitLayout,
  className,
}: {
  selectedIds: string[];
  selectedCases: CaseStudy[];
  sensors: ReturnType<typeof useSensors>;
  toggleCase: (caseId: string, checked: boolean) => void;
  handleDragEnd: (event: DragEndEvent) => void;
  splitLayout: boolean;
  className?: string;
}) {
  const emptyMessage = splitLayout
    ? "Отметьте карточки слева — они появятся здесь для изменения порядка."
    : "Отметьте карточки выше — они появятся здесь для изменения порядка.";

  return (
    <div className={cn("space-y-2", splitLayout && "flex min-h-0 flex-1 flex-col", className)}>
      <FormField label="Порядок карточек в комбо" hint={COMBO_FIELD_HINTS.cardOrder}>
        {selectedCases.length > 0 ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={selectedIds} strategy={verticalListSortingStrategy}>
            <div
              className={cn(
                "space-y-2 overflow-y-auto pr-1",
                splitLayout ? "min-h-0 flex-1" : "max-h-56"
              )}
            >
              {selectedCases.map((caseItem) => (
                <SortableSelectedCase
                  key={caseItem.id}
                  caseItem={caseItem}
                  onRemove={() => toggleCase(caseItem.id, false)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <p
          className={cn(
            "rounded-[var(--radius-control)] border border-dashed border-[var(--border-custom)] px-3 py-4 text-sm text-[var(--text-secondary)]",
            splitLayout && "min-h-0 flex-1"
          )}
        >
          {emptyMessage}
        </p>
      )}
      </FormField>
    </div>
  );
}

export function CaseComboPicker({
  cases,
  selectedIds,
  onChange,
  className,
  part = "all",
}: CaseComboPickerProps) {
  const { sensors, selectedCases, toggleCase, handleDragEnd } = useCaseComboPicker({
    cases,
    selectedIds,
    onChange,
  });

  const splitLayout = part !== "all";

  if (part === "selection") {
    return (
      <CaseComboSelection
        cases={cases}
        selectedIds={selectedIds}
        toggleCase={toggleCase}
        splitLayout={splitLayout}
        className={className}
      />
    );
  }

  if (part === "order") {
    return (
      <CaseComboOrder
        selectedIds={selectedIds}
        selectedCases={selectedCases}
        sensors={sensors}
        toggleCase={toggleCase}
        handleDragEnd={handleDragEnd}
        splitLayout={splitLayout}
        className={className}
      />
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <CaseComboSelection
        cases={cases}
        selectedIds={selectedIds}
        toggleCase={toggleCase}
        splitLayout={false}
      />
      <CaseComboOrder
        selectedIds={selectedIds}
        selectedCases={selectedCases}
        sensors={sensors}
        toggleCase={toggleCase}
        handleDragEnd={handleDragEnd}
        splitLayout={false}
      />
    </div>
  );
}
