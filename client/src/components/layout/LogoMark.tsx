import { BrainIcon } from "@/components/icons";

const SIZES = {
  md: { box: "h-[34px] w-[34px] rounded-[10px]", icon: 21 },
  sm: { box: "h-7 w-7 rounded-lg", icon: 17 },
} as const;

/** App mark: white brain on a rounded square in the workspace accent (teal Work / red Personal). */
export function LogoMark({ size = "md" }: { size?: keyof typeof SIZES }) {
  const s = SIZES[size];
  return (
    <span className={`flex flex-none items-center justify-center bg-accent-strong text-white shadow-card ${s.box}`}>
      <BrainIcon size={s.icon} strokeWidth={1.6} />
    </span>
  );
}
