import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/layout/LogoMark";
import { AskBar, ArrowIcon } from "./AskBar";
import { RedirectIfSignedIn } from "./RedirectIfSignedIn";

const FEATURES = [
  { emoji: "🤖", title: "Ask Manova", tint: "bg-[#efeaff] border-[#e0d8ff]" },
  { emoji: "🔍", title: "Unified search", tint: "bg-[#e9f0ff] border-[#d6e2ff]" },
  { emoji: "✅", title: "Stay on track", tint: "bg-[#e7f7ef] border-[#cdeedb]" },
  { emoji: "🗓️", title: "Week at a glance", tint: "bg-[#fff5e3] border-[#fbe6bf]" },
  { emoji: "🎯", title: "Goal plans", tint: "bg-[#fdeef1] border-[#f8d7de]" },
  { emoji: "✏️", title: "Sketch & draw", tint: "bg-[#e6f8fb] border-[#c9eef5]" },
  { emoji: "📔", title: "Daily journal", tint: "bg-[#f4eeff] border-[#e4d8fd]" },
  { emoji: "📈", title: "Timeline", tint: "bg-[#eef2f8] border-[#dce3ee]" },
];

const TRUST = [
  { label: "Private to you", icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" },
  { label: "AI-powered", icon: "M13 2L4 14h7l-1 8 9-12h-7z" },
  { label: "Everything in one place", icon: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" },
];

const SUBTITLE = "Notes, drawings, goals and journal in one place, and an AI that answers from them.";

const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3558d4] to-[#6240e6] font-bold text-white hover:brightness-110";
const SECONDARY =
  "inline-flex items-center justify-center rounded-xl border border-[#d9d6ee] bg-white font-semibold text-[#0d0a2c] hover:bg-[#f7f6ff]";

/**
 * Public home page for logged-out visitors (/welcome).
 * lg and up: full hero (logo brain with orbit, ask bar, feature cards, trust row).
 * Below lg: a simple page (headline, emoji feature list, two buttons).
 */
export function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(160deg,#f4f1ff_0%,#eef3ff_55%,#f2f0ff_100%)] text-[#0d0a2c]">
      <RedirectIfSignedIn />
      <Glows />
      <DesktopHero />
      <MobileHero />
    </div>
  );
}

function Glows() {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute top-10 -right-[120px] h-[900px] w-[900px] rounded-full bg-[radial-gradient(closest-side,rgba(123,92,255,0.22),rgba(75,141,255,0.08)_55%,transparent)] max-lg:top-16 max-lg:right-1/2 max-lg:h-[520px] max-lg:w-[520px] max-lg:translate-x-1/2"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-[260px] -left-[200px] hidden h-[620px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(31,224,245,0.10),transparent)] lg:block"
      />
    </>
  );
}

function Brand({ small = false }: { small?: boolean }) {
  return (
    <Link href="/welcome" className="flex items-center gap-3 text-[#0d0a2c]">
      <LogoMark size="md" preload />
      <span className={`font-extrabold tracking-[0.24em] ${small ? "text-base" : "text-xl"}`}>MANOVA</span>
    </Link>
  );
}

function Headline({ className }: { className: string }) {
  return (
    <h1 className={`font-extrabold text-[#4f46b8] ${className}`}>
      Capture. <span className="lg:hidden">
        <br />
      </span>
      Ask. Act.
      <br />
      with <span className="landing-gradient-text">Manova.</span>
    </h1>
  );
}

