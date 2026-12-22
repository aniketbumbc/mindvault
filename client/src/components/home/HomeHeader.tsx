import { QuickCaptureButton } from "./QuickCaptureButton";
import { SearchBar } from "./SearchBar";

export function HomeHeader({ userName }: { userName: string }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-5 px-4 pt-6 pb-5 md:px-10 md:pt-[30px] md:pb-[22px]">
      <div>
        <h1 className="m-0 font-serif text-[34px] leading-[1.05] font-medium tracking-[-0.015em] text-ink md:text-[52px]">
          Good evening, {userName}
        </h1>
        <p className="mt-2 font-serif text-base text-ink-3 md:text-xl">
          A complete view of your year, and a way to talk to it.
        </p>
      </div>
      <div className="flex w-full items-center gap-3 md:w-auto md:gap-3.5">
        <SearchBar />
        <QuickCaptureButton />
      </div>
    </header>
  );
}
