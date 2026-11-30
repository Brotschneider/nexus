import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  padded?: boolean;
}

export function Panel({ title, eyebrow, actions, padded = true, className, children, ...rest }: PanelProps) {
  return (
    <section {...rest} className={cn("glass relative rounded-2xl", padded && "p-5 sm:p-6", className)}>
      {(title || actions || eyebrow) && (
        <header className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-arcane-bright/80">{eyebrow}</p>}
            {title && <h2 className="text-lg font-semibold text-ink">{title}</h2>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
