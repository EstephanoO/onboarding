"use client";

export function InsightsPageSkeleton() {
  const tiles = ["tile-1", "tile-2", "tile-3", "tile-4"];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          {tiles.map((tile) => (
            <div
              key={tile}
              className="rounded-2xl border border-border/80 bg-card/60 p-4"
            >
              <div className="h-3 w-20 rounded-full bg-muted/80" />
              <div className="mt-4 h-8 rounded-xl border border-border/70 bg-card/70" />
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
          <div className="h-3 w-24 rounded-full bg-muted/80" />
          <div className="mt-4 h-40 rounded-xl border border-border/70 bg-card/70" />
        </div>
      </div>
      <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
        <div className="h-3 w-24 rounded-full bg-muted/80" />
        <div className="mt-4 space-y-2">
          <div className="h-10 rounded-xl border border-border/70 bg-card/70" />
          <div className="h-10 rounded-xl border border-border/70 bg-card/70" />
          <div className="h-10 rounded-xl border border-border/70 bg-card/70" />
        </div>
      </div>
    </div>
  );
}
