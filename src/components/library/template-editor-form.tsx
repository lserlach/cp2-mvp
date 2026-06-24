"use client";

import { TEMPLATE_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  TEMPLATE_CONTENT_SECTION_TYPES,
  createDefaultTemplateSections,
} from "@/lib/proposals/service-template";
import { PAYMENT_SCHEDULE_FORMAT_LABELS } from "@/lib/proposals/payment-schedule";
import type {
  BlockType,
  CaseStudy,
  ContentBlock,
  Employee,
  LibraryStage,
  PaymentSchedule,
  PaymentScheduleFormat,
  ProposalType,
  ServiceTemplate,
  TemplateSection,
  WorkFormat,
} from "@/types";
import { DEFAULT_SECTIONS, isRequiredBlockType } from "@/types";

const proposalTypeLabels: Record<ProposalType, string> = {
  design: "Дизайн",
  development: "Разработка",
  design_development: "Дизайн + разработка",
  other: "Другое",
};

const workFormatLabels: Record<WorkFormat, string> = {
  design_first: "Design-first",
  exact_estimate: "Точная смета",
  approximate_dev_estimate: "Ориентир по разработке",
  standard: "Стандарт",
  custom: "Индивидуальный",
};

interface TemplateEditorFormProps {
  value: Omit<ServiceTemplate, "id">;
  onChange: (value: Omit<ServiceTemplate, "id">) => void;
  stages: LibraryStage[];
  employees: Employee[];
  cases: CaseStudy[];
  paymentSchedules: PaymentSchedule[];
  contentBlocks: ContentBlock[];
  fieldClass?: string;
  formClass?: string;
}

