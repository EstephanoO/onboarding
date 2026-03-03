type KpiStripProps = {
  items: {
    key: string;
    label: string;
    value: string;
    context?: string;
    tone?: "neutral" | "amber" | "blue";
    active?: boolean;
  }[];
  onSelect?: (key: string) => void;
};

export function KpiStrip({ items, onSelect }: KpiStripProps) {
  return (
    <section className="grid gap-3 md:grid-cols-4">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onSelect?.(item.key)}
          className={`rounded-2xl border px-4 py-3 text-left transition hover:border-accent-blue/40 hover:bg-accent-blue/5 ${
            item.active
              ? "border-accent-blue/50 bg-accent-blue/10"
              : item.tone === "amber"
                ? "border-accent-amber/40 bg-accent-amber/10"
                : item.tone === "blue"
                  ? "border-accent-blue/30 bg-accent-blue/5"
                  : "border-border/60 bg-card/50"
          }`}
        >
          <p className="text-[12px] text-foreground/70">
            <span className="text-xl font-semibold text-foreground">{item.value}</span>
            <span className="ml-2 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              {item.label}
            </span>
          </p>
          {item.context ? (
            <p className="mt-1 text-[11px] text-muted-foreground">{item.context}</p>
          ) : null}
        </button>
      ))}
    </section>
  );
}
