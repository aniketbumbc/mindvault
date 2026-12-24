import { LogoMark } from "@/components/layout/LogoMark";

/** Login and sign-up: a centered card, no sidebar. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 py-12">
      <div className="mb-8 flex items-center gap-3 font-serif text-[26px] text-ink">
        <LogoMark />
        Second Brain
      </div>
      <div className="w-full max-w-[400px] rounded-card border border-line bg-card p-7 shadow-card md:p-8">
        {children}
      </div>
    </main>
  );
}
