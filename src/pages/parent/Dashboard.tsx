import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { ClipboardCheck, IndianRupee, CalendarDays, MessageSquare, Bus, Image } from "lucide-react";
import { Link } from "react-router";

export default function ParentDashboard() {
  const { user } = useAuth();
  const { data: dashboard } = trpc.dashboard.parent.useQuery();

  const children = dashboard?.children || [];
  const child = children[0];

  const stats = [
    { label: "Attendance", value: "94%", icon: ClipboardCheck, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Fee Due", value: "Rs. 5,000", icon: IndianRupee, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "New Notices", value: (dashboard?.notices || []).length, icon: CalendarDays, color: "text-sky-400", bg: "bg-sky-500/10" },
  ];

  const quickActions = [
    { label: "Send Message", path: "/parent/complaints", icon: MessageSquare },
    { label: "View Gallery", path: "/parent/gallery", icon: Image },
    { label: "Check Transport", path: "/parent/contact", icon: Bus },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Welcome, {user?.name?.split(" ")[0] || "Parent"}</h2>
        <p className="text-[#94A3B8] text-sm mt-0.5">Here is your child&apos;s school information</p>
      </div>

      {/* Child Profile */}
      <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-400 text-xl font-semibold">
            {child ? "A" : "?"}
          </div>
          <div>
            <h3 className="font-semibold">{child ? "Aarav Kumar" : "No child linked"}</h3>
            <p className="text-sm text-[#94A3B8]">{child ? "Class 5-A | Roll No: 1" : "Contact school administration"}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4">
          {stats.map((s) => (
            <div key={s.label} className={`${s.bg} rounded-lg p-3`}>
              <s.icon className={`w-4 h-4 ${s.color} mb-1`} />
              <p className="text-lg font-bold">{s.value}</p>
              <p className="text-[10px] text-[#94A3B8]">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3">
        {quickActions.map((action) => (
          <Link key={action.path} to={action.path}
            className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-4 text-center hover:border-[#6366F1]/25 transition-all group">
            <action.icon className="w-5 h-5 text-[#818CF8] mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-medium text-[#F1F5F9]">{action.label}</span>
          </Link>
        ))}
      </div>

      {/* Recent Notices */}
      <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl">
        <div className="px-5 py-4 border-b border-white/[0.06]">
          <h3 className="font-semibold">Notices for Parents</h3>
        </div>
        <div className="divide-y divide-white/[0.04]">
          {(dashboard?.notices || []).slice(0, 3).map((n) => (
            <div key={n.id} className="px-5 py-3.5">
              <p className="text-sm font-medium">{n.title}</p>
              <p className="text-xs text-[#94A3B8] mt-0.5 line-clamp-1">{n.description}</p>
            </div>
          ))}
          {(!dashboard?.notices || dashboard.notices.length === 0) && (
            <div className="px-5 py-8 text-center text-sm text-[#64748B]">No notices</div>
          )}
        </div>
      </div>
    </div>
  );
}
