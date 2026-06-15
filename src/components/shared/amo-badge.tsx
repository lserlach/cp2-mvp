import { ArrowSquareOut } from "@phosphor-icons/react";

interface AmoBadgeProps {
  url?: string;
  onOpen?: () => void;
}

export function AmoBadge({ url, onOpen }: AmoBadgeProps) {
  return (
    <button
      type="button"
      onClick={() => (onOpen ? onOpen() : url && window.open(url, "_blank"))}
      className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-blue)]/10 px-2 py-0.5 text-xs font-medium text-[var(--accent-blue)] hover:bg-[var(--accent-blue)]/20 transition-colors"
    >
      AmoCRM
      <ArrowSquareOut size={12} />
    </button>
  );
}
