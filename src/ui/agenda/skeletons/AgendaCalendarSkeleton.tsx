"use client";

export function AgendaCalendarSkeleton() {
  const cells = Array.from({ length: 28 }, (_, idx) => `calendar-cell-${idx + 1}`);

  return (
    <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
      <div className="h-4 w-40 rounded-full bg-muted/80" />
      <div className="mt-4 grid grid-cols-7 gap-2">
        {cells.map((cell) => (
          <div
            key={cell}
            className="h-10 rounded-lg border border-border/70 bg-card/70"
          />
        ))}
      </div>
    </div>
  );
}
