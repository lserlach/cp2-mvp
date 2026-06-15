import type { Call } from "@/types";
import { fetchSimulatedTranscript } from "@/lib/ai/simulator";

const TIMESTAMP_PREFIX_PATTERN = /^\d{1,2}:\d{2}\s+/;
const SPEAKER_PREFIX_PATTERN = /^[^:]+:\s+/;

function stripLegacyTranscriptLine(line: string): string {
  let text = line.trim();
  text = text.replace(TIMESTAMP_PREFIX_PATTERN, "");
  text = text.replace(SPEAKER_PREFIX_PATTERN, "");
  return text.trim();
}

export function normalizeTranscriptParagraphs(text: string): string[] {
  const blocks = text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length > 1) {
    return blocks;
  }

  const lines = text
    .split("\n")
    .map((line) => stripLegacyTranscriptLine(line))
    .filter(Boolean);

  if (lines.length === 0) return [];

  const paragraphs: string[] = [];
  for (let index = 0; index < lines.length; index += 2) {
    paragraphs.push(lines.slice(index, index + 2).join(" "));
  }

  return paragraphs;
}

export function getCallTranscriptText(call: Call): string {
  if (call.notes?.trim()) return call.notes.trim();
  if (call.analysis || call.processingStatus === "processed") {
    return fetchSimulatedTranscript(call);
  }
  return "";
}

export function getCallTranscriptParagraphs(call: Call): string[] {
  const text = getCallTranscriptText(call);
  if (!text) return [];
  return normalizeTranscriptParagraphs(text);
}