function DesktopHero() {
  return (
    <div className="relative mx-auto hidden min-h-screen max-w-[1440px] flex-col lg:flex">
      <header className="flex items-center px-[72px] pt-7 pb-7">
        <Brand />
        <nav className="ml-auto flex items-center gap-3.5" aria-label="Account">
          <Link href="/login" className={`${SECONDARY} h-11 px-5 text-[15px]`}>
            Log in
          </Link>
          <Link href="/signup" className={`${PRIMARY} h-11 px-[22px] text-[15px]`}>
            Get started
            <ArrowIcon />
          </Link>
        </nav>
      </header>

      <main className="grid grid-cols-2 gap-6 px-[72px] pt-11">
        <div className="flex flex-col items-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dcd3ff] bg-[#f0ecff] px-4 py-2 text-sm font-semibold text-[#4a35c9]">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#6240e6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
            </svg>
            Your AI-powered second memory
          </span>
          <Headline className="mt-7 text-[64px] leading-[1.02] tracking-[-0.035em] xl:text-[76px]" />
          <p className="mt-6 max-w-[520px] text-xl leading-[1.55] text-[#545172]">{SUBTITLE}</p>
          <div className="mt-9 w-full">
            <AskBar />
          </div>
        </div>

        <div className="relative h-[520px]">
          {/* Orbit ring and the dot that travels round it */}
          <svg viewBox="0 0 660 600" aria-hidden="true" className="absolute -top-[70px] -left-2.5 h-[600px] w-[660px] max-w-none">
            <ellipse cx="330" cy="300" rx="300" ry="92" fill="none" stroke="rgba(98,64,230,0.28)" strokeWidth="1.5" transform="rotate(-14 330 300)" />
            <g className="landing-orbit-dot">
              <circle cx="630" cy="300" r="6" fill="#10b3d6" />
            </g>
          </svg>
          <Image
            src="/brand/manova-brain.png"
            alt="Manova brain logo"
            width={428}
            height={436}
            preload
            className="landing-brain absolute top-2.5 left-[130px] h-[387px] w-[380px] drop-shadow-[0_0_18px_rgba(75,141,255,0.45)]"
          />
          <div className="absolute right-6 bottom-10 flex w-[310px] items-center gap-3.5 rounded-[18px] border border-[#e6e3f5] bg-white px-[18px] py-4 shadow-[0_24px_50px_-20px_rgba(40,30,120,0.35)]">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[14px] bg-gradient-to-br from-[#3558d4] to-[#6240e6]">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
              </svg>
            </span>
            <span>
              <span className="block text-[15px] font-bold">Ask your notes</span>
              <span className="mt-0.5 block text-[13px] text-[#545172]">&ldquo;What did I plan for the trip?&rdquo;</span>
            </span>
          </div>
        </div>
      </main>

      <section aria-label="What Manova does" className="relative mt-auto">
        <ul className="flex snap-x snap-mandatory scroll-pl-[72px] gap-4 overflow-x-auto px-[72px] pt-3.5 pb-[18px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {FEATURES.map((f) => (
            <li
              key={f.title}
              className={`flex h-[124px] w-[150px] flex-none snap-start flex-col items-center justify-center gap-2.5 rounded-[22px] border px-3 py-3.5 text-center shadow-[0_16px_32px_-24px_rgba(40,30,120,0.45)] ${f.tint}`}
            >
              <span aria-hidden="true" className="text-[36px] leading-none">
                {f.emoji}
              </span>
              <span className="text-[15px] leading-tight font-bold">{f.title}</span>
            </li>
          ))}
        </ul>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[120px] bg-gradient-to-r from-[#f2f0ff]/0 to-[#f2f0ff]" />
      </section>

      <footer className="flex gap-9 px-[72px] pt-2 pb-9 text-sm text-[#545172]">
        {TRUST.map((t) => (
          <span key={t.label} className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#3558d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={t.icon} />
            </svg>
            {t.label}
          </span>
        ))}
      </footer>
    </div>
  );
}

function MobileHero() {
  return (
    <div className="relative mx-auto flex min-h-svh max-w-[560px] flex-col px-6 pt-5 pb-8 lg:hidden">
      {/* The logo's brain as a faint glow behind the headline */}
      <Image
        src="/brand/manova-brain.png"
        alt=""
        width={428}
        height={436}
        className="pointer-events-none absolute top-24 left-1/2 h-[265px] w-[260px] -translate-x-1/2 opacity-20 drop-shadow-[0_0_14px_rgba(75,141,255,0.5)]"
      />
      <header className="relative flex h-11 items-center justify-between">
        <Brand small />
        <Link href="/login" className="inline-flex h-11 items-center px-1 text-[15px] font-semibold text-[#0d0a2c]">
          Log in
        </Link>
      </header>

      <main className="relative mt-[150px] flex flex-1 flex-col">
        <Headline className="text-[42px] leading-[1.06] tracking-[-0.03em]" />
        <p className="mt-4 text-base leading-[1.55] text-[#545172]">{SUBTITLE}</p>

        <ul aria-label="What Manova does" className="mt-[26px] grid grid-cols-2 gap-x-3 gap-y-3.5">
          {FEATURES.map((f) => (
            <li key={f.title} className="flex items-center gap-2.5 text-sm font-semibold text-[#2b2850]">
              <span aria-hidden="true" className="w-[26px] flex-none text-center text-xl leading-none">
                {f.emoji}
              </span>
              {f.title}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-col gap-3 pt-10">
          <Link href="/signup" className={`${PRIMARY} h-[54px] rounded-2xl text-base`}>
            Get started
            <ArrowIcon size={18} />
          </Link>
          <Link href="/login" className={`${SECONDARY} h-[54px] rounded-2xl text-base`}>
            Log in
          </Link>
        </div>
      </main>
    </div>
  );
}
