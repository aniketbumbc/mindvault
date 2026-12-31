import type { ReactNode, SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  size?: number;
  strokeWidth?: number;
};

function makeIcon(paths: ReactNode, defaults: { strokeWidth?: number; filled?: boolean } = {}) {
  function Icon({ size = 20, strokeWidth = defaults.strokeWidth ?? 1.5, className = "", ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={defaults.filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`flex-none ${className}`}
        {...rest}
      >
        {paths}
      </svg>
    );
  }
  return Icon;
}

export const BrainIcon = makeIcon(
  <>
    <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
    <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
    <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
    <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" />
    <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" />
  </>,
  { strokeWidth: 1.4 },
);

export const HomeIcon = makeIcon(<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" />);

export const SunIcon = makeIcon(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </>,
);

export const ListIcon = makeIcon(<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />);

export const UsersIcon = makeIcon(
  <>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </>,
);

export const ChatIcon = makeIcon(<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />);

export const FileIcon = makeIcon(
  <>
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5Z" />
    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
  </>,
);

export const SearchIcon = makeIcon(
  <>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </>,
);

export const SlidersIcon = makeIcon(
  <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
);

export const ChevronDownIcon = makeIcon(<path d="m6 9 6 6 6-6" />, { strokeWidth: 1.7 });
export const EyeIcon = makeIcon(
  <>
    <path d="M2.06 12.35a1 1 0 0 1 0-.7C3.42 8.1 7.36 5 12 5s8.58 3.1 9.94 6.65a1 1 0 0 1 0 .7C20.58 15.9 16.64 19 12 19s-8.58-3.1-9.94-6.65" />
    <circle cx="12" cy="12" r="3" />
  </>,
);
export const EyeOffIcon = makeIcon(
  <>
    <path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c4.64 0 8.58 3.1 9.94 6.65a1 1 0 0 1 0 .7 10.8 10.8 0 0 1-1.44 2.49" />
    <path d="M14.08 14.16a3 3 0 0 1-4.24-4.24" />
    <path d="M17.48 17.5A10.7 10.7 0 0 1 12 19c-4.64 0-8.58-3.1-9.94-6.65a1 1 0 0 1 0-.7 10.8 10.8 0 0 1 4.45-5.14" />
    <path d="m2 2 20 20" />
  </>,
);
export const LogOutIcon = makeIcon(
  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
);
export const ChevronRightIcon = makeIcon(<path d="m9 6 6 6-6 6" />, { strokeWidth: 1.7 });
/** Information: "i" in a circle. */
export const InfoIcon = makeIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </>,
  { strokeWidth: 1.8 },
);
/** Install app: a phone with a down arrow. */
export const InstallIcon = makeIcon(
  <>
    <rect x="6" y="2" width="12" height="20" rx="2.5" />
    <path d="M12 7v7M9 11l3 3 3-3M10.5 18.5h3" />
  </>,
);
/** iOS "Share": a box with an up arrow. */
export const ShareIcon = makeIcon(<path d="M12 3v12M8 7l4-4 4 4M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" />);
export const ChevronLeftIcon = makeIcon(<path d="m15 18-6-6 6-6" />, { strokeWidth: 1.7 });
export const PinIcon = makeIcon(
  <path d="M12 17v5M9 10.8V4h6v6.8l2.6 2.7a1 1 0 0 1-.7 1.7H7.1a1 1 0 0 1-.7-1.7Z" />,
  { strokeWidth: 1.7 },
);
export const CheckIcon = makeIcon(<path d="M20 6 9 17l-5-5" />, { strokeWidth: 2.4 });
export const TagIcon = makeIcon(
  <>
    <path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4Z" />
    <circle cx="7.5" cy="7.5" r="1.2" />
  </>,
);
export const MoonIcon = makeIcon(<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />);

export const TargetIcon = makeIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" />
  </>,
);

export const BookIcon = makeIcon(
  <>
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </>,
);

export const LightbulbIcon = makeIcon(
  <>
    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
    <path d="M9 18h6M10 22h4" />
  </>,
);

export const PencilIcon = makeIcon(
  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />,
  { strokeWidth: 1.8 },
);

export const MenuIcon = makeIcon(<path d="M4 6h16M4 12h16M4 18h16" />, { strokeWidth: 1.7 });
export const ArrowLeftIcon = makeIcon(<path d="M19 12H5M12 19l-7-7 7-7" />, { strokeWidth: 1.8 });

/* ---- Editor toolbar ---- */
export const UndoIcon = makeIcon(<path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />, { strokeWidth: 1.8 });
export const RedoIcon = makeIcon(<path d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />, { strokeWidth: 1.8 });
export const BulletListIcon = makeIcon(
  <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  { strokeWidth: 2 },
);
export const OrderedListIcon = makeIcon(
  <path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />,
  { strokeWidth: 1.8 },
);
export const ChecklistIcon = makeIcon(
  <>
    <rect x="3" y="4" width="6" height="6" rx="1" />
    <path d="m3.5 17 2 2 4-4M13 7h8M13 17h8" />
  </>,
  { strokeWidth: 1.8 },
);
export const QuoteIcon = makeIcon(
  <path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6" />,
  { strokeWidth: 1.8 },
);
export const CodeIcon = makeIcon(<path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />, { strokeWidth: 1.8 });
export const CodeBlockIcon = makeIcon(
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="m10 9-3 3 3 3M14 9l3 3-3 3" />
  </>,
  { strokeWidth: 1.8 },
);
export const DividerIcon = makeIcon(<path d="M3 12h18" />, { strokeWidth: 2 });
export const LinkIcon = makeIcon(
  <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />,
  { strokeWidth: 1.8 },
);

export const ShapesIcon = makeIcon(
  <>
    <path d="M8.3 10a.7.7 0 0 1-.6-1L11.4 3a.7.7 0 0 1 1.2 0L16.3 9a.7.7 0 0 1-.6 1Z" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <circle cx="17.5" cy="17.5" r="3.5" />
  </>,
);

export const XIcon = makeIcon(<path d="M18 6 6 18M6 6l12 12" />, { strokeWidth: 1.7 });
export const TrashIcon = makeIcon(
  <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />,
  { strokeWidth: 1.7 },
);
export const PlusIcon = makeIcon(<path d="M12 5v14M5 12h14" />, { strokeWidth: 2 });
export const ArrowUpIcon = makeIcon(<path d="M12 19V5M5 12l7-7 7 7" />, { strokeWidth: 2.2 });

export const StarIcon = makeIcon(
  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01Z" />,
  { filled: true },
);

/** Outline by default; pass fill="currentColor" for the bookmarked state. */
export const BookmarkIcon = makeIcon(<path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />);

export const CalendarIcon = makeIcon(
  <>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </>,
);

export const SparkleIcon = makeIcon(
  <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />,
  { strokeWidth: 1.6 },
);

export const LockIcon = makeIcon(
  <>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </>,
  { strokeWidth: 1.7 },
);