function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function TemplateEditorForm({
  value,
  onChange,
  stages,
  employees,
  cases,
  paymentSchedules,
  contentBlocks,
  fieldClass = "space-y-2",
  formClass = "space-y-5",
}: TemplateEditorFormProps) {
  const sortedSections = [...value.sections].sort((a, b) => a.order - b.order);

  const updateSection = (type: BlockType, patch: Partial<TemplateSection>) => {
    onChange({
      ...value,
      sections: value.sections.map((section) =>
        section.type === type ? { ...section, ...patch } : section
      ),
    });
  };

  const toggleStage = (stageId: string) => {
    onChange({ ...value, stageIds: toggleId(value.stageIds, stageId) });
  };

  const resetSections = () => {
    onChange({ ...value, sections: createDefaultTemplateSections() });
  };

  return (
    <div className={formClass}>
      <FormField label="Название" hint={TEMPLATE_FIELD_HINTS.name} className={fieldClass}>
        <Input value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} />
      </FormField>

      <FormField label="Описание" hint={TEMPLATE_FIELD_HINTS.description} className={fieldClass}>
        <Textarea
          value={value.description}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Тип проекта" hint={TEMPLATE_FIELD_HINTS.projectType} className={fieldClass}>
          <Select
            value={value.type}
            onValueChange={(next) => next && onChange({ ...value, type: next as ProposalType })}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(proposalTypeLabels).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Формат работы" hint={TEMPLATE_FIELD_HINTS.workFormat} className={fieldClass}>
          <Select
            value={value.workFormat}
            onValueChange={(next) => next && onChange({ ...value, workFormat: next as WorkFormat })}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(workFormatLabels).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Мин. стоимость" hint={TEMPLATE_FIELD_HINTS.minCost} className={fieldClass}>
          <Input
            type="number"
            value={value.minCost}
            onChange={(e) => onChange({ ...value, minCost: Number(e.target.value) })}
          />
        </FormField>
        <FormField label="Недель" hint={TEMPLATE_FIELD_HINTS.weeks} className={fieldClass}>
          <Input
            type="number"
            value={value.estimatedWeeks}
            onChange={(e) => onChange({ ...value, estimatedWeeks: Number(e.target.value) })}
          />
        </FormField>
      </div>

      <FormField label="График оплаты" hint={TEMPLATE_FIELD_HINTS.paymentSchedule} className={fieldClass}>
        <Select
          value={value.paymentScheduleFormat ?? "fifty_fifty"}
          onValueChange={(next) => {
            if (!next) return;
            const format = next as PaymentScheduleFormat;
            onChange({
              ...value,
              paymentScheduleFormat: format,
              paymentScheduleId: format === "custom" ? "pay-4" : "pay-1",
            });
          }}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {(Object.keys(PAYMENT_SCHEDULE_FORMAT_LABELS) as PaymentScheduleFormat[]).map((format) => (
              <SelectItem key={format} value={format}>
                {PAYMENT_SCHEDULE_FORMAT_LABELS[format]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="Разделы КП" hint={TEMPLATE_FIELD_HINTS.sections}>
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            className="text-xs text-[var(--accent-blue)] hover:underline"
            onClick={resetSections}
          >
            Сбросить
          </button>
        </div>
        <div className="space-y-2 rounded-[var(--radius-control)] bg-[var(--base-blue)]/40 p-3">
          {sortedSections.map((section) => {
            const required = isRequiredBlockType(section.type);
            const canPickContent = TEMPLATE_CONTENT_SECTION_TYPES.includes(section.type);
            const blocksForType = contentBlocks.filter((block) => block.type === section.type);

            return (
              <div key={section.type} className="space-y-2 rounded-[var(--radius-control)] bg-white p-3">
                <label className="flex items-start gap-3">
                  <Checkbox
                    checked={section.enabled}
                    disabled={required}
                    onCheckedChange={(checked) =>
                      updateSection(section.type, { enabled: checked === true })
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--text-primary)]">{section.title}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{section.type}</p>
                  </div>
                </label>
                {section.enabled && canPickContent && blocksForType.length > 0 ? (
                  <Select
                    value={section.contentBlockId ?? "__none__"}
                    onValueChange={(next) =>
                      updateSection(section.type, {
                        contentBlockId:
                          !next || next === "__none__" ? undefined : next,
                      })
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Контент-блок (необязательно)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">Без привязки</SelectItem>
                      {blocksForType.map((block) => (
                        <SelectItem key={block.id} value={block.id}>{block.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : null}
              </div>
            );
          })}
        </div>
      </FormField>

      <FormField label="Базовые этапы" hint={TEMPLATE_FIELD_HINTS.defaultStages}>
        <div className="grid gap-2 sm:grid-cols-2">
          {stages.map((stage) => (
            <label
              key={stage.id}
              className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] bg-[var(--base-blue)]/40 p-3"
            >
              <Checkbox
                checked={value.stageIds.includes(stage.id)}
                onCheckedChange={() => toggleStage(stage.id)}
              />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{stage.name}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {stage.durationDays} раб. дн. · {stage.cost.toLocaleString("ru-RU")} ₽
                </p>
              </div>
            </label>
          ))}
        </div>
      </FormField>

      <FormField label="Команда по умолчанию" hint={TEMPLATE_FIELD_HINTS.defaultTeam}>
        <div className="grid gap-2 sm:grid-cols-2">
          {employees.map((employee) => (
            <label
              key={employee.id}
              className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] bg-[var(--base-blue)]/40 p-3"
            >
              <Checkbox
                checked={value.teamIds.includes(employee.id)}
                onCheckedChange={() =>
                  onChange({ ...value, teamIds: toggleId(value.teamIds, employee.id) })
                }
              />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{employee.name}</p>
                <p className="text-xs text-[var(--accent-blue)]">{employee.role}</p>
              </div>
            </label>
          ))}
        </div>
      </FormField>

      <FormField label="Кейсы по умолчанию" hint={TEMPLATE_FIELD_HINTS.defaultCases}>
        <div className="grid gap-2 sm:grid-cols-2">
          {cases.map((caseItem) => (
            <label
              key={caseItem.id}
              className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] bg-[var(--base-blue)]/40 p-3"
            >
              <Checkbox
                checked={value.caseIds.includes(caseItem.id)}
                onCheckedChange={() =>
                  onChange({ ...value, caseIds: toggleId(value.caseIds, caseItem.id) })
                }
              />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{caseItem.title}</p>
                <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">{caseItem.description}</p>
              </div>
            </label>
          ))}
        </div>
      </FormField>
    </div>
  );
}

export function getDefaultSectionTitles(): Record<BlockType, string> {
  return DEFAULT_SECTIONS.reduce(
    (acc, section) => {
      acc[section.type] = section.title;
      return acc;
    },
    {} as Record<BlockType, string>
  );
}
