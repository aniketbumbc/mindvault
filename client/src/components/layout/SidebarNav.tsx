"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChatIcon, FileIcon, HomeIcon, ListIcon, SearchIcon, SunIcon, UsersIcon } from "@/components/icons";

const NAV_ITEMS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/today", label: "Today", Icon: SunIcon },
  { href: "/timeline", label: "Timeline", Icon: ListIcon },
  { href: "/meetings", label: "Meetings", Icon: UsersIcon },
  { href: "/ask", label: "Ask", Icon: ChatIcon },
  { href: "/reviews", label: "Reviews", Icon: FileIcon },
  { href: "/search", label: "Search", Icon: SearchIcon },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={`flex h-[42px] items-center gap-3.5 rounded-[10px] px-3.5 font-serif text-[17px] ${
              active ? "bg-accent/10 text-accent" : "text-ink hover:bg-ink/5"
            }`}
          >
            <Icon size={21} className={active ? "text-accent" : "text-ink-2"} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
