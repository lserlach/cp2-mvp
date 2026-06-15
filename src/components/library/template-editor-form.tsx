"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
      <div className={fieldClass}>
        <Label>Название</Label>
        <Input value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} />
      </div>

      <div className={fieldClass}>
        <Label>Описание</Label>
        <Textarea
          value={value.description}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className={fieldClass}>
          <Label>Тип проекта</Label>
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
        </div>
        <div className={fieldClass}>
          <Label>Формат работы</Label>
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
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className={fieldClass}>
          <Label>Мин. стоимость</Label>
          <Input
            type="number"
            value={value.minCost}
            onChange={(e) => onChange({ ...value, minCost: Number(e.target.value) })}
          />
        </div>
        <div className={fieldClass}>
          <Label>Недель</Label>
          <Input
            type="number"
            value={value.estimatedWeeks}
            onChange={(e) => onChange({ ...value, estimatedWeeks: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className={fieldClass}>
        <Label>График оплаты</Label>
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
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Label>Разделы КП</Label>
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
      </div>

      <div className="space-y-3">
        <Label>Базовые этапы</Label>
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
      </div>

      <div className="space-y-3">
        <Label>Команда по умолчанию</Label>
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
      </div>

      <div className="space-y-3">
        <Label>Кейсы по умолчанию</Label>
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
                <p className="text-xs text-[var(--text-secondary)]">{caseItem.industry}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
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
