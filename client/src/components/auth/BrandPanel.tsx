import { LogoMark } from "@/components/layout/LogoMark";
import { AppPreview } from "./AppPreview";
import { BRAND_DOMAIN, BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";

/** "Your AI brain" (the tagline, capitalised to start a line). */
export const TAGLINE = BRAND_TAGLINE.charAt(0).toUpperCase() + BRAND_TAGLINE.slice(1);

/** Soft cyan and violet light behind the brand content. */
export function Glows() {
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

        {/* What the app looks like, instead of describing it */}
        <div className="flex flex-1 items-center py-8">
          <AppPreview />
        </div>
        <div className="max-w-[460px]">
          <h2 className="text-[32px] leading-[1.08] font-bold tracking-[-0.03em] xl:text-[38px]">
            A new universe <span className="brand-gradient-text">for your mind.</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/65">
            Your thoughts. Your knowledge. Your goals. One intelligent space.
          </p>
        </div>

        <p className="text-[11px] text-white/40">
          © {BRAND_NAME} · {BRAND_DOMAIN}
        </p>
      </div>
    </aside>
  );
}

/** Phones and tablets (below lg): a slim navy header (logo row + two mock cards) above the form. */
export function BrandHeader() {
  return (
    <header className="relative overflow-hidden bg-brand-navy px-5 pt-6 pb-11 text-white lg:hidden">
      <Glows />
      <div className="relative flex flex-col items-center">
        <div className="flex items-center gap-2.5">
          <LogoMark size="sm" preload />
          <div>
            <p className="text-[15px] leading-none font-bold tracking-[0.28em]">MANOVA</p>
            <p className="mt-1 text-[11px] leading-none text-white/55">{TAGLINE}</p>
          </div>
        </div>
        {/* Smallest phones: shrink the two cards so they fit */}
        <div className="mt-5 origin-top max-[359px]:scale-[0.85]">
          <AppPreview compact />
        </div>
      </div>
    </header>
  );
}
