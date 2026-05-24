import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Users, UserCog, BookOpen, IndianRupee, ClipboardCheck, Bell, TrendingUp, TrendingDown } from "lucide-react";
import { Link } from "react-router";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data: dashboard } = trpc.dashboard.admin.useQuery();

  const stats = [
    { label: "Total Students", value: dashboard?.stats.totalStudents || 0, icon: Users, color: "text-[#818CF8]", bg: "bg-[#6366F1]/10", trend: "+3.2%", trendUp: true },
    { label: "Total Teachers", value: dashboard?.stats.totalTeachers || 0, icon: UserCog, color: "text-emerald-400", bg: "bg-emerald-500/10", trend: "+2 new", trendUp: true },
    { label: "Total Classes", value: dashboard?.stats.totalClasses || 0, icon: BookOpen, color: "text-sky-400", bg: "bg-sky-500/10", trend: "8 sections", trendUp: true },
    { label: "Pending Fees", value: dashboard?.stats.pendingFees || 0, icon: IndianRupee, color: "text-amber-400", bg: "bg-amber-500/10", trend: "23 students", trendUp: false },
  ];

  const formatNumber = (num: number) => {
    if (num >= 1000) return num.toLocaleString();
    return num.toString();
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-xl font-semibold">Welcome back, {user?.name?.split(" ")[0] || "Principal"}</h2>
        <p className="text-[#94A3B8] text-sm mt-0.5">Here&apos;s what&apos;s happening at your school today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.label === "Total Students" ? "/admin/students" :
                stat.label === "Total Teachers" ? "/admin/teachers" :
                stat.label === "Total Classes" ? "/admin/classes" : "/admin/fees"}
            className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-5 hover:border-[#6366F1]/25 transition-all duration-200 group"
          >
            <div className="flex items-start justify-between">
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <span className={`flex items-center gap-0.5 text-xs font-medium ${stat.trendUp ? "text-emerald-400" : "text-amber-400"}`}>
                {stat.trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {stat.trend}
              </span>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-bold">{stat.label === "Pending Fees" ? formatNumber(stat.value) : stat.value}</p>
              <p className="text-sm text-[#94A3B8] mt-0.5">{stat.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Notices */}
        <div className="lg:col-span-2 bg-[#1E293B] border border-white/[0.06] rounded-xl">
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#818CF8]" />
              Recent Notices
            </h3>
            <Link to="/admin/notices" className="text-xs text-[#818CF8] hover:text-[#6366F1] font-medium">
              View All
            </Link>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {(dashboard?.recentNotices || []).slice(0, 5).map((notice) => (
              <div key={notice.id} className="px-5 py-3.5 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-start gap-3">
                  <div className={`w-1 rounded-full self-stretch ${
                    notice.priority === "emergency" ? "bg-[#F43F5E]" :
                    notice.priority === "important" ? "bg-[#F59E0B]" : "bg-[#6366F1]"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        notice.priority === "emergency" ? "bg-[#F43F5E]/10 text-[#F43F5E]" :
                        notice.priority === "important" ? "bg-[#F59E0B]/10 text-[#F59E0B]" :
                        "bg-[#6366F1]/10 text-[#818CF8]"
                      }`}>
                        {notice.priority}
                      </span>
                      <span className="text-[10px] text-[#64748B] uppercase tracking-wider">
                        {notice.targetAudience}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#F1F5F9] truncate">{notice.title}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5 line-clamp-1">{notice.description}</p>
                  </div>
                </div>
              </div>
            ))}
            {(!dashboard?.recentNotices || dashboard.recentNotices.length === 0) && (
              <div className="px-5 py-8 text-center text-sm text-[#64748B]">No notices yet</div>
            )}
          </div>
        </div>

        {/* Attendance Overview */}
        <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <h3 className="font-semibold flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-emerald-400" />
              Today&apos;s Attendance
            </h3>
          </div>
          <div className="p-5">
            <div className="text-center py-4">
              <p className="text-4xl font-bold text-emerald-400">
                {dashboard?.stats.todayAttendance || 0}
              </p>
              <p className="text-sm text-[#94A3B8] mt-1">Students marked today</p>
            </div>
            <div className="space-y-2.5 mt-4">
              {[
                { label: "Present", color: "bg-emerald-500", width: "75%" },
                { label: "Absent", color: "bg-[#F43F5E]", width: "15%" },
                { label: "Late", color: "bg-[#F59E0B]", width: "10%" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                  <span className="text-sm text-[#94A3B8] w-14">{item.label}</span>
                  <div className="flex-1 h-2 bg-white/[0.04] rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full`} style={{ width: item.width }} />
                  </div>
                </div>
              ))}
            </div>
            <Link
              to="/admin/attendance"
              className="block w-full mt-5 py-2 text-center text-sm font-medium text-[#818CF8] bg-[#6366F1]/10 hover:bg-[#6366F1]/20 rounded-lg transition-colors"
            >
              View Attendance Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
