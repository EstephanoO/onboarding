"use client";

export function AgendaSidebarSkeleton() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
        <div className="h-3 w-24 rounded-full bg-muted/80" />
        <div className="mt-4 space-y-2">
          <div className="h-10 rounded-xl border border-border/70 bg-card/70" />
          <div className="h-10 rounded-xl border border-border/70 bg-card/70" />
        </div>
      </div>
      <div className="rounded-2xl border border-border/80 bg-card/60 p-4">
        <div className="h-3 w-28 rounded-full bg-muted/80" />
        <div className="mt-4 space-y-2">
          <div className="h-9 rounded-xl border border-border/70 bg-card/70" />
          <div className="h-9 rounded-xl border border-border/70 bg-card/70" />
          <div className="h-9 rounded-xl border border-border/70 bg-card/70" />
        </div>
      </div>
    </div>
  );
}
