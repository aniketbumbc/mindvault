import { BrandHeader, BrandPanel } from "@/components/auth/BrandPanel";

/**
 * Login and sign-up: the Manova brand panel on the left (desktop) or a brand
 * header on top (phones), and the form on the right. No app sidebar.
 * `data-brand="manova"` switches the accent to the brand blue/indigo (globals.css).
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main data-brand="manova" className="grid min-h-screen bg-bg lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <BrandPanel />
      <section className="flex min-w-0 flex-col">
        <BrandHeader />
        <div className="-mt-6 flex flex-1 items-start justify-center px-5 pb-12 lg:mt-0 lg:items-center lg:py-16">
          <div className="relative w-full max-w-[420px] rounded-card border border-line bg-card p-7 shadow-raised md:p-9 lg:shadow-card">
            {children}
          </div>
        </div>
        <p className="pb-6 text-center text-[11px] text-ink-3">
          Your thoughts. Your knowledge. Your goals. One intelligent space.
        </p>
      </section>
    </main>
  );
}
