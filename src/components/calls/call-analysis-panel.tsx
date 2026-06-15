"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowSquareOut, Check, FileText, PaperPlaneRight, Robot, Sparkle } from "@phosphor-icons/react";
import type { Call } from "@/types";
import { CALL_TYPE_LABELS } from "@/types";
import { useCallsStore } from "@/stores/calls-store";
import { useTasksStore } from "@/stores/tasks-store";
import { useAssistantStore } from "@/stores/assistant-store";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { sendClientAgendaToChat, processCallTranscript } from "@/lib/calls/process-call";
import { regenerateClientAgenda } from "@/lib/calls/client-agenda";
import { buildCallAssistantPrompt } from "@/lib/calls/call-assistant-prompt";
import { getCallDisplayTitle } from "@/lib/calls/call-display-title";
import { reviseClientAgenda } from "@/lib/ai/simulator";
import { getCallTranscriptParagraphs } from "@/lib/calls/call-transcript";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { AILoader } from "@/components/shared/ai-loader";
import { formatDateTime } from "@/lib/format";
import { getCallSummaryMarkdown, formatCallCost } from "@/lib/calls/call-summary";
import { CallSummaryContent } from "@/components/calls/call-summary-content";

interface CallAnalysisPanelProps {
  call: Call;
  activeTab?: "analysis" | "transcript";
  onActiveTabChange?: (tab: "analysis" | "transcript") => void;
}

