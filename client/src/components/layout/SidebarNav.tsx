"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import {
  // BookIcon, // Reading log (hidden)
  BookmarkIcon,
  ChatIcon,
  HomeIcon,
  LightbulbIcon,
  ListIcon,
  // MoonIcon, // Journal (hidden)
  SunIcon,
  TargetIcon,
  TrashIcon,
} from "@/components/icons";
import { useWorkspace } from "@/lib/workspace-context";
import { HoverLabel } from "./HoverLabel";
import type { Workspace } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  Icon: ComponentType<{ size?: number; className?: string }>;
  only?: Workspace;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/today", label: "Today", Icon: SunIcon },
  { href: "/timeline", label: "Timeline", Icon: ListIcon },
  { href: "/bookmarks", label: "Bookmarks", Icon: BookmarkIcon },
  { href: "/ask", label: "Ask", Icon: ChatIcon },
  { href: "/trash", label: "Bin", Icon: TrashIcon },
];

const PERSONAL_COLLECTIONS: NavItem[] = [
  // Hidden until their pages exist:
  // { href: "/journal", label: "Journal", Icon: MoonIcon },
  { href: "/goals", label: "Goals", Icon: TargetIcon },
  // { href: "/reading", label: "Reading log", Icon: BookIcon },
  { href: "/ideas", label: "Ideas inbox", Icon: LightbulbIcon },
];

/** `compact`: icon-only links with the name on hover (desktop rail). */
export function SidebarNav({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  const pathname = usePathname();
  const { workspace } = useWorkspace();
  const items = NAV_ITEMS.filter((item) => !item.only || item.only === workspace);

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-3">
        <nav aria-label="Main" className="flex flex-col items-center gap-1.5">
          {items.map((item) => (
            <IconLink key={item.href} item={item} active={pathname === item.href} />
          ))}
        </nav>
        {workspace === "personal" && (
          <>
            <span aria-hidden="true" className="h-px w-8 bg-line" />
            <nav aria-label="Collections" className="flex flex-col items-center gap-1.5">
              {PERSONAL_COLLECTIONS.map((item) => (
                <IconLink key={item.href} item={item} active={pathname === item.href} />
              ))}
            </nav>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[22px]">
      <nav className="flex flex-col gap-1">
        {items.map((item) => (
          <NavLink key={item.href} item={item} active={pathname === item.href} onNavigate={onNavigate} />
        ))}
      </nav>

      {workspace === "personal" && (
        <nav aria-labelledby="collections-heading" className="flex flex-col gap-0.5">
          <h3
            id="collections-heading"
            className="mb-1 px-3.5 text-[10px] font-semibold tracking-[0.08em] text-ink-3 uppercase"
          >
            Collections
          </h3>
          {PERSONAL_COLLECTIONS.map((item) => (
            <NavLink key={item.href} item={item} small active={pathname === item.href} onNavigate={onNavigate} />
          ))}
        </nav>
      )}
    </div>
  );
}

function NavLink({
  item: { href, label, Icon },
  active,
  small = false,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  small?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={`flex items-center rounded-full px-4 transition-colors ${
        small ? "h-9 gap-3 text-[13px]" : "h-11 gap-3.5 text-[14px]"
      } ${active ? "bg-accent/10 font-semibold text-accent" : "font-medium text-ink-2 hover:bg-panel hover:text-ink"}`}
    >
      <Icon size={small ? 17 : 20} className={active ? "text-accent" : "text-ink-3"} />
      {label}
    </Link>
  );
}

/** Icon-only nav link for the desktop rail; the name shows on hover or focus. */
function IconLink({ item: { href, label, Icon }, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={`group relative flex h-11 w-11 items-center justify-center rounded-[14px] transition-colors ${
        active ? "bg-accent/12 text-accent" : "text-ink-3 hover:bg-panel hover:text-ink"
      }`}
    >
      <Icon size={20} />
      <HoverLabel>{label}</HoverLabel>
    </Link>
  );
}
