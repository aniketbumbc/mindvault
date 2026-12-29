import type { CSSProperties } from "react";
import { LogoMark } from "./LogoMark";

const SIZES = {
  // ring box, logo size, ring thickness
  sm: { box: "h-10 w-10", logo: "sm", ring: "2px" },
  lg: { box: "h-19 w-19", logo: "lg", ring: "3px" },
} as const;

/**
 * Branded loading mark: the Manova logo breathing inside a turning gradient ring.
 * lg: first app load and workspace switch. sm: inside a card or page while its data loads.
 */
export function AppLoader({ label, size = "lg" }: { label?: string; size?: keyof typeof SIZES }) {
  const s = SIZES[size];
  return (
    <div className={`flex flex-col items-center ${size === "sm" ? "gap-2.5" : "gap-4"}`} role="status" aria-live="polite">
      <span className={`relative flex items-center justify-center ${s.box}`}>
        {/* Turning ring: a cyan → violet arc that fades out */}
        <span
          aria-hidden="true"
          className="app-loader-ring absolute inset-0 rounded-full"
          style={{ "--ring": s.ring } as CSSProperties}
        />
        <span className="app-loader-breathe">
          <LogoMark size={s.logo} preload={size === "lg"} />
        </span>
      </span>
      <span className={label ? (size === "sm" ? "text-xs text-ink-3" : "text-sm font-medium text-ink-2") : "sr-only"}>
        {label ?? "Loading"}
      </span>
    </div>
  );
}

/** The small loader centred in the space where a card's or page's content will appear. */
export function SectionLoader({ label, className = "py-8" }: { label?: string; className?: string }) {
  return (
    <div className={`flex flex-1 items-center justify-center ${className}`} aria-busy="true">
      <AppLoader size="sm" label={label} />
    </div>
  );
}

/** The large loader centred over the whole screen (logging in, …). */
export function FullPageLoader({ label }: { label?: string }) {
  return (
    <div
      aria-busy="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 backdrop-blur-sm"
      style={{ animation: "app-loader-fade-in 160ms ease-out" }}
    >
      <AppLoader label={label} />
    </div>
  );
}
