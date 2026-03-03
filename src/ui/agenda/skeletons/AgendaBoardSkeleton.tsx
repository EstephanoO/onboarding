"use client";

export function AgendaBoardSkeleton() {
  const columns = ["col-1", "col-2", "col-3"];
  const cards = ["a", "b", "c", "d"];

  return (
    <div className="grid gap-3 md:grid-cols-3">
      {columns.map((column) => (
        <div
          key={column}
          className="rounded-2xl border border-border/80 bg-card/60 p-4"
        >
          <div className="h-3 w-24 rounded-full bg-muted/80" />
          <div className="mt-4 space-y-2">
            {cards.map((card) => (
              <div
                key={`${column}-${card}`}
                className="h-10 rounded-xl border border-border/70 bg-card/70"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
