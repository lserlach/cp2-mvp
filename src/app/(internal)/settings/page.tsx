"use client";

import { useState } from "react";
import {
  ArrowsClockwise,
  Buildings,
  CloudArrowDown,
  Gear,
  LinkSimple,
  Plugs,
  Robot,
  Trash,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useSettingsStore } from "@/stores/settings-store";
import { getPublicProposalUrl } from "@/lib/proposal-url";
import { useAppStore } from "@/stores/app-store";
import { useLibraryStore } from "@/stores/library-store";
import { formatDateTime } from "@/lib/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
    company,
    proposalSettings,
    updateCompany,
    updateProposalSettings,
    resetAllData,
    reloadSeedData,
    clearAIChats,
  } = useSettingsStore();
  const templates = useLibraryStore((s) => s.templates);
  const paymentSchedules = useLibraryStore((s) => s.paymentSchedules);
  const lastSyncAt = useAppStore((s) => s.lastSyncAt);
  const isSyncing = useAppStore((s) => s.isSyncing);
  const syncWithAmo = useAppStore((s) => s.syncWithAmo);

  const [integrations, setIntegrations] = useState({
    amo: true,
    notion: true,
    telegram: false,
  });

  const handleResetAll = () => {
    resetAllData();
    toast.success("Все данные прототипа сброшены");
  };

  const handleReloadSeed = () => {
    reloadSeedData();
    toast.success("Демо-данные перезагружены");
  };

  const handleClearChats = () => {
    clearAIChats();
    toast.success("История AI-чатов очищена");
  };

  const handleAmoSync = async () => {
    await syncWithAmo();
    toast.success("Сделки обновлены из AmoCRM");
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-[var(--text-primary)]">Настройки</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Интеграции, данные компании и параметры коммерческих предложений
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Plugs size={20} className="text-[var(--accent-blue)]" />
          <h3 className="text-lg font-semibold">Интеграции</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { key: "amo" as const, title: "AmoCRM", desc: "Сделки, статусы и ссылки на карточки", connected: integrations.amo },
            { key: "notion" as const, title: "Notion", desc: "Транскрипты звонков и заметки", connected: integrations.notion },
            { key: "telegram" as const, title: "Telegram", desc: "Уведомления о просмотрах КП", connected: integrations.telegram },
          ].map((item) => (
            <Card key={item.key}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <Badge variant={item.connected ? "default" : "outline"}>
                    {item.connected ? "Подключено" : "Не подключено"}
                  </Badge>
                </div>
                <CardDescription>{item.desc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={item.connected}
                    onCheckedChange={(v) => setIntegrations({ ...integrations, [item.key]: v })}
                  />
                  <Label className="text-sm">{item.connected ? "Активна" : "Отключена"}</Label>
                </div>
                {item.key === "amo" && item.connected && (
                  <>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Последняя синхронизация: {formatDateTime(lastSyncAt)}
                    </p>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => void handleAmoSync()}
                      disabled={isSyncing}
                    >
                      <ArrowsClockwise size={16} className={isSyncing ? "animate-spin" : ""} />
                      {isSyncing ? "Синхронизация..." : "Синхронизировать с AmoCRM"}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Buildings size={20} className="text-[var(--accent-blue)]" />
          <h3 className="text-lg font-semibold">Данные компании</h3>
        </div>
        <Card>
          <CardContent className="grid gap-4 pt-6 md:grid-cols-2">
            <div><Label>Название</Label><Input value={company.name} onChange={(e) => updateCompany({ name: e.target.value })} /></div>
            <div><Label>Email</Label><Input value={company.email} onChange={(e) => updateCompany({ email: e.target.value })} /></div>
            <div><Label>Telegram</Label><Input value={company.telegram} onChange={(e) => updateCompany({ telegram: e.target.value })} /></div>
            <div><Label>MAX</Label><Input value={company.max} onChange={(e) => updateCompany({ max: e.target.value })} /></div>
            <div><Label>Сайт</Label><Input value={company.website} onChange={(e) => updateCompany({ website: e.target.value })} /></div>
            <div><Label>Гарантийный период</Label><Input value={company.warrantyPeriod} onChange={(e) => updateCompany({ warrantyPeriod: e.target.value })} /></div>
            <div className="md:col-span-2"><Label>Подпись по умолчанию</Label><Textarea value={company.defaultSignature} onChange={(e) => updateCompany({ defaultSignature: e.target.value })} /></div>
            <div className="md:col-span-2"><Label>Контакты в КП</Label><Input value={company.proposalContacts} onChange={(e) => updateCompany({ proposalContacts: e.target.value })} /></div>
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
          <CardContent className="grid gap-4 pt-6 md:grid-cols-2">
            <div><Label>Домен публичных ссылок</Label><Input value={proposalSettings.domain} onChange={(e) => updateProposalSettings({ domain: e.target.value })} /></div>
            <div><Label>Slug по умолчанию</Label><Input value={proposalSettings.defaultSlug} onChange={(e) => updateProposalSettings({ defaultSlug: e.target.value })} /></div>
            <div>
              <Label>Шаблон по умолчанию</Label>
              <Select value={proposalSettings.defaultTemplateId} onValueChange={(v) => v && updateProposalSettings({ defaultTemplateId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {templates.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>График оплаты по умолчанию</Label>
              <Select value={proposalSettings.defaultPaymentScheduleId} onValueChange={(v) => v && updateProposalSettings({ defaultPaymentScheduleId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {paymentSchedules.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2"><Label>Контакты по умолчанию</Label><Input value={proposalSettings.defaultContacts} onChange={(e) => updateProposalSettings({ defaultContacts: e.target.value })} /></div>
            <div className="flex items-center gap-2">
              <Switch checked={proposalSettings.autoCreatePdf} onCheckedChange={(v) => updateProposalSettings({ autoCreatePdf: v })} />
              <Label>Автоматически формировать PDF при публикации</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={proposalSettings.createSeoTask} onCheckedChange={(v) => updateProposalSettings({ createSeoTask: v })} />
              <Label>Создавать SEO-задачу после публикации</Label>
            </div>
            <div className="md:col-span-2 flex items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-light)] px-3 py-2 text-sm text-[var(--accent-blue)]">
              <LinkSimple size={16} />
              Пример ссылки: {getPublicProposalUrl(proposalSettings.defaultSlug, proposalSettings.domain)}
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
                  Сделки, КП и библиотека вернутся к исходным seed-значениям. Настройки компании сохранятся.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={handleReloadSeed}>Перезагрузить</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" />}>
              <Robot size={16} className="mr-1.5" />
              Очистить AI-чаты
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Очистить историю AI-ассистента?</AlertDialogTitle>
                <AlertDialogDescription>
                  Все чаты будут удалены. Действие необратимо.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearChats}>Очистить</AlertDialogAction>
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
                  Удалятся все локальные данные: сделки, задачи, звонки, КП, библиотека и AI-чаты. Настройки компании сохранятся.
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
