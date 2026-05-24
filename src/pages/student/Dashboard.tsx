import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { ClipboardCheck, IndianRupee, BookOpen, CalendarDays, TrendingUp } from "lucide-react";
import { Link } from "react-router";

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data: dashboard } = trpc.dashboard.student.useQuery();

  const stats = [
    { label: "Attendance", value: `${dashboard?.stats?.attendanceRate || 0}%`, icon: ClipboardCheck, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Fee Status", value: dashboard?.stats?.totalFees && dashboard.stats.paidFees >= dashboard.stats.totalFees ? "Paid" : "Due", icon: IndianRupee, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "Assignments", value: (dashboard?.assignments || []).length, icon: BookOpen, color: "text-[#818CF8]", bg: "bg-[#6366F1]/10" },
    { label: "Notices", value: (dashboard?.notices || []).length, icon: CalendarDays, color: "text-sky-400", bg: "bg-sky-500/10" },
  ];

  const quickLinks = [
    { label: "My Attendance", path: "/student/attendance", icon: ClipboardCheck },
    { label: "Homework", path: "/student/homework", icon: BookOpen },
    { label: "Results", path: "/student/results", icon: TrendingUp },
    { label: "Fee Details", path: "/student/fees", icon: IndianRupee },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#6366F1]/15 flex items-center justify-center text-[#818CF8] text-xl font-semibold">
          {user?.name?.charAt(0)}
        </div>
        <div>
          <h2 className="text-xl font-semibold">Hello, {user?.name?.split(" ")[0] || "Student"}</h2>
          <p className="text-[#94A3B8] text-sm">Class 5-A | Roll No: 1</p>
        </div>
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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickLinks.map((link) => (
          <Link key={link.path} to={link.path}
            className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-5 text-center hover:border-[#6366F1]/25 transition-all group">
            <link.icon className="w-6 h-6 text-[#818CF8] mx-auto mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium text-[#F1F5F9]">{link.label}</span>
          </Link>
        ))}
      </div>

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
      </div>
    </div>
  );
}
