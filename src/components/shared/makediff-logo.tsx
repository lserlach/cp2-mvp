import { cn } from "@/lib/utils";

export type MakeDiffLogoVariant = "full" | "mark";
export type MakeDiffLogoTone = "default" | "light";

interface MakeDiffLogoProps {
  variant?: MakeDiffLogoVariant;
  className?: string;
  /** Light assets for dark / gradient backgrounds */
  tone?: MakeDiffLogoTone;
  /** Accessible label for screen readers */
  alt?: string;
}

const LOGO_SOURCES: Record<
  MakeDiffLogoVariant,
  Record<MakeDiffLogoTone, { src: string; width: number; height: number }>
> = {
  full: {
    default: { src: "/branding/logo-full.svg", width: 98, height: 28 },
    light: { src: "/branding/logo-full-light.svg", width: 98, height: 28 },
  },
  mark: {
    default: { src: "/branding/logo-mark.svg", width: 23, height: 21 },
    light: { src: "/branding/logo-mark-light.svg", width: 23, height: 21 },
  },
};

export function MakeDiffLogo({
  variant = "full",
  className,
  tone = "default",
  alt = "MakeDifference",
}: MakeDiffLogoProps) {
  const { src, width, height } = LOGO_SOURCES[variant][tone];

  return (
    // eslint-disable-next-line @next/next/no-img-element -- static brand SVG asset
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={cn("block h-auto w-auto shrink-0", className)}
      decoding="async"
    />
  );
}
