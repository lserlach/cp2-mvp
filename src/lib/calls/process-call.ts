import type { Call, CallAnalysis, MessageChannel } from "@/types";
import { branding } from "@/config/branding";
import { analyzeCall, fetchSimulatedTranscript } from "@/lib/ai/simulator";
import { useCallsStore } from "@/stores/calls-store";
import { useDealsStore } from "@/stores/deals-store";
import { generateId } from "@/lib/store-utils";

const PROCESSING_DELAY_MS = 2200;

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

function resolveDealChannel(dealId: string): MessageChannel {
  const messages = useDealsStore.getState().getDealMessages(dealId);
  const lastChat = [...messages].reverse().find((m) => m.kind !== "task_completed");
  return lastChat?.channel ?? "telegram";
}

function postClientAgenda(call: Call, analysis: CallAnalysis): void {
  const channel = resolveDealChannel(call.dealId);
  useDealsStore.getState().addMessage({
    dealId: call.dealId,
    author: branding.user.name,
    isClient: false,
    channel,
    text: analysis.clientAgenda,
    createdAt: new Date().toISOString(),
    read: true,
  });
}

export function sendClientAgendaToChat(callId: string): boolean {
  const { getCall, updateCall } = useCallsStore.getState();
  const call = getCall(callId);
  if (!call?.analysis?.clientAgenda?.trim() || call.agendaPosted) return false;

  postClientAgenda(call, call.analysis);
  updateCall(callId, { agendaPosted: true });
  return true;
}

export interface ProcessCallOptions {
  postAgenda?: boolean;
  signal?: AbortSignal;
}

export async function processCallTranscript(
  callId: string,
  options: ProcessCallOptions = {}
): Promise<CallAnalysis | null> {
  const { postAgenda, signal } = options;
  const { getCall, updateCall, setCallAnalysis } = useCallsStore.getState();
  const call = getCall(callId);
  if (!call) return null;

  updateCall(callId, { processingStatus: "processing" });

  try {
    await delay(PROCESSING_DELAY_MS, signal);

    const transcript = fetchSimulatedTranscript(call);
    if (!call.notes?.trim()) {
      updateCall(callId, { notes: transcript });
    }

    const analysis = analyzeCall(callId);
    setCallAnalysis(callId, analysis);

    if (postAgenda === true && analysis.clientAgenda && !call.agendaPosted) {
      postClientAgenda({ ...call, analysis }, analysis);
      updateCall(callId, { agendaPosted: true });
    } else if (postAgenda !== true) {
      updateCall(callId, { agendaPosted: false });
    }

    useDealsStore.getState().addActivity({
      id: generateId("act"),
      type: "transcript_added",
      dealId: call.dealId,
      title: "Транскрипция обработана",
      description: call.title,
      createdAt: new Date().toISOString(),
      read: false,
    });

    return analysis;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      updateCall(callId, { processingStatus: call.analysis ? "processed" : "pending" });
      return null;
    }
    updateCall(callId, { processingStatus: "pending" });
    throw error;
  }
}
