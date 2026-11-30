import { formatAmount } from "@/lib/format";
import { cn } from "./cn";
import { CurrencyIcon, currencyLabel, type CurrencyKind } from "./CurrencyIcon";

/** Pill showing one balance, used in the top bar and in reward lists. */
export function CurrencyPill({ kind, amount, className }: { kind: CurrencyKind; amount: number; className?: string }) {
  return (
    <div
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-abyss/70 pl-1.5 pr-3 text-sm font-semibold tabular-nums text-ink",
        className,
      )}
      title={`${currencyLabel[kind]}: ${amount.toLocaleString("en")}`}
    >
      <CurrencyIcon kind={kind} className="size-6" />
      <span>{formatAmount(amount)}</span>
      <span className="sr-only">{currencyLabel[kind]}</span>
    </div>
  );
}

/** Inline amount with icon, e.g. inside buttons and reward rows. */
export function Amount({ kind, amount, className }: { kind: CurrencyKind; amount: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 font-semibold tabular-nums", className)}>
      <CurrencyIcon kind={kind} className="size-[1.1em]" />
      {formatAmount(amount)}
      <span className="sr-only"> {currencyLabel[kind]}</span>
    </span>
  );
}
