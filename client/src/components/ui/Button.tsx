import type { ComponentProps } from "react";

type Variant = "primary" | "outline";

const VARIANTS: Record<Variant, string> = {
  primary: "border-accent-strong bg-accent-strong text-white hover:bg-accent",
  outline: "border-line-2 bg-card text-ink hover:bg-panel",
};

export function Button({
  variant = "outline",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border px-4 text-sm font-medium whitespace-nowrap ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
