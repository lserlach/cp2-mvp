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
import type { AwardCard, AwardCardIcon } from "@/types";
import { AWARD_CARD_ICON_OPTIONS, createEmptyAwardCard } from "@/lib/proposals/awards-content";
import { CONTENT_CARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { AWARD_ICON_SRC } from "@/lib/proposals/award-icons";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { DotsSixVertical, Plus, Trash } from "@phosphor-icons/react";

interface AwardsCardsEditorProps {
  cards: AwardCard[];
  onChange: (cards: AwardCard[]) => void;
  className?: string;
}

function SortableAwardCard({
  card,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: {
  card: AwardCard;
  index: number;
  onUpdate: (card: AwardCard) => void;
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
        <span className="text-sm font-semibold text-[var(--text-primary)]">Награда {index + 1}</span>
        <div className="flex-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label="Удалить награду"
        >
          <Trash className="size-4" />
        </Button>
      </div>

      <div className="grid gap-3">
        <FormField label="Иконка" hint={CONTENT_CARD_FIELD_HINTS.awardsIcon}>
          <Select
            value={card.icon}
            onValueChange={(value) => value && onUpdate({ ...card, icon: value as AwardCardIcon })}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AWARD_CARD_ICON_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <span className="flex items-center gap-2">
                    <img
                      src={AWARD_ICON_SRC[option.value]}
                      alt=""
                      className="h-5 w-auto object-contain"
                      aria-hidden
                    />
                    {option.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField label="Заголовок" hint={CONTENT_CARD_FIELD_HINTS.awardsTitle}>
          <Input
            value={card.title}
            onChange={(event) => onUpdate({ ...card, title: event.target.value })}
            placeholder="ТОП-1"
          />
        </FormField>

        <FormField label="Описание" hint={CONTENT_CARD_FIELD_HINTS.awardsDescription}>
          <Textarea
            value={card.description}
            onChange={(event) => onUpdate({ ...card, description: event.target.value })}
            placeholder="1 место в премии «Золотое копьё»"
            rows={3}
          />
        </FormField>
      </div>
    </div>
  );
}

export function AwardsCardsEditor({ cards, onChange, className }: AwardsCardsEditorProps) {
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

  const updateCard = (id: string, next: AwardCard) => {
    onChange(cards.map((card) => (card.id === id ? next : card)));
  };

  const removeCard = (id: string) => {
    onChange(cards.filter((card) => card.id !== id));
  };

  const addCard = () => {
    onChange([...cards, createEmptyAwardCard()]);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {cards.map((card, index) => (
              <SortableAwardCard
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
        Добавить награду
      </Button>
    </div>
  );
}
