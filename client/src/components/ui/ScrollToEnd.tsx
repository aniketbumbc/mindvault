"use client";

import { useEffect, useRef, type ComponentProps } from "react";

/** Horizontally scrollable box that starts scrolled to its right edge. */
export function ScrollToEnd({ className = "", ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  return <div ref={ref} className={`overflow-x-auto overscroll-x-contain ${className}`} {...props} />;
}
