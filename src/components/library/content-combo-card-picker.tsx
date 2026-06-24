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
import type { ContentCard } from "@/types";
import { getContentCardDisplayDescription, getContentCardDisplayTitle } from "@/lib/library/content-combo";
import { COMBO_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils";
import { DotsSixVertical, Trash } from "@phosphor-icons/react";

import type { ComboCardPickerPart } from "@/components/library/combo-dialog-layout";

interface ContentComboCardPickerProps {
  cards: ContentCard[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
  className?: string;
  part?: ComboCardPickerPart;
}

function SortableSelectedCard({
  card,
  onRemove,
}: {
  card: ContentCard;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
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
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[var(--text-primary)]">
          {getContentCardDisplayTitle(card)}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
          {getContentCardDisplayDescription(card)}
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

function useContentComboCardPicker({
  cards,
  selectedIds,
  onChange,
}: Pick<ContentComboCardPickerProps, "cards" | "selectedIds" | "onChange">) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const selectedCards = selectedIds
    .map((id) => cards.find((card) => card.id === id))
    .filter((card): card is ContentCard => !!card);

  const toggleCard = (cardId: string, checked: boolean) => {
    if (checked) {
      onChange([...selectedIds, cardId]);
      return;
    }
    onChange(selectedIds.filter((id) => id !== cardId));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = selectedIds.indexOf(String(active.id));
    const newIndex = selectedIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    onChange(arrayMove(selectedIds, oldIndex, newIndex));
  };

  return { sensors, selectedCards, toggleCard, handleDragEnd };
}

function ContentComboCardSelection({
  cards,
  selectedIds,
  toggleCard,
  splitLayout,
  className,
}: {
  cards: ContentCard[];
  selectedIds: string[];
  toggleCard: (cardId: string, checked: boolean) => void;
  splitLayout: boolean;
  className?: string;
}) {
  if (cards.length === 0) {
    return (
      <p className="rounded-[var(--radius-control)] bg-[var(--base-blue)] px-3 py-2 text-sm text-[var(--text-secondary)]">
        Сначала создайте карточки в библиотеке — из них собираются комбо.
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
        {cards.map((card) => {
          const checked = selectedIds.includes(card.id);
          return (
            <label
              key={card.id}
              className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] px-1 py-1.5 hover:bg-[var(--base-blue)]/40"
            >
              <Checkbox
                checked={checked}
                onCheckedChange={(value) => toggleCard(card.id, value === true)}
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-[var(--text-primary)]">
                  {getContentCardDisplayTitle(card)}
                </span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  {getContentCardDisplayDescription(card)}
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

function ContentComboCardOrder({
  selectedIds,
  selectedCards,
  sensors,
  toggleCard,
  handleDragEnd,
  splitLayout,
  className,
}: {
  selectedIds: string[];
  selectedCards: ContentCard[];
  sensors: ReturnType<typeof useSensors>;
  toggleCard: (cardId: string, checked: boolean) => void;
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
        {selectedCards.length > 0 ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={selectedIds} strategy={verticalListSortingStrategy}>
            <div
              className={cn(
                "space-y-2 overflow-y-auto pr-1",
                splitLayout ? "min-h-0 flex-1" : "max-h-56"
              )}
            >
              {selectedCards.map((card) => (
                <SortableSelectedCard
                  key={card.id}
                  card={card}
                  onRemove={() => toggleCard(card.id, false)}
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

export function ContentComboCardPicker({
  cards,
  selectedIds,
  onChange,
  className,
  part = "all",
}: ContentComboCardPickerProps) {
  const { sensors, selectedCards, toggleCard, handleDragEnd } = useContentComboCardPicker({
    cards,
    selectedIds,
    onChange,
  });

  const splitLayout = part !== "all";

  if (part === "selection") {
    return (
      <ContentComboCardSelection
        cards={cards}
        selectedIds={selectedIds}
        toggleCard={toggleCard}
        splitLayout={splitLayout}
        className={className}
      />
    );
  }

  if (part === "order") {
    return (
      <ContentComboCardOrder
        selectedIds={selectedIds}
        selectedCards={selectedCards}
        sensors={sensors}
        toggleCard={toggleCard}
        handleDragEnd={handleDragEnd}
        splitLayout={splitLayout}
        className={className}
      />
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <ContentComboCardSelection
        cards={cards}
        selectedIds={selectedIds}
        toggleCard={toggleCard}
        splitLayout={false}
      />
      <ContentComboCardOrder
        selectedIds={selectedIds}
        selectedCards={selectedCards}
        sensors={sensors}
        toggleCard={toggleCard}
        handleDragEnd={handleDragEnd}
        splitLayout={false}
      />
    </div>
  );
}
