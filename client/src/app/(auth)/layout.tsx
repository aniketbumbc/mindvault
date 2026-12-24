import { LogoMark } from "@/components/layout/LogoMark";

/**
 * Login and sign-up: a centered card, no sidebar.
 * Uses the coral accent (the Personal workspace colours in globals.css).
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main
      data-workspace="personal"
      className="flex min-h-screen flex-col items-center justify-center px-5 py-12"
    >
      <div className="mb-8 flex items-center gap-3 font-serif text-[23px] text-ink">
        <LogoMark />
        Second Brain
      </div>
      <div className="w-full max-w-100 rounded-card border border-line bg-card p-7 shadow-card md:p-8">
        {children}
      </div>
    </main>
  );
}
