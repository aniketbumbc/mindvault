const STEPS = [
  { emoji: "✏️", title: "Capture", text: "Notes, drawings and journal" },
  { emoji: "🗂️", title: "Organize", text: "Week, goals and timeline" },
  { emoji: "🤖", title: "Ask", text: "AI answers from your notes" },
  { emoji: "✅", title: "Act", text: "Stay on track with goals" },
];

/**
 * How Manova works, as four connected steps. A glowing dot runs along the line and each step
 * lights up as it arrives (CSS only, globals.css `landing-how-*`, 8 s loop). Phones: a 2×2 grid
 * where the steps still light up in turn. With Reduce motion: still steps, no dot.
 */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="relative">
      <h2 id="how-title" className="sr-only">
        How Manova works
      </h2>
      {/* lg: the line joins the icon centres (the middle of the first and last of four columns).
          Phones show the steps as a 2×2 grid, without the line. */}
      <div aria-hidden="true" className="absolute top-[22px] hidden lg:block right-[12.5%] left-[12.5%] h-[2px] rounded-full bg-[linear-gradient(90deg,#c9d6ff,#d9ccff)]">
        <span className="landing-how-dot absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4f6bff] shadow-[0_0_0_4px_rgba(79,107,255,0.18),0_0_16px_rgba(98,64,230,0.7)]" />
      </div>

      <ol className="relative grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-y-0">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col items-center text-center">
            <span
              aria-hidden="true"
              style={{ animationDelay: `${i * 2}s` }}
              className="landing-how-step flex h-11 w-11 items-center justify-center rounded-full border border-[#e3def7] bg-white text-[22px] shadow-[0_10px_24px_-16px_rgba(40,30,120,0.5)]"
            >
              {s.emoji}
            </span>
            <span className="mt-2.5 text-sm font-bold text-[#2a2370]">
              <span className="sr-only">{i + 1}. </span>
              {s.title}
            </span>
            <span className="mt-0.5 text-[12.5px] text-[#6b6890]">{s.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
