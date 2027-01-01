import Link from "next/link";
import { LogoMark } from "@/components/layout/LogoMark";
import { BRAND_DOMAIN, BRAND_NAME } from "@/lib/brand";

/**
 * Login, sign-up, forgot and reset password: the landing page's light lavender look, kept simple.
 * Logo on top (back to /welcome), one white form card in the middle. No app sidebar.
 * `data-brand="manova"` switches the accent to the brand blue/indigo (globals.css).
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main
      data-brand="manova"
      className="relative flex min-h-svh flex-col overflow-hidden bg-[linear-gradient(160deg,#f4f1ff_0%,#eef3ff_55%,#f2f0ff_100%)] px-5 pt-5 pb-6 text-[#0d0a2c] md:px-10 md:pt-6"
    >
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(123,92,255,0.18),rgba(75,141,255,0.07)_55%,transparent)]"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-[260px] -left-[200px] h-[620px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(31,224,245,0.10),transparent)]"
      />

      <header className="relative mx-auto w-full max-w-[1296px]">
        <Link href="/welcome" className="inline-flex items-center gap-3">
          <LogoMark size="ml" preload />
          <span className="text-lg font-extrabold tracking-[0.24em] md:text-xl">MANOVA</span>
        </Link>
      </header>

      <div className="relative flex w-full flex-1 items-center justify-center py-8">
        <div className="w-full max-w-[420px] rounded-[22px] border border-[#e6e3f5] bg-white/90 p-7 text-ink shadow-[0_30px_60px_-28px_rgba(40,30,120,0.45)] backdrop-blur md:p-9">
          {children}
        </div>
      </div>

      <p className="relative text-center text-[11px] text-[#6b6890]">
        © {BRAND_NAME} · {BRAND_DOMAIN}
      </p>
    </main>
  );
}
