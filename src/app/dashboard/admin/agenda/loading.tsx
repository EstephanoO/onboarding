import { AgendaBoardSkeleton } from "@/src/ui/agenda/skeletons/AgendaBoardSkeleton";
import { AgendaCalendarSkeleton } from "@/src/ui/agenda/skeletons/AgendaCalendarSkeleton";
import { AgendaSidebarSkeleton } from "@/src/ui/agenda/skeletons/AgendaSidebarSkeleton";

export default function Loading() {
  return (
    <div className="space-y-4">
      <AgendaCalendarSkeleton />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <AgendaBoardSkeleton />
        <AgendaSidebarSkeleton />
      </div>
    </div>
  );
}
