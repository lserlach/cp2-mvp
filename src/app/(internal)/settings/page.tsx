"use client";

import { useMemo, useEffect } from "react";
import {
  ArrowsClockwise,
  CloudArrowDown,
  Gear,
  LinkSimple,
  Notebook,
  Plugs,
  Trash,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useSettingsStore } from "@/stores/settings-store";
import { useProposalsStore } from "@/stores/proposals-store";
import { getPublicProposalUrl } from "@/lib/proposal-url";
import { getDefaultSlugExample, normalizeSlugPrefix } from "@/lib/proposals/default-slug";
import { useLibraryStore } from "@/stores/library-store";
import { SETTINGS_FIELD_HINTS } from "@/lib/library/form-field-hints";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SettingsPage() {
  const {
    proposalSettings,
    notionIntegration,
    updateProposalSettings,
    updateNotionIntegration,
    resetAllData,
    reloadSeedData,
  } = useSettingsStore();
  const templates = useLibraryStore((s) => s.templates);
  const paymentSchedules = useLibraryStore((s) => s.paymentSchedules);
  const proposals = useProposalsStore((s) => s.proposals);
  const exampleDefaultSlug = useMemo(
    () =>
      getDefaultSlugExample(
        proposalSettings.defaultSlug,
        proposals.map((proposal) => proposal.slug)
      ),
    [proposalSettings.defaultSlug, proposals]
  );

  useEffect(() => {
    const normalized = normalizeSlugPrefix(proposalSettings.defaultSlug);
    if (normalized !== proposalSettings.defaultSlug) {
      updateProposalSettings({ defaultSlug: normalized });
    }
  }, [proposalSettings.defaultSlug, updateProposalSettings]);

  const handleResetAll = () => {
    resetAllData();
    toast.success("Все данные прототипа сброшены");
  };

  const handleReloadSeed = () => {
    reloadSeedData();
    toast.success("Демо-данные перезагружены");
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-[var(--text-primary)]">Настройки</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Интеграция с Notion и параметры коммерческих предложений
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Plugs size={20} className="text-[var(--accent-blue)]" />
          <h3 className="text-lg font-semibold">Интеграции</h3>
        </div>
        <Card className="max-w-2xl">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Notebook size={20} className="text-[var(--accent-blue)]" />
                <CardTitle className="text-base">Notion</CardTitle>
              </div>
              <Badge variant={notionIntegration.enabled ? "default" : "outline"}>
                {notionIntegration.enabled ? "Подключено" : "Не подключено"}
              </Badge>
            </div>
            <CardDescription>
              Синхронизация шаблонов, контент-блоков и документации для сборки КП
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={notionIntegration.enabled}
                onCheckedChange={(enabled) => updateNotionIntegration({ enabled })}
              />
              <Label className="text-sm">
                {notionIntegration.enabled ? "Интеграция активна" : "Интеграция отключена"}
              </Label>
            </div>
            <FormField label="URL workspace Notion" hint={SETTINGS_FIELD_HINTS.notionWorkspace}>
              <Input
                id="notion-workspace"
                value={notionIntegration.workspaceUrl}
                onChange={(e) => updateNotionIntegration({ workspaceUrl: e.target.value })}
                placeholder="https://www.notion.so/your-workspace"
                disabled={!notionIntegration.enabled}
              />
            </FormField>
          </CardContent>
        </Card>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Gear size={20} className="text-[var(--accent-blue)]" />
          <h3 className="text-lg font-semibold">Настройки КП</h3>
        </div>
        <Card>
          <CardContent className="grid gap-x-4 gap-y-5 pt-6 md:grid-cols-2">
            <FormField label="Домен публичных ссылок" hint={SETTINGS_FIELD_HINTS.publicDomain}>
              <Input value={proposalSettings.domain} onChange={(e) => updateProposalSettings({ domain: e.target.value })} />
            </FormField>
            <FormField
              label="Префикс slug по умолчанию"
              hint={`${SETTINGS_FIELD_HINTS.slugPrefix} Новые КП получают slug вида ${proposalSettings.defaultSlug || "project"}-00, ${proposalSettings.defaultSlug || "project"}-01 и т.д.`}
            >
              <Input
                value={proposalSettings.defaultSlug}
                onChange={(e) => updateProposalSettings({ defaultSlug: normalizeSlugPrefix(e.target.value) })}
                placeholder="project"
              />
            </FormField>
            <FormField label="Шаблон по умолчанию" hint={SETTINGS_FIELD_HINTS.defaultTemplate}>
              <Select value={proposalSettings.defaultTemplateId} onValueChange={(v) => v && updateProposalSettings({ defaultTemplateId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {templates.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="График оплаты по умолчанию" hint={SETTINGS_FIELD_HINTS.defaultPaymentSchedule}>
              <Select value={proposalSettings.defaultPaymentScheduleId} onValueChange={(v) => v && updateProposalSettings({ defaultPaymentScheduleId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {paymentSchedules.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Автоматически формировать PDF при публикации" hint={SETTINGS_FIELD_HINTS.autoPdf} className="md:col-span-2">
              <div className="flex items-center gap-2">
                <Switch checked={proposalSettings.autoCreatePdf} onCheckedChange={(v) => updateProposalSettings({ autoCreatePdf: v })} />
              </div>
            </FormField>
            <div className="md:col-span-2 flex items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-light)] px-3 py-2 text-sm text-[var(--accent-blue)]">
              <LinkSimple size={16} />
              Пример ссылки для нового КП: {getPublicProposalUrl(exampleDefaultSlug, proposalSettings.domain)}
            </div>
          </CardContent>
        </Card>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CloudArrowDown size={20} className="text-[var(--warning)]" />
          <h3 className="text-lg font-semibold">Сброс прототипа</h3>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          Действия для демо-режима. Используйте перед показом или тестированием сценариев.
        </p>
        <div className="flex flex-wrap gap-3">
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" />}>
              <ArrowsClockwise size={16} className="mr-1.5" />
              Перезагрузить демо-данные
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Перезагрузить демо-данные?</AlertDialogTitle>
                <AlertDialogDescription>
                  КП и библиотека вернутся к исходным seed-значениям. Настройки Notion сохранятся.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={handleReloadSeed}>Перезагрузить</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive" />}>
              <Trash size={16} className="mr-1.5" />
              Полный сброс данных
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Полностью сбросить прототип?</AlertDialogTitle>
                <AlertDialogDescription>
                  Удалятся все локальные данные: КП, библиотека и черновики мастера. Настройки Notion сохранятся.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetAll}>Сбросить всё</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>
    </div>
  );
}
