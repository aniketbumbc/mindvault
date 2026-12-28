/**
 * Name shown to the right of an icon-only control on hover or keyboard focus.
 * Put it inside an element with `group relative`. Visual only (aria-hidden):
 * give the control its own aria-label.
 */
export function HoverLabel({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-[calc(100%+12px)] z-40 -translate-x-1 -translate-y-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-raised transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}
