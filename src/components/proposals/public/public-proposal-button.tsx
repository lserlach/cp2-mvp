"use client";

import { cn } from "@/lib/utils";

type PublicProposalButtonVariant = "primary" | "white" | "light" | "ghost-blue" | "ghost-white";

interface PublicProposalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PublicProposalButtonVariant;
  children: React.ReactNode;
}

export function PublicProposalButton({
  variant = "primary",
  className,
  children,
  ...props
}: PublicProposalButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "cp-btn",
        variant === "primary" && "cp-btn-primary",
        variant === "white" && "cp-btn-white",
        variant === "light" && "cp-btn-light",
        variant === "ghost-blue" && "cp-btn-ghost-blue",
        variant === "ghost-white" && "cp-btn-ghost-white",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
