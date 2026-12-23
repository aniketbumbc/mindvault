import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "outline";

const VARIANTS: Record<Variant, string> = {
  primary: "border-accent-strong bg-accent-strong text-white hover:bg-accent",
  outline: "border-line-2 bg-card text-ink hover:bg-panel",
};

const BASE =
  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border px-4 text-sm font-medium whitespace-nowrap";

export function Button({
  variant = "outline",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type="button" className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />;
}

/** A link styled like Button (for navigation actions). */
export function ButtonLink({
  variant = "outline",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />;
}
