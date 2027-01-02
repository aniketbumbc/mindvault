import Link from "next/link";
import { ArrowLeftIcon, ChevronRightIcon } from "@/components/icons";

/**
 * "Personal › Goals" trail at the top of a page: a white pill with the current page filled in
 * the workspace colour. On every page but Home it starts with a back button to the space's
 * Home ("/" shows Work or Personal, whichever is active).
 */
export function Breadcrumb({ items }: { items: string[] }) {
  const [space, page] = items;
  const showBack = page !== "Home";

  return (
    <nav aria-label="Breadcrumb" className="flex">
      <div
        className={`flex items-center gap-0.5 rounded-full border border-accent/25 bg-card p-0.5 text-xs text-ink-2 ${
          showBack ? "" : "pl-2.5"
        }`}
      >
        {showBack && (
          <Link
            href="/"
            aria-label={`Back to ${space} home`}
            title={`Back to ${space} home`}
            className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-accent-strong hover:bg-accent/10"
          >
            <ArrowLeftIcon size={14} />
          </Link>
        )}
        <ol className="flex items-center gap-0.5">
          {items.map((item, i) => (
            <li key={item} className="flex items-center gap-0.5">
              {i > 0 && <ChevronRightIcon size={12} className="text-ink-3" />}
              {i === items.length - 1 ? (
                <span
                  aria-current="page"
                  className="flex h-6 items-center rounded-full bg-accent-strong px-2.5 font-semibold whitespace-nowrap text-white"
                >
                  {item}
                </span>
              ) : showBack ? (
                <Link href="/" className="flex h-6 items-center rounded-full px-1.5 font-medium hover:bg-accent/10 hover:text-ink">
                  {item}
                </Link>
              ) : (
                <span className="font-medium">{item}</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
