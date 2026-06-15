"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { slugify } from "@/lib/format";
import { getPublicProposalHostLabel } from "@/lib/proposal-url";
import {
  DEFAULT_TEMPLATE_ICON,
  TEMPLATE_ICON_OPTIONS,
  getTemplateIcon,
  type TemplateIconId,
} from "@/lib/proposals/template-icons";
import { cn } from "@/lib/utils";
import { Check } from "@phosphor-icons/react";

export function StepBasics() {
  const { mode, proposalTitle, templateDescription, templateIcon, slug, setField } = useWizardFields((s) => ({
    mode: s.mode,
    proposalTitle: s.proposalTitle,
    templateDescription: s.templateDescription,
    templateIcon: s.templateIcon,
    slug: s.slug,
    setField: s.setField,
  }));
  const hostLabel = useMemo(() => getPublicProposalHostLabel(), []);
  const isTemplate = mode === "template";
  const selectedIconId = (templateIcon || DEFAULT_TEMPLATE_ICON) as TemplateIconId;
  const PreviewIcon = getTemplateIcon(selectedIconId);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);

  const handleTitleChange = (value: string) => {
    setField("proposalTitle", value);
    if (!isTemplate && (!slug || slug === slugify(proposalTitle))) {
      setField("slug", slugify(value));
    }
  };

  if (isTemplate) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">О шаблоне</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Название, описание и иконка шаблона
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="template-name">Название шаблона</Label>
          <div className="flex items-center gap-3">
            <Popover open={iconPickerOpen} onOpenChange={setIconPickerOpen}>
              <PopoverTrigger
                type="button"
                aria-label="Выбрать иконку шаблона"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-light)] text-[var(--accent-blue)] transition-colors hover:bg-[var(--accent-blue)]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)]/40"
              >
                <PreviewIcon className="size-5" weight="duotone" />
              </PopoverTrigger>
              <PopoverContent align="start" side="bottom" className="w-auto p-2">
                <div className="grid grid-cols-4 gap-1.5">
                  {TEMPLATE_ICON_OPTIONS.map(({ id, label, Icon }) => {
                    const isSelected = selectedIconId === id;

                    return (
                      <button
                        key={id}
                        type="button"
                        title={label}
                        aria-label={label}
                        onClick={() => {
                          setField("templateIcon", id);
                          setIconPickerOpen(false);
                        }}
                        className={cn(
                          "relative flex size-9 items-center justify-center rounded-lg border-2 transition-colors",
                          isSelected
                            ? "border-[var(--accent-blue)] bg-[var(--accent-light)] text-[var(--accent-blue)]"
                            : "border-transparent bg-[var(--base-blue)] text-[var(--text-secondary)] hover:border-[var(--accent-blue)]/30"
                        )}
                      >
                        {isSelected && (
                          <span className="absolute right-0.5 top-0.5 text-[var(--accent-blue)]">
                            <Check className="size-2.5" weight="bold" />
                          </span>
                        )}
                        <Icon className="size-4" weight={isSelected ? "duotone" : "regular"} />
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
            <Input
              id="template-name"
              className="flex-1"
              value={proposalTitle}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Например: Дизайн + разработка"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="template-description">Описание</Label>
          <Textarea
            id="template-description"
            value={templateDescription}
            onChange={(e) => setField("templateDescription", e.target.value)}
            placeholder="Кратко опишите, для каких проектов подходит шаблон"
            rows={4}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Название КП</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Укажите название коммерческого предложения и адрес страницы
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="proposal-title">Название</Label>
        <Input
          id="proposal-title"
          value={proposalTitle}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Например: Редизайн личного кабинета"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="proposal-slug">URL-адрес КП</Label>
        <div className="flex items-center gap-2">
          <span className="shrink-0 text-sm text-[var(--text-secondary)]">{hostLabel}/</span>
          <Input
            id="proposal-slug"
            value={slug}
            onChange={(e) => setField("slug", slugify(e.target.value))}
            placeholder="project-slug"
          />
        </div>
      </div>
    </div>
  );
}
