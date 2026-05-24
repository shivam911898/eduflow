import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { BookOpen, Users, ClipboardCheck, Bell } from "lucide-react";
import { Link } from "react-router";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { data: dashboard } = trpc.dashboard.teacher.useQuery();

  const stats = [
    { label: "Classes Today", value: 4, icon: BookOpen, color: "text-[#818CF8]", bg: "bg-[#6366F1]/10" },
    { label: "Students", value: 142, icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Pending Attendance", value: 2, icon: ClipboardCheck, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "New Notices", value: (dashboard?.notices || []).length, icon: Bell, color: "text-sky-400", bg: "bg-sky-500/10" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Good Morning, {user?.name?.split(" ")[0] || "Teacher"}</h2>
        <p className="text-[#94A3B8] text-sm mt-0.5">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-5">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-[#94A3B8] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Schedule */}
        <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <h3 className="font-semibold">Today&apos;s Schedule</h3>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {[
              { time: "8:00 - 9:00", cls: "Class 5-A", subject: "Mathematics", room: "105A", status: "done" },
              { time: "9:00 - 10:00", cls: "Class 6-B", subject: "Mathematics", room: "106B", status: "done" },
              { time: "10:30 - 11:30", cls: "Class 7-A", subject: "Algebra", room: "107A", status: "current" },
              { time: "11:30 - 12:30", cls: "Class 8-B", subject: "Geometry", room: "108B", status: "upcoming" },
            ].map((period, i) => (
              <div key={i} className={`px-5 py-3.5 flex items-center justify-between ${period.status === "current" ? "bg-[#6366F1]/5" : ""}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-1 rounded-full self-stretch ${period.status === "done" ? "bg-emerald-500" : period.status === "current" ? "bg-[#6366F1]" : "bg-white/10"}`} />
                  <div>
                    <p className="text-sm font-medium">{period.cls} - {period.subject}</p>
                    <p className="text-xs text-[#64748B]">Room {period.room}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-[#94A3B8]">{period.time}</p>
                  {period.status === "current" && <span className="text-[10px] text-[#818CF8] font-medium">Now</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Notices */}
        <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <h3 className="font-semibold">Recent Notices</h3>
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
          <Link to="/teacher/notices" className="block px-5 py-3 text-sm text-[#818CF8] hover:text-[#6366F1] border-t border-white/[0.04]">View All Notices</Link>
        </div>
      </div>
    </div>
  );
}
