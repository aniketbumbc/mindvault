import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";

/**
 * "Personal / Goals" trail at the top of a page. On every page but Home it starts with a
 * back button to the space's Home ("/" shows Work or Personal, whichever is active).
 */
export function Breadcrumb({ items }: { items: string[] }) {
  const [space, page] = items;
  const showBack = page !== "Home";

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] text-ink-2">
      {showBack && (
        <Link
          href="/"
          aria-label={`Back to ${space} home`}
          title={`Back to ${space} home`}
          className="-ml-2 flex h-8 w-8 flex-none items-center justify-center rounded-[10px] text-ink-2 hover:bg-ink/5 hover:text-ink"
        >
          <ArrowLeftIcon size={16} />
        </Link>
      )}
      <ol className="flex items-center gap-2">
        {items.map((item, i) => (
          <li key={item} className="flex items-center gap-2">
            {i > 0 && <span className="text-ink-3">/</span>}
            {i === 0 && showBack ? (
              <Link href="/" className="hover:text-ink hover:underline">
                {item}
              </Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined}>{item}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
