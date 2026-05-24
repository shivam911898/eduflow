import { trpc } from "@/providers/trpc";
import { CalendarDays } from "lucide-react";

export default function AdminEvents() {
  const { data: events } = trpc.event.list.useQuery();

  const typeColors: Record<string, string> = {
    academic: "bg-[#6366F1]/10 text-[#818CF8]",
    sports: "bg-emerald-500/10 text-emerald-400",
    cultural: "bg-amber-500/10 text-amber-400",
    holiday: "bg-sky-500/10 text-sky-400",
    other: "bg-white/5 text-[#94A3B8]",
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">School Events</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(events || []).map((event) => (
          <div key={event.id} className="bg-[#1E293B] border border-white/[0.06] rounded-xl overflow-hidden hover:border-[#6366F1]/20 transition-all">
            <div className="h-36 bg-gradient-to-br from-[#6366F1]/20 to-[#818CF8]/10 flex items-center justify-center">
              <CalendarDays className="w-12 h-12 text-[#6366F1]/30" />
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${typeColors[event.eventType] || typeColors.other}`}>
                  {event.eventType}
                </span>
              </div>
              <h3 className="font-semibold text-[#F1F5F9]">{event.title}</h3>
              <p className="text-sm text-[#94A3B8] mt-1 line-clamp-2">{event.description}</p>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/[0.04]">
                <span className="text-xs text-[#64748B]">
                  {event.eventDate ? new Date(event.eventDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : ""}
                </span>
                <span className="text-xs text-[#64748B]">By {event.creatorName}</span>
              </div>
            </div>
          </div>
        ))}
        {(!events || events.length === 0) && (
          <div className="col-span-2 py-12 text-center text-sm text-[#64748B]">
            <CalendarDays className="w-8 h-8 mx-auto mb-2 opacity-40" />No events yet
          </div>
        )}
      </div>
    </div>
  );
}
