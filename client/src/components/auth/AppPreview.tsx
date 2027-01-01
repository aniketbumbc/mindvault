import type { CSSProperties, ReactNode } from "react";
import { HEAT_LEVELS, type HeatLevel } from "@/components/ui/heat";

/**
 * Decorative mock of the app for the login / sign-up brand panel: a few tilted mini cards
 * (greeting, week rings, a note, a goal) with fixed sample content. Hidden from screen readers.
 * `compact`: just the greeting and week cards, side by side, for the phone header.
 * Cards carry `app-preview-card` for the slow drift (globals.css); `--delay` staggers them.
 */
export function AppPreview({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div aria-hidden="true" className="pointer-events-none flex items-start justify-center gap-3 select-none">
        <Card className="w-[132px] -rotate-3" delay={0}>
          <GreetingCard />
        </Card>
        <Card className="mt-3 w-[176px] rotate-2" delay={1.2}>
          <WeekCard small />
        </Card>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none relative h-[360px] w-full max-w-[460px] select-none xl:h-[390px]">
      <Card className="absolute top-0 left-0 w-[210px] -rotate-[4deg]" delay={0}>
        <GreetingCard />
      </Card>
      <Card className="absolute top-[64px] right-0 w-[268px] rotate-[3deg]" delay={1.5}>
        <WeekCard />
      </Card>
      <Card className="absolute top-[178px] left-[12px] w-[250px] -rotate-[2deg]" delay={0.8}>
        <NoteCard />
      </Card>
      <Card className="absolute top-[286px] right-[28px] w-[200px] rotate-[4deg] xl:top-[300px]" delay={2.2}>
        <GoalCard />
      </Card>
    </div>
  );
}

/**
 * The four cards in one straight row (no tilt), for the top of the login page.
 * Centred on large screens; below that the row scrolls sideways (no scrollbar shown)
 * and runs edge to edge, starting in line with the page padding. Swipeable, so touch stays on
 * below lg; the cards themselves do nothing when tapped.
 */
export function AppPreviewRow() {
  return (
    <div
      aria-hidden="true"
      className="-mx-5 w-screen overflow-x-auto overscroll-x-contain px-5 select-none [scrollbar-width:none] lg:pointer-events-none lg:mx-0 lg:w-auto lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {/* py gives the drift and shadows room inside the scroll box */}
      <div className="mx-auto flex w-max items-stretch gap-4 py-3">
        <Card className="w-[200px] flex-none" delay={0} stretch subtle>
          <GreetingCard />
        </Card>
        <Card className="w-[260px] flex-none" delay={1.5} stretch subtle>
          <WeekCard />
        </Card>
        <Card className="w-[250px] flex-none" delay={0.8} stretch subtle>
          <NoteCard />
        </Card>
        <Card className="w-[200px] flex-none" delay={2.2} stretch subtle>
          <GoalCard />
        </Card>
      </div>
    </div>
  );
}

// Form card is 420px wide: cards sit this far from the page centre, clear of it.
const SIDE_GAP = "calc(50% + 250px)";

/**
 * Four cards around the centred login form: greeting and note on the left, week and goals
 * on the right. Only on xl screens and up (no room beside the form below that).
 * Place inside the `relative` box that holds the form.
 */
export function AppPreviewScattered() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden select-none xl:block">
      <Card className="absolute top-[6%] w-[210px] -rotate-[5deg]" style={{ right: SIDE_GAP }} delay={0}>
        <GreetingCard />
      </Card>
      <Card className="absolute bottom-[10%] w-[250px] rotate-[3deg]" style={{ right: SIDE_GAP }} delay={0.8}>
        <NoteCard />
      </Card>
      <Card className="absolute top-[12%] w-[268px] rotate-[4deg]" style={{ left: SIDE_GAP }} delay={1.5}>
        <WeekCard />
      </Card>
      <Card className="absolute bottom-[8%] w-[200px] -rotate-[3deg]" style={{ left: SIDE_GAP }} delay={2.2}>
        <GoalCard />
      </Card>
    </div>
  );
}

