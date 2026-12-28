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
    <section className="flex flex-col rounded-[24px] border border-surface-line bg-surface p-5 shadow-card md:p-6">
      <h2 className="mb-4 flex items-center gap-3 text-lg font-bold tracking-[-0.02em] text-ink md:text-xl">
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-accent/12 text-accent">
          <Icon size={19} />
        </span>
        <span className="brand-title">{title}</span>
      </h2>
      <div className="flex flex-1 flex-col">{children}</div>
      {footer && <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">{footer}</div>}
    </section>
  );
}
