export function Tag({ label }: { label: string }) {
  return (
    <span className="inline-flex h-[26px] items-center whitespace-nowrap rounded-full bg-accent/10 px-3 text-[12px] font-medium text-accent">
      {label}
    </span>
  );
}
