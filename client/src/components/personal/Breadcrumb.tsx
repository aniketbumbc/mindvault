export function Breadcrumb({ items }: { items: string[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-ink-2">
      <ol className="flex items-center gap-2">
        {items.map((item, i) => (
          <li key={item} className="flex items-center gap-2">
            {i > 0 && <span className="text-ink-3">/</span>}
            <span aria-current={i === items.length - 1 ? "page" : undefined}>{item}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
