import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";
import { Spinner } from "./Spinner";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "gold";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "text-white bg-[linear-gradient(110deg,#7c3aed,#4f46e5_45%,#2563eb)] shadow-[0_8px_30px_-8px_rgb(124_58_237/0.7),inset_0_1px_0_rgb(255_255_255/0.25)] hover:brightness-115 hover:shadow-[0_10px_36px_-6px_rgb(99_102_241/0.85),inset_0_1px_0_rgb(255_255_255/0.3)]",
  gold:
    "text-[#2a1600] bg-[linear-gradient(110deg,#fde68a,#fbbf24_45%,#f59e0b)] shadow-[0_8px_30px_-8px_rgb(251_191_36/0.65),inset_0_1px_0_rgb(255_255_255/0.5)] hover:brightness-110",
  secondary:
    "text-ink bg-panel-2/80 border border-line-strong hover:bg-panel-3 hover:border-arcane/50 shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]",
  ghost: "text-muted hover:text-ink hover:bg-white/5",
  danger: "text-white bg-rose-600/90 hover:bg-rose-500 shadow-[0_8px_24px_-10px_rgb(244_63_94/0.7)]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-lg",
  md: "h-11 px-5 text-[15px] gap-2 rounded-xl",
  lg: "h-13 px-7 text-base gap-2.5 rounded-xl",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ variant = "primary", size = "md", loading, icon, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cn(
        "relative inline-flex select-none items-center justify-center font-semibold tracking-wide transition-all duration-200 ease-out active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100 disabled:hover:brightness-100",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {loading ? <Spinner className="size-4" /> : icon}
      {children}
    </button>
  );
}
