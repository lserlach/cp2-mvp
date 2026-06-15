import type { Call } from "@/types";
import { formatDateTime } from "@/lib/format";

export function buildCallAssistantPrompt(call: Call, displayTitle?: string): string {
  const title = displayTitle ?? call.title;
  return `Расскажи ключевое из созвона «${title}» (${formatDateTime(call.date)}): договорённости, сроки, бюджет и следующий шаг.`;
}
