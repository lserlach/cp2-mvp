"use client";

import { useMemo, useState } from "react";
import { WIZARD_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { slugify } from "@/lib/format";
import { getPublicProposalHostLabel } from "@/lib/proposal-url";
import {
  DEFAULT_TEMPLATE_ICON,
  TEMPLATE_ICON_OPTIONS,
  type TemplateIconId,
} from "@/lib/proposals/template-icons";
import { cn } from "@/lib/utils";
import { Check } from "@phosphor-icons/react";

export function StepBasics() {
  const { mode, proposalTitle, templateDescription, templateIcon, slug, amoUrl, setField } = useWizardFields((s) => ({
    mode: s.mode,
    proposalTitle: s.proposalTitle,
    templateDescription: s.templateDescription,
    templateIcon: s.templateIcon,
    slug: s.slug,
    amoUrl: s.amoUrl,
    setField: s.setField,
  }));
  const hostLabel = useMemo(() => getPublicProposalHostLabel(), []);
  const isTemplate = mode === "template";
  const selectedIconId = (templateIcon || DEFAULT_TEMPLATE_ICON) as TemplateIconId;
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  const handleTitleChange = (value: string) => {
    setField("proposalTitle", value);

    if (!isTemplate && !slugTouched) {
      const nextSlug = slugify(value);
      if (nextSlug) setField("slug", nextSlug);
    }
  };

  const handleSlugChange = (value: string) => {
    setSlugTouched(true);
    setField("slug", slugify(value));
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

        <FormField label="Название шаблона" hint={WIZARD_FIELD_HINTS.templateName}>
          <div className="flex items-center gap-3">
            <Popover open={iconPickerOpen} onOpenChange={setIconPickerOpen}>
              <PopoverTrigger
                type="button"
                aria-label="Выбрать иконку шаблона"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-light)] text-[var(--accent-blue)] transition-colors hover:bg-[var(--accent-blue)]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)]/40"
              >
                {TEMPLATE_ICON_OPTIONS.map(({ id, Icon }) =>
                  id === selectedIconId ? (
                    <Icon key={id} className="size-5" weight="duotone" />
                  ) : null
                )}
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
        </FormField>

        <FormField label="Описание" hint={WIZARD_FIELD_HINTS.templateDescription}>
          <Textarea
            id="template-description"
            value={templateDescription}
            onChange={(e) => setField("templateDescription", e.target.value)}
            placeholder="Кратко опишите, для каких проектов подходит шаблон"
            rows={4}
          />
        </FormField>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Название КП</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Укажите название коммерческого предложения, адрес страницы и ссылку на сделку в AmoCRM
        </p>
      </div>

      <FormField label="Название" hint={WIZARD_FIELD_HINTS.proposalTitle}>
        <Input
          id="proposal-title"
          value={proposalTitle}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Например: Редизайн личного кабинета"
        />
      </FormField>

      <FormField label="Ссылка на AmoCRM" hint={WIZARD_FIELD_HINTS.amoUrl}>
        <Input
          id="proposal-amo-url"
          type="url"
          value={amoUrl}
          onChange={(e) => setField("amoUrl", e.target.value)}
          placeholder="https://example.amocrm.ru/leads/detail/12345678"
        />
      </FormField>

      <FormField label="URL-адрес КП" hint={WIZARD_FIELD_HINTS.slug}>
        <div className="flex items-center gap-2">
          <span className="shrink-0 text-sm text-[var(--text-secondary)]">{hostLabel}/</span>
          <Input
            id="proposal-slug"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="project-00"
          />
        </div>
      </FormField>
    </div>
  );
}
