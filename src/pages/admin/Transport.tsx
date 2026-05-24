import { trpc } from "@/providers/trpc";
import { Bus, MapPin, Phone, Clock, AlertTriangle } from "lucide-react";

export default function AdminTransport() {
  const { data: routes } = trpc.transport.routes.useQuery();
  const { data: notices } = trpc.transport.notices.useQuery();

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Transport & Bus Routes</h2>

      {/* Routes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(routes || []).map((route) => (
          <div key={route.id} className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-[#6366F1]/10 flex items-center justify-center">
                <Bus className="w-5 h-5 text-[#818CF8]" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Route {route.routeNumber}</h3>
                <p className="text-xs text-[#64748B]">{route.routeName}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              {route.driverName && (
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Driver: {route.driverName}</span>
                </div>
              )}
              {route.driverContact && (
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <Phone className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>{route.driverContact}</span>
                </div>
              )}
              {route.vehicleNumber && (
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <Bus className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>{route.vehicleNumber}</span>
                </div>
              )}
              {route.capacity && (
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <Clock className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Capacity: {route.capacity} students</span>
                </div>
              )}
            </div>
            <span className={`inline-flex mt-3 px-2 py-0.5 rounded-full text-xs font-medium ${
              route.status === "active" ? "bg-emerald-500/10 text-emerald-400" : "bg-[#F43F5E]/10 text-[#F43F5E]"
            }`}>
              {route.status}
            </span>
          </div>
        ))}
        {(!routes || routes.length === 0) && (
          <div className="col-span-full py-12 text-center text-sm text-[#64748B]">
            <Bus className="w-8 h-8 mx-auto mb-2 opacity-40" />No routes configured
          </div>
        )}
      </div>

      {/* Transport Notices */}
      <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl">
        <div className="px-5 py-4 border-b border-white/[0.06] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <h3 className="font-semibold">Transport Announcements</h3>
        </div>
        <div className="divide-y divide-white/[0.04]">
          {(notices || []).map((n) => (
            <div key={n.id} className="px-5 py-4">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  n.noticeType === "delay" ? "bg-amber-500/10 text-amber-400" :
                  n.noticeType === "emergency" ? "bg-[#F43F5E]/10 text-[#F43F5E]" :
                  "bg-[#6366F1]/10 text-[#818CF8]"
                }`}>{n.noticeType.replace("_", " ")}</span>
              </div>
              <h4 className="font-medium text-sm">{n.title}</h4>
              <p className="text-sm text-[#94A3B8] mt-0.5">{n.description}</p>
            </div>
          ))}
          {(!notices || notices.length === 0) && (
            <div className="px-5 py-8 text-center text-sm text-[#64748B]">No transport notices</div>
          )}
        </div>
      </div>
    </div>
  );
}
