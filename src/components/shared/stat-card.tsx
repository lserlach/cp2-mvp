import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  value: string | number;
  label: string;
  delta?: string;
  deltaPositive?: boolean;
  icon?: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  tone?: "default" | "brand";
}

export function StatCard({
  value,
  label,
  delta,
  deltaPositive,
  icon,
  href,
  onClick,
  className,
  tone = "default",
}: StatCardProps) {
  const isBrand = tone === "brand";

  const content = (
    <div
      className={cn(
        "app-card p-5 transition-colors hover:border-[var(--accent-blue)]/30",
        (href || onClick) && "cursor-pointer",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p
            className={cn(
              "text-2xl font-medium tracking-tight",
              isBrand ? "text-[#fcfdff]" : "text-[var(--text-primary)]"
            )}
          >
            {value}
          </p>
          <p
            className={cn(
              "mt-1 text-sm",
              isBrand ? "text-white/75" : "text-[var(--text-secondary)]"
            )}
          >
            {label}
          </p>
          {delta && (
            <p
              className={cn(
                "mt-2 text-xs font-medium",
                deltaPositive ? "text-[var(--success)]" : "text-[var(--error)]"
              )}
            >
              {delta}
            </p>
          )}
        </div>
        {icon && (
          <div className={isBrand ? "text-white/90" : "text-[var(--accent-blue)]"}>{icon}</div>
        )}
      </div>
    </div>
  );

  if (href) return <Link href={href}>{content}</Link>;
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="w-full text-left">
        {content}
      </button>
    );
  }
  return content;
}
