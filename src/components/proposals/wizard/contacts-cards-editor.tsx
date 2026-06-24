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
import type { ContactCard, ContactCardIcon } from "@/types";
import {
  CONTACT_CARD_ICON_OPTIONS,
  createEmptyContactCard,
} from "@/lib/proposals/contacts-content";
import { CONTENT_CARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { DotsSixVertical, Plus, Trash } from "@phosphor-icons/react";

interface ContactsCardsEditorProps {
  cards: ContactCard[];
  onChange: (cards: ContactCard[]) => void;
  className?: string;
}

function SortableContactCard({
  card,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: {
  card: ContactCard;
  index: number;
  onUpdate: (card: ContactCard) => void;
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
        <span className="text-sm font-semibold text-[var(--text-primary)]">Контакт {index + 1}</span>
        <div className="flex-1" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label="Удалить контакт"
        >
          <Trash className="size-4" />
        </Button>
      </div>

      <div className="grid gap-3">
        <FormField label="Канал" hint={CONTENT_CARD_FIELD_HINTS.contactsChannel}>
          <Input
            value={card.channel}
            onChange={(event) => onUpdate({ ...card, channel: event.target.value })}
            placeholder="Email"
          />
        </FormField>

        <FormField label="Иконка" hint={CONTENT_CARD_FIELD_HINTS.contactsIcon}>
          <Select
            value={card.icon}
            onValueChange={(value) => value && onUpdate({ ...card, icon: value as ContactCardIcon })}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONTACT_CARD_ICON_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField label="Ссылка / контакт" hint={CONTENT_CARD_FIELD_HINTS.contactsValue}>
          <Input
            value={card.value}
            onChange={(event) => onUpdate({ ...card, value: event.target.value })}
            placeholder="hello@example.com"
          />
        </FormField>
      </div>
    </div>
  );
}

export function ContactsCardsEditor({ cards, onChange, className }: ContactsCardsEditorProps) {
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

  const updateCard = (id: string, next: ContactCard) => {
    onChange(cards.map((card) => (card.id === id ? next : card)));
  };

  const removeCard = (id: string) => {
    onChange(cards.filter((card) => card.id !== id));
  };

  const addCard = () => {
    onChange([...cards, createEmptyContactCard()]);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {cards.map((card, index) => (
              <SortableContactCard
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
        Добавить контакт
      </Button>
    </div>
  );
}
