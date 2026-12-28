import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return (
    <section
      className={`rounded-card border border-surface-line bg-surface shadow-card ${className}`}
      {...props}
    />
  );
}
