import {
  Phone,
  FileText,
  ChatCircle,
  MagnifyingGlass,
  SealCheck,
  type Icon,
} from "@phosphor-icons/react";
import type { TaskType } from "@/types";
import { isScheduledCallTask, taskTypeToCategory } from "@/types";
import { cn } from "@/lib/utils";

const TASK_ICON_COMPONENTS: Record<TaskType, Icon> = {
  prepare_proposal: FileText,
  review_proposal: FileText,
  ping_client: ChatCircle,
  reply_message: ChatCircle,
  call: Phone,
  process_transcript: Phone,
  seo_check: MagnifyingGlass,
  close_deal: SealCheck,
};

export function getTaskIconColor(type: TaskType, isPreliminary?: boolean): string {
  const category = taskTypeToCategory(type);
  if (category === "call") {
    if (type === "process_transcript") return "text-[var(--error)]";
    return isPreliminary ? "text-[var(--warning)]" : "text-[var(--error)]";
  }
  if (category === "contact") return "text-[var(--accent-blue)]";
  if (category === "proposal") return "text-[var(--accent-purple)]";
  if (category === "closure") return "text-[var(--success)]";
  return "text-[var(--text-secondary)]";
}

export function TaskTypeIcon({
  type,
  size = 11,
  weight,
  isPreliminary,
}: {
  type: TaskType;
  size?: number;
  weight?: "regular" | "fill";
  isPreliminary?: boolean;
}) {
  const IconComponent = TASK_ICON_COMPONENTS[type];
  const iconWeight =
    weight ??
    (isScheduledCallTask(type) && isPreliminary ? "regular" : "fill");
  return (
    <IconComponent
      size={size}
      weight={iconWeight}
      className={cn("shrink-0", getTaskIconColor(type, isPreliminary))}
    />
  );
}
