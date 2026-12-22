import type { ComponentType, ReactNode } from "react";

interface DashboardCardProps {
  title: string;
  Icon: ComponentType<{ size?: number; className?: string }>;
  children: ReactNode;
  /** Pinned to the bottom of the card (buttons, meta). */
  footer?: ReactNode;
}

/** Card shell shared by the Personal home widgets: icon tile + title, body, footer. */
export function DashboardCard({ title, Icon, children, footer }: DashboardCardProps) {
  return (
    <section className="flex flex-col rounded-[18px] border border-line bg-card p-5 shadow-card md:p-6">
      <h2 className="mb-4 flex items-center gap-3.5 text-[22px] font-semibold tracking-[-0.01em] text-ink md:text-2xl">
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-accent/12 text-accent">
          <Icon size={19} />
        </span>
        {title}
      </h2>
      <div className="flex flex-1 flex-col">{children}</div>
      {footer && <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">{footer}</div>}
    </section>
  );
}
