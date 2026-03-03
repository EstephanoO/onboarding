"use client";

export function AdminGeoHubSkeleton() {
  const cards = ["map-1", "map-2", "map-3", "map-4"];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-3 w-32 rounded-full bg-muted/80" />
            <div className="mt-2 h-3 w-52 rounded-full bg-muted/70" />
          </div>
          <div className="h-6 w-24 rounded-full border border-accent-blue/30 bg-accent-blue/10" />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card}
              className="rounded-2xl border border-border/80 bg-card/60 p-4"
            >
              <div className="h-32 rounded-xl border border-border/80 bg-gradient-to-br from-accent-blue/10 via-card/60 to-accent-amber/10" />
              <div className="mt-3 space-y-2">
                <div className="h-3 w-32 rounded-full bg-muted/80" />
                <div className="h-3 w-40 rounded-full bg-muted/70" />
                <div className="h-7 w-28 rounded-full border border-accent-blue/30 bg-accent-blue/10" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
          <div className="h-3 w-28 rounded-full bg-muted/80" />
          <div className="mt-4 space-y-2">
            <div className="h-9 rounded-xl border border-border/70 bg-card/70" />
            <div className="h-9 rounded-xl border border-border/70 bg-card/70" />
            <div className="h-9 rounded-xl border border-border/70 bg-card/70" />
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
          <div className="h-3 w-28 rounded-full bg-muted/80" />
          <div className="mt-3 h-12 rounded-xl border border-border/70 bg-card/70" />
        </div>
      </aside>
    </div>
  );
}
