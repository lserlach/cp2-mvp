import type { Call, CallAnalysis } from "@/types";

export function generateClientAgenda(call: Call, analysis: CallAnalysis): string {
  const agreementLines =
    analysis.agreements.length > 0
      ? ["", "Договорились:", ...analysis.agreements.map((item) => `• ${item}`)]
      : [];

  const lines = [
    `Добрый день! Кратко зафиксировали итоги созвона «${call.title}»:`,
    analysis.nextStep ? `Следующий шаг: ${analysis.nextStep}` : "",
    ...agreementLines,
  ].filter(Boolean);

  if (call.videoUrl) {
    lines.push("", `Запись созвона: ${call.videoUrl}`);
  }

  return lines.join("\n").trim();
}

export function regenerateClientAgenda(call: Call, analysis: CallAnalysis): string {
  return generateClientAgenda(call, analysis);
}
