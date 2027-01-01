import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/layout/LogoMark";
import { AuthModalProvider, OpenAuthButton } from "./AuthModal";
import { ChatPreview } from "./ChatPreview";
import { RedirectIfSignedIn } from "./RedirectIfSignedIn";

const FEATURES = [
  { emoji: "🤖", title: "Ask Manova", tint: "bg-[#efeaff] border-[#e0d8ff]" },
  {
    emoji: "🔍",
    title: "Unified search",
    tint: "bg-[#e9f0ff] border-[#d6e2ff]",
  },
  {
    emoji: "✅",
    title: "Stay on track",
    tint: "bg-[#e7f7ef] border-[#cdeedb]",
  },
  {
    emoji: "🗓️",
    title: "Week at a glance",
    tint: "bg-[#fff5e3] border-[#fbe6bf]",
  },
  { emoji: "🎯", title: "Goal plans", tint: "bg-[#fdeef1] border-[#f8d7de]" },
  {
    emoji: "✏️",
    title: "Sketch & draw",
    tint: "bg-[#e6f8fb] border-[#c9eef5]",
  },
  {
    emoji: "📔",
    title: "Daily journal",
    tint: "bg-[#f4eeff] border-[#e4d8fd]",
  },
  { emoji: "📈", title: "Timeline", tint: "bg-[#eef2f8] border-[#dce3ee]" },
];