export function CallAnalysisPanel({
  call,
  activeTab: activeTabProp,
  onActiveTabChange,
}: CallAnalysisPanelProps) {
  const analysis = call.analysis;
  const updateClientAgenda = useCallsStore((s) => s.updateClientAgenda);
  const tasks = useTasksStore((s) => s.tasks);
  const openWidget = useAssistantStore((s) => s.openWidget);
  const displayTitle = useMemo(() => getCallDisplayTitle(call, tasks), [call, tasks]);
  const [agendaText, setAgendaText] = useState(analysis?.clientAgenda ?? "");
  const [refinePrompt, setRefinePrompt] = useState("");
  const [sendingAgenda, setSendingAgenda] = useState(false);
  const [activeTabState, setActiveTabState] = useState<"analysis" | "transcript">("analysis");
  const activeTab = activeTabProp ?? activeTabState;
  const setActiveTab = onActiveTabChange ?? setActiveTabState;
  const processingStartedRef = useRef<string | null>(null);
  const {
    loading: processingLoading,
    status: processingStatus,
    run: runProcessing,
    cancel: cancelProcessing,
  } = useAIGeneration();
  const { loading: agendaLoading, run: runAgendaAi } = useAIGeneration();

  const transcriptParagraphs = useMemo(() => getCallTranscriptParagraphs(call), [call]);

  useEffect(() => {
    setAgendaText(analysis?.clientAgenda ?? "");
    setRefinePrompt("");
  }, [call.id, analysis?.clientAgenda]);

  useEffect(() => {
    if (activeTabProp === undefined) {
      setActiveTabState("analysis");
    }
  }, [call.id, activeTabProp]);

  useEffect(() => {
    if (call.analysis) {
      processingStartedRef.current = null;
      return;
    }

    if (call.processingStatus === "processing" && processingStartedRef.current !== call.id) {
      return;
    }

    if (processingStartedRef.current === call.id) return;

    processingStartedRef.current = call.id;
    const targetCallId = call.id;

    void runProcessing(async (signal) => {
      return processCallTranscript(targetCallId, { postAgenda: false, signal });
    }, 2200).then((result) => {
      if (!result && processingStartedRef.current === targetCallId) {
        processingStartedRef.current = null;
        const latest = useCallsStore.getState().getCall(targetCallId);
        if (!latest?.analysis) {
          useCallsStore.getState().updateCall(targetCallId, { processingStatus: "pending" });
        }
      }
    });

    return () => {
      cancelProcessing();
      if (processingStartedRef.current === targetCallId) {
        processingStartedRef.current = null;
      }
    };
    // Only re-run when switching calls or when analysis appears — not on processingStatus changes.
  }, [call.id, call.analysis, cancelProcessing, runProcessing]);

  const handleAgendaChange = (value: string) => {
    setAgendaText(value);
    updateClientAgenda(call.id, value);
  };

  const handleSendAgenda = () => {
    if (!agendaText.trim()) {
      toast.error("Повестка не может быть пустой");
      return;
    }
    setSendingAgenda(true);
    const sent = sendClientAgendaToChat(call.id);
    if (sent) {
      toast.success("Повестка отправлена клиенту в чат");
    } else {
      toast.error("Не удалось отправить повестку");
    }
    setSendingAgenda(false);
  };

  const applyAgendaText = (text: string) => {
    setAgendaText(text);
    updateClientAgenda(call.id, text);
  };

  const handleRegenerateAgenda = async () => {
    if (!analysis) return;
    const result = await runAgendaAi(async (signal) => {
      await new Promise((r) => setTimeout(r, 1200));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      return regenerateClientAgenda(call, analysis);
    }, 1200);
    if (result) {
      applyAgendaText(result);
      toast.success("Повестка перегенерирована");
    }
  };

  const handleRefineAgenda = async () => {
    const instruction = refinePrompt.trim();
    if (!instruction || !agendaText.trim() || !analysis) return;

    const result = await runAgendaAi(async (signal) => {
      await new Promise((r) => setTimeout(r, 1000));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      return reviseClientAgenda({
        analysis,
        currentText: agendaText,
        instruction,
      });
    }, 1000);

    if (result) {
      applyAgendaText(result);
      setRefinePrompt("");
      toast.success("Правки применены");
    }
  };

  const handleRefineKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleRefineAgenda();
    }
  };

  const askAssistantAction = (
    <Button variant="outline" size="sm" onClick={() => openWidget(buildCallAssistantPrompt(call, displayTitle))}>
      <Robot size={14} className="mr-1" />
      Спросить у ассистента
    </Button>
  );

  if (!analysis) {
    return (
      <div className="space-y-4">
        <div className="flex flex-row items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-medium">{displayTitle}</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {formatDateTime(call.date)} · {CALL_TYPE_LABELS[call.type]}
            </p>
          </div>
          {askAssistantAction}
        </div>
        <Card className="border-[var(--border-custom)]">
          <CardContent className="pt-6">
            <AILoader
              status={processingStatus ?? "Загружаем транскрипт и анализируем звонок…"}
              onCancel={processingLoading || call.processingStatus === "processing" ? cancelProcessing : undefined}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-medium">{displayTitle}</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {formatDateTime(call.date)} · {CALL_TYPE_LABELS[call.type]}
          </p>
        </div>
        {askAssistantAction}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="analysis">
            <Sparkle size={16} className="mr-1.5" />
            Саммари
          </TabsTrigger>
          <TabsTrigger value="transcript">
            <FileText size={16} className="mr-1.5" />
            Транскрипт
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analysis" className="mt-4 space-y-4">
          {analysis.clientAgenda && (
            <Card className="app-surface-blue border-0">
              <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
                <CardTitle className="text-lg">Повестка для клиента</CardTitle>
                {call.agendaPosted ? (
                  <Badge className="h-7 shrink-0 rounded-[var(--radius-control)] px-2.5 py-1 gap-1 border-transparent bg-[image:var(--gradient-button)] text-white">
                    <Check size={12} weight="bold" />
                    Отправлено в чат
                  </Badge>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3">
                {call.agendaPosted ? (
                  <p className="whitespace-pre-wrap text-sm text-[var(--text-secondary)]">{agendaText}</p>
                ) : (
                  <>
                    <Textarea
                      value={agendaText}
                      onChange={(e) => handleAgendaChange(e.target.value)}
                      rows={10}
                      disabled={agendaLoading}
                      className="min-h-[200px] resize-y text-sm"
                      placeholder="Текст повестки для клиента…"
                    />
                    <div className="flex gap-2">
                      <Input
                        value={refinePrompt}
                        onChange={(e) => setRefinePrompt(e.target.value)}
                        onKeyDown={handleRefineKeyDown}
                        disabled={agendaLoading || !agendaText.trim()}
                        placeholder="Промпт: сделай короче, добавь про сроки..."
                        className="h-9 flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        disabled={agendaLoading || !refinePrompt.trim() || !agendaText.trim()}
                        onClick={() => void handleRefineAgenda()}
                      >
                        Применить
                      </Button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={agendaLoading}
                        onClick={() => void handleRegenerateAgenda()}
                      >
                        <Sparkle size={14} className="mr-1.5" />
                        {agendaLoading ? "Генерация…" : "Перегенерировать"}
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSendAgenda}
                        disabled={sendingAgenda || agendaLoading || !agendaText.trim()}
                      >
                        <PaperPlaneRight size={14} className="mr-1.5" />
                        {sendingAgenda ? "Отправка…" : "Отправить клиенту"}
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          <Card className="border-[var(--border-custom)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Содержание звонка</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-[var(--radius-control)] bg-[var(--accent-light)]/60 px-3 py-2.5">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Сроки</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{analysis.deadlines || "—"}</p>
                </div>
                <div className="rounded-[var(--radius-control)] bg-[var(--accent-light)]/60 px-3 py-2.5">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Стоимость</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{formatCallCost(analysis)}</p>
                </div>
                <div className="rounded-[var(--radius-control)] bg-[var(--accent-light)]/60 px-3 py-2.5">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Формат</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{analysis.workFormat || "—"}</p>
                </div>
              </div>
              <CallSummaryContent markdown={getCallSummaryMarkdown(analysis)} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transcript" className="mt-4">
          <Card className="border-[var(--border-custom)]">
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
              <CardTitle className="text-sm">Транскрипт из Notion</CardTitle>
              {call.notionUrl && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(call.notionUrl, "_blank")}
                >
                  <ArrowSquareOut size={14} className="mr-1" />
                  Открыть в Notion
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {transcriptParagraphs.length > 0 ? (
                <div className="max-h-[480px] space-y-3 overflow-y-auto">
                  {transcriptParagraphs.map((paragraph, index) => (
                    <div
                      key={index}
                      className="rounded-[var(--radius-control)] border-l-[3px] border-[var(--accent-blue)] bg-[var(--base-blue)] px-3 py-2.5"
                    >
                      <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                        {paragraph}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Транскрипт недоступен"
                  description="Транскрипт появится после обработки звонка"
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
