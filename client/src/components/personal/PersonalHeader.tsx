export function PersonalHeader({ dateLabel }: { dateLabel: string }) {
  return (
    <header className="mb-6 md:mb-7">
      <p className="text-[13px] text-ink-3">{dateLabel}</p>
      <h1 className="mt-1.5 text-[36px] leading-[1.05] font-semibold tracking-[-0.02em] text-ink md:text-[46px]">
        Personal
      </h1>
    </header>
  );
}
