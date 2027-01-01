import Image from "next/image";

const SIZES = {
  sm: { px: 28, box: "h-7 w-7 rounded-lg" },
  md: { px: 36, box: "h-9 w-9 rounded-[11px]" },
  ml: { px: 44, box: "h-11 w-11 rounded-xl" },
  lg: { px: 56, box: "h-14 w-14 rounded-[16px]" },
  xl: { px: 88, box: "h-[88px] w-[88px] rounded-[24px]" },
} as const;

/**
 * The Manova mark: the gradient brain on its navy tile (public/brand/manova-mark.png).
 * Decorative: put the name in the surrounding link or text.
 */
export function LogoMark({ size = "md", preload = false }: { size?: keyof typeof SIZES; preload?: boolean }) {
  const s = SIZES[size];
  return (
    <span className={`relative flex flex-none overflow-hidden bg-brand-navy shadow-card ${s.box}`}>
      <Image src="/brand/manova-mark.png" alt="" width={s.px} height={s.px} preload={preload} className="h-full w-full" />
    </span>
  );
}