const TRUST = [
  {
    label: "Private to you",
    icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  },
  { label: "AI-powered", icon: "M13 2L4 14h7l-1 8 9-12h-7z" },
  { label: "Everything in one place", icon: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" },
];

const AI_TERMS = [
  { emoji: "💬", label: "Chat with your notes" },
  { emoji: "✨", label: "Smart summaries" },
  { emoji: "🔎", label: "Semantic search" },
];

const SUBTITLE =
  "Notes, drawings, goals and journal in one place, and an AI that answers from them.";

const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3558d4] to-[#6240e6] font-bold text-white hover:brightness-110";
const SECONDARY =
  "inline-flex items-center justify-center rounded-xl border border-[#d9d6ee] bg-white font-semibold text-[#0d0a2c] hover:bg-[#f7f6ff]";

/**
 * Public home page for logged-out visitors (/welcome).
 * lg and up: headline + AI chips left, chat window with the brain right, flowing cards, trust row.
 * Below lg: a simple page (headline, emoji feature list, two buttons).
 */
export function Landing() {
  return (
    <div className="relative min-h-svh overflow-hidden bg-[linear-gradient(160deg,#f4f1ff_0%,#eef3ff_55%,#f2f0ff_100%)] text-[#0d0a2c]">
      <RedirectIfSignedIn />
      <Glows />
      {/* Get started / Log in open the login or sign-up popup on this page */}
      <AuthModalProvider>
        <DesktopHero />
        <MobileHero />
      </AuthModalProvider>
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
      <LogoMark size={small ? "md" : "ml"} preload />
      <span
        className={`font-extrabold tracking-[0.24em] ${small ? "text-base" : "text-xl"}`}
      >
        MANOVA
      </span>
    </Link>
  );
}

function Headline({ className }: { className: string }) {
  return (
    <h1 className={`text-[#4f46b8] ${className}`}>
      Capture.{" "}
      <span className="lg:hidden">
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
    <div className="relative hidden h-svh flex-col lg:flex">
      <header className="mx-auto flex w-full max-w-[1296px] items-center px-10 py-6 xl:px-[72px]">
        <Brand />
        <nav className="ml-auto flex items-center gap-3.5" aria-label="Account">
          <OpenAuthButton
            mode="signup"
            className={`${PRIMARY} h-11 px-[22px] text-[15px]`}
          >
            Get started
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </OpenAuthButton>
        </nav>
      </header>

      {/* The hero row, centred in the space between the header and the cards */}
      <main className="mx-auto flex min-h-0 w-full max-w-[1296px] flex-1 flex-col justify-center px-10 pb-6 xl:px-[72px]">
        <div className="grid grid-cols-[minmax(0,1fr)_440px] items-center gap-16 xl:grid-cols-[minmax(0,1fr)_460px]">
          <div className="flex flex-col items-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#dcd3ff] bg-[#f0ecff] px-4 py-2 text-sm font-semibold text-[#4a35c9]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="#6240e6"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
              </svg>
              Your AI-powered second memory
            </span>
            <Headline className="mt-7 text-[60px] leading-[1.02] font-extrabold tracking-[-0.035em] xl:text-[76px]" />
            <p className="mt-6 max-w-[520px] text-lg leading-[1.55] text-[#545172] xl:text-xl">
              {SUBTITLE}
            </p>
            <ul aria-label="AI in Manova" className="mt-8 flex flex-wrap gap-3">
              {AI_TERMS.map((t) => (
                <li
                  key={t.label}
                  className="flex h-[46px] items-center gap-2.5 rounded-[14px] border border-[#e3def7] bg-white px-4 text-[15px] font-semibold text-[#2a2370] shadow-[0_10px_24px_-18px_rgba(40,30,120,0.45)]"
                >
                  <span aria-hidden="true" className="text-xl leading-none">
                    {t.emoji}
                  </span>
                  {t.label}
                </li>
              ))}
            </ul>
          </div>
          <ChatWithBrain />
        </div>
      </main>

      {/* Cards flow right to left within the content width in an endless loop (the list is drawn
          twice, the copy hidden from screen readers). Hover pauses it; with Reduce motion it stays
          still and scrolls by hand. */}
      <div className="mx-auto w-full max-w-[1296px] px-10 xl:px-[72px]">
        <section
          aria-label="What Manova does"
          className="landing-marquee-box relative overflow-hidden"
        >
          <ul className="landing-marquee flex w-max pt-2.5 pb-3.5">
            {[...FEATURES, ...FEATURES].map((f, i) => {
              const copy = i >= FEATURES.length;
              return (
                <li
                  key={`${f.title}-${i}`}
                  aria-hidden={copy || undefined}
                  data-copy={copy || undefined}
                  className={`mr-3 flex h-[92px] w-[124px] flex-none flex-col items-center justify-center gap-[7px] rounded-[18px] border px-2 py-2.5 text-center shadow-[0_12px_24px_-20px_rgba(40,30,120,0.45)] ${f.tint}`}
                >
                  <span aria-hidden="true" className="text-[26px] leading-none">
                    {f.emoji}
                  </span>
                  <span className="text-[12.5px] leading-tight font-bold">
                    {f.title}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <footer className="mx-auto flex w-full max-w-[1296px] gap-9 px-10 pt-2 pb-8 text-sm text-[#545172] xl:px-[72px]">
        {TRUST.map((t) => (
          <span key={t.label} className="flex items-center gap-2">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="#3558d4"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={t.icon} />
            </svg>
            {t.label}
          </span>
        ))}
      </footer>
    </div>
  );
}

/** The chat window with the logo's brain perched on its top-right corner, inside a small orbit. */
function ChatWithBrain() {
  return (
    <div className="relative">
      <ChatPreview />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-14 z-10 h-[190px] w-[190px]"
      >
        <svg
          viewBox="0 0 190 190"
          width="190"
          height="190"
          className="absolute inset-0"
        >
          <ellipse
            cx="95"
            cy="95"
            rx="90"
            ry="30"
            fill="none"
            stroke="rgba(98,64,230,0.3)"
            strokeWidth="1.5"
            transform="rotate(-14 95 95)"
          />
          <g className="landing-orbit-dot">
            <circle cx="185" cy="95" r="4.5" fill="#10b3d6" />
          </g>
        </svg>
        <Image
          src="/brand/manova-brain.png"
          alt=""
          width={428}
          height={436}
          className="landing-brain absolute top-6 left-[25px] h-[143px] w-[140px] drop-shadow-[0_0_12px_rgba(75,141,255,0.5)]"
        />
      </div>
    </div>
  );
}

function MobileHero() {
  return (
    <div className="relative mx-auto flex min-h-svh max-w-[560px] flex-col px-5 pt-4 pb-6 lg:hidden">
      {/* The logo's brain as a faint glow behind the headline */}
      <Image
        src="/brand/manova-brain.png"
        alt=""
        width={428}
        height={436}
        className="pointer-events-none absolute top-12 left-1/2 h-[230px] w-[226px] -translate-x-1/2 opacity-20 drop-shadow-[0_0_14px_rgba(75,141,255,0.5)]"
      />
      <header className="relative flex h-11 items-center justify-between">
        <Brand small />
        <OpenAuthButton
          mode="login"
          className="inline-flex h-10 items-center px-1 text-sm font-semibold text-[#0d0a2c]"
        >
          Log in
        </OpenAuthButton>
      </header>

      <main className="relative mt-12 flex flex-1 flex-col">
        <Headline className="text-[36px] leading-[1.1] font-medium tracking-[-0.025em]" />
        <p className="mt-3 text-[15px] leading-[1.55] text-[#545172]">
          {SUBTITLE}
        </p>

        <ul
          aria-label="What Manova does"
          className="mt-6 grid grid-cols-2 gap-x-3 gap-y-3"
        >
          {FEATURES.map((f) => (
            <li
              key={f.title}
              className="flex items-center gap-2.5 text-sm font-semibold text-[#2b2850]"
            >
              <span
                aria-hidden="true"
                className="w-[26px] flex-none text-center text-xl leading-none"
              >
                {f.emoji}
              </span>
              {f.title}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-col gap-2.5 pt-6">
          <OpenAuthButton
            mode="signup"
            className={`${PRIMARY} h-[42px] rounded-xl text-[13px]`}
          >
            Get started
          </OpenAuthButton>
          <OpenAuthButton
            mode="login"
            className={`${SECONDARY} h-[42px] rounded-xl text-[13px]`}
          >
            Log in
          </OpenAuthButton>
        </div>
      </main>
    </div>
  );
}
