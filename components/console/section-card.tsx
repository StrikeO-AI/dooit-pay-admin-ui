import { cn } from "@/lib/utils";

export function SectionCard({
  title,
  meta,
  action,
  padded = false,
  className,
  children,
}: {
  title?: React.ReactNode;
  meta?: React.ReactNode;
  action?: React.ReactNode;
  /** Add default body padding; leave off for edge-to-edge tables/lists. */
  padded?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("rounded-md border border-border bg-card shadow-xs", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            {title && <h2 className="text-[15px] font-semibold">{title}</h2>}
            {meta && <span className="text-xs text-muted-foreground">{meta}</span>}
          </div>
          {action}
        </div>
      )}
      <div className={cn(padded && "p-5")}>{children}</div>
    </div>
  );
}

export function SectionLinkButton({
  onClick,
  children,
}: {
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-sm px-2 py-1 text-xs font-semibold text-teal-600 transition-colors hover:bg-muted"
    >
      {children}
    </button>
  );
}
