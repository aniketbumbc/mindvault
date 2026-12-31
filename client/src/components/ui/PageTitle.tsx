import type { ReactNode } from "react";

/** A page's title: emoji + medium 22px heading, the same on every app page. */
export function PageTitle({
  emoji,
  children,
  className = "",
}: {
  emoji: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={`flex items-center gap-2 text-[22px] leading-tight font-semibold tracking-[-0.01em] text-ink ${className}`}
    >
      <span aria-hidden="true">{emoji}</span>
      {children}
    </h1>
  );
}
