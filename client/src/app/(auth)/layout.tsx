import { AppPreviewRow } from "@/components/auth/AppPreview";
import { Glows, TAGLINE } from "@/components/auth/BrandPanel";
import { LogoMark } from "@/components/layout/LogoMark";
import { BRAND_DOMAIN, BRAND_NAME } from "@/lib/brand";

/**
 * Login, sign-up, forgot and reset password: one full-screen navy page. Logo on top, a row of
 * app preview cards, the form card, then the headline. No app sidebar.
 * `data-brand="manova"` switches the accent to the brand blue/indigo (globals.css).
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main
      data-brand="manova"
      className="relative flex min-h-screen flex-col items-center overflow-hidden bg-brand-navy px-5 pt-8 pb-6 text-white md:pt-12"
    >
      <Glows />

      <header className="relative flex items-center gap-3">
        <LogoMark size="lg" preload />
        <div>
          <p className="text-[18px] leading-none font-bold tracking-[0.28em] md:text-[20px]">MANOVA</p>
          <p className="mt-1.5 text-[12px] leading-none text-white/55">{TAGLINE}</p>
        </div>
      </header>

      {/* What the app looks like: the four preview cards in a row (swipe on phones) */}
      <div className="relative mt-6 w-full md:mt-8">
        <AppPreviewRow />
      </div>

      <div className="relative flex w-full flex-1 items-start justify-center pt-4 pb-8 md:pt-6 md:pb-10">
        {/* The form card stays light, so the forms read exactly as before. */}
        <div className="relative w-full max-w-[420px] rounded-card bg-card p-7 text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/10 md:p-9">
          {children}
        </div>
      </div>

      <div className="relative text-center">
        <p className="text-[20px] leading-tight font-bold tracking-[-0.02em] md:text-[26px]">
          A new universe <span className="brand-gradient-text">for your mind.</span>
        </p>
        <p className="mt-2 text-[13px] text-white/55">Your thoughts. Your knowledge. Your goals. One intelligent space.</p>
        <p className="mt-6 text-[11px] text-white/40">
          © {BRAND_NAME} · {BRAND_DOMAIN}
        </p>
      </div>
    </main>
  );
}
