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
import type { IncludedCard } from "@/types";
import { createEmptyIncludedCard } from "@/lib/proposals/included-content";
import { CONTENT_CARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { IncludedCardIconField } from "@/components/library/included-card-icon-field";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { DotsSixVertical, Plus, Trash } from "@phosphor-icons/react";

interface IncludedCardsEditorProps {
  cards: IncludedCard[];
  onChange: (cards: IncludedCard[]) => void;
  className?: string;
}

function SortableIncludedCard({
  card,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: {
  card: IncludedCard;
  index: number;
  onUpdate: (card: IncludedCard) => void;
  onRemove: () => void;
  canRemove: boolean;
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
      className="rounded-xl border border-[var(--border-custom)] bg-white p-3 shadow-[var(--shadow-soft)]"
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="cursor-grab touch-none text-[var(--text-secondary)] hover:text-[var(--accent-blue)]"
          {...attributes}
          {...listeners}
        >
          <DotsSixVertical className="size-5" />
        </button>
        <span className="text-sm font-semibold text-[var(--text-primary)]">Карточка {index + 1}</span>
        <div className="flex-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label="Удалить карточку"
        >
          <Trash className="size-4" />
        </Button>
      </div>

      <div className="grid gap-3">
        <FormField label="Иконка" hint={CONTENT_CARD_FIELD_HINTS.includedIcon}>
          <IncludedCardIconField
            mediaId={card.mediaId}
            mediaSrc={card.mediaSrc}
            onMediaChange={(mediaId, mediaSrc) => onUpdate({ ...card, mediaId, mediaSrc })}
            onClear={() => onUpdate({ ...card, mediaId: undefined, mediaSrc: undefined })}
          />
        </FormField>

        <FormField label="Заголовок" hint={CONTENT_CARD_FIELD_HINTS.includedTitle}>
          <Input
            value={card.title}
            onChange={(event) => onUpdate({ ...card, title: event.target.value })}
            placeholder="Тестирование кода"
          />
        </FormField>

        <FormField label="Описание" hint={CONTENT_CARD_FIELD_HINTS.includedDescription}>
          <Textarea
            value={card.description}
            onChange={(event) => onUpdate({ ...card, description: event.target.value })}
            placeholder="Кратко опишите, что входит в эту позицию"
            rows={3}
          />
        </FormField>
      </div>
    </div>
  );
}

export function IncludedCardsEditor({ cards, onChange, className }: IncludedCardsEditorProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = cards.findIndex((card) => card.id === active.id);
    const newIndex = cards.findIndex((card) => card.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onChange(arrayMove(cards, oldIndex, newIndex));
  };

  const updateCard = (id: string, next: IncludedCard) => {
    onChange(cards.map((card) => (card.id === id ? next : card)));
  };

  const removeCard = (id: string) => {
    onChange(cards.filter((card) => card.id !== id));
  };

  const addCard = () => {
    onChange([...cards, createEmptyIncludedCard()]);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {cards.map((card, index) => (
              <SortableIncludedCard
                key={card.id}
                card={card}
                index={index}
                canRemove={cards.length > 1}
                onUpdate={(next) => updateCard(card.id, next)}
                onRemove={() => removeCard(card.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button type="button" variant="outline" size="sm" onClick={addCard}>
        <Plus className="size-4" />
        Добавить карточку
      </Button>
    </div>
  );
}
