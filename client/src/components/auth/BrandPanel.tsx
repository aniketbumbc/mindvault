import type { ComponentType } from "react";
import { FileIcon, LightbulbIcon, TargetIcon } from "@/components/icons";
import { LogoMark } from "@/components/layout/LogoMark";
import { BRAND_DOMAIN, BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";

/** "Your AI second brain" (the tagline, capitalised to start a line). */
const TAGLINE = BRAND_TAGLINE.charAt(0).toUpperCase() + BRAND_TAGLINE.slice(1);

const PILLARS: { title: string; text: string; Icon: ComponentType<{ size?: number }> }[] = [
  { title: "Your thoughts", text: "Capture notes and sketches the moment they appear.", Icon: FileIcon },
  { title: "Your knowledge", text: "Every note on a timeline you can revisit and bookmark.", Icon: LightbulbIcon },
  { title: "Your goals", text: "To-dos and streaks that keep you moving.", Icon: TargetIcon },
];

/** Soft cyan and violet light behind the brand content. */
function Glows() {
  return (
    <>
      <span aria-hidden="true" className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-brand-cyan/25 blur-3xl" />
      <span aria-hidden="true" className="absolute -right-24 -bottom-40 h-[28rem] w-[28rem] rounded-full bg-brand-violet/30 blur-3xl" />
      <span aria-hidden="true" className="brand-dots absolute inset-0 opacity-40" />
    </>
  );
}

/** Desktop (lg+): the left half of login and sign-up. */
export function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-brand-navy text-white lg:flex">
      <Glows />
      <div className="relative flex w-full flex-col justify-between p-12 xl:p-16">
        <div className="flex items-center gap-3">
          <LogoMark size="lg" preload />
          <div>
            <p className="text-[20px] font-bold tracking-[0.28em]">MANOVA</p>
            <p className="text-[12px] text-white/55">{TAGLINE}</p>
          </div>
        </div>

        <div className="max-w-[460px]">
          <h2 className="text-[38px] leading-[1.08] font-bold tracking-[-0.03em] xl:text-[44px]">
            A new universe <span className="brand-gradient-text">for your mind.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-white/65">
            Your thoughts. Your knowledge. Your goals. One intelligent space.
          </p>

          <ul className="mt-10 flex flex-col gap-5">
            {PILLARS.map(({ title, text, Icon }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-[12px] border border-white/10 bg-white/5 text-brand-cyan">
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block text-[14px] font-semibold">{title}</span>
                  <span className="block text-[13px] text-white/55">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[11px] text-white/40">
          © {BRAND_NAME} · {BRAND_DOMAIN}
        </p>
      </div>
    </aside>
  );
}

/** Phones and tablets (below lg): a compact navy header above the form. */
export function BrandHeader() {
  return (
    <header className="relative overflow-hidden bg-brand-navy px-6 pt-8 pb-10 text-white lg:hidden">
      <Glows />
      <div className="relative flex flex-col items-center text-center">
        <LogoMark size="lg" preload />
        <p className="mt-3 text-[18px] font-bold tracking-[0.28em]">MANOVA</p>
        <p className="mt-1 text-[12px] text-white/55">{TAGLINE}</p>
        <p className="mt-3 text-[15px] font-semibold">
          A new universe <span className="brand-gradient-text">for your mind.</span>
        </p>
      </div>
    </header>
  );
}