function Card({
  className,
  style,
  delay,
  stretch = false,
  subtle = false,
  children,
}: {
  className: string;
  style?: CSSProperties;
  delay: number;
  /** Fill the row's height, so cards in a row line up. */
  stretch?: boolean;
  /** Smaller drift (4px instead of 8px), for the tidy row. */
  subtle?: boolean;
  children: ReactNode;
}) {
  return (
    // Outer element keeps the tilt; the inner one drifts, so the two transforms don't clash.
    <div className={className} style={style}>
      <div
        className={`app-preview-card rounded-[18px] bg-white/95 p-3.5 text-brand-navy shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] ring-1 ring-white/20 ${stretch ? "h-full" : ""}`}
        style={{ "--delay": `${delay}s`, ...(subtle && { "--drift": "4px" }) } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}

function GreetingCard() {
  return (
    <>
      <p className="text-[18px] leading-tight font-bold tracking-[-0.02em]">🌤️ Aniket</p>
      <p className="mt-1 text-[11px] text-brand-navy/55">Thursday, 31 December</p>
    </>
  );
}

// Mon–Sun sample week: quiet start, busy middle, today (Fri) in progress.
const WEEK: { day: string; level: HeatLevel }[] = [
  { day: "M", level: 1 },
  { day: "T", level: 2 },
  { day: "W", level: 3 },
  { day: "T", level: 4 },
  { day: "F", level: 2 },
  { day: "S", level: 0 },
  { day: "S", level: 0 },
];

function WeekCard({ small = false }: { small?: boolean }) {
  return (
    <>
      <p className={`font-bold ${small ? "text-[11px]" : "text-[12px]"}`}>
        <span className="brand-title">This week</span>
      </p>
      <div className={`mt-2 grid grid-cols-7 ${small ? "gap-0.5" : "gap-1"}`}>
        {WEEK.map(({ day, level }, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <span className={`text-[9px] font-semibold ${i === 4 ? "text-brand-violet" : "text-brand-navy/45"}`}>
              {day}
            </span>
            <MiniRing level={level} size={small ? 18 : 26} />
          </div>
        ))}
      </div>
    </>
  );
}

function MiniRing({ level, size }: { level: HeatLevel; size: number }) {
  const stroke = 3;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const { fill, stroke: strokeClass } = HEAT_LEVELS[level];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-brand-navy/10" />
      {fill > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fill)}
          className={strokeClass}
        />
      )}
    </svg>
  );
}

function NoteCard() {
  return (
    <>
      <div className="flex items-center gap-2">
        <span className="text-[15px]">📝</span>
        <p className="text-[13px] font-semibold">Trip plan</p>
        <span className="ml-auto text-[10px] text-brand-navy/45">2 h ago</span>
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-brand-navy/60">
        Book flights to Goa, pack light and plan the{" "}
        <mark className="rounded-[3px] bg-brand-violet/15 px-0.5 font-semibold text-brand-navy">trip</mark> with the
        family…
      </p>
      <span className="mt-2 inline-block rounded-full bg-brand-cyan/15 px-2 py-0.5 text-[10px] font-medium text-brand-navy/70">
        #travel
      </span>
    </>
  );
}

function GoalCard() {
  return (
    <>
      <p className="text-[10px] font-semibold tracking-[0.08em] text-brand-navy/45 uppercase">🎯 Goals</p>
      <ul className="mt-1.5 flex flex-col gap-1.5 text-[12px]">
        <li className="flex items-center gap-2">
          <span className="flex h-4 w-4 flex-none items-center justify-center rounded-full bg-green-500 text-[9px] font-bold text-white">
            ✓
          </span>
          <span className="text-brand-navy/45 line-through">Run 5k</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-4 w-4 flex-none rounded-full border-2 border-brand-navy/20" />
          <span className="font-medium">Read 12 books</span>
        </li>
      </ul>
    </>
  );
}
