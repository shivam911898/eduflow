import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { ClipboardCheck, CheckCircle, XCircle, Clock, Calendar } from "lucide-react";

export default function AdminAttendance() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedClass, setSelectedClass] = useState("1");
  const [selectedSection, setSelectedSection] = useState("1");

  const { data: attendanceData } = trpc.attendance.getByClass.useQuery(
    { classId: Number(selectedClass), sectionId: Number(selectedSection), date },
    { enabled: !!selectedClass && !!selectedSection }
  );

  const markMutation = trpc.attendance.mark.useMutation();

  const presentCount = attendanceData?.filter((s) => s.attendance?.status === "present").length || 0;
  const absentCount = attendanceData?.filter((s) => s.attendance?.status === "absent").length || 0;
  const lateCount = attendanceData?.filter((s) => s.attendance?.status === "late").length || 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Attendance</h2>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#64748B]" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="h-9 px-3 rounded-lg bg-[#1E293B] border border-white/10 text-[#F1F5F9] text-sm focus:outline-none focus:border-[#6366F1]" />
          </div>
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#1E293B] border border-white/10 text-[#F1F5F9] text-sm focus:outline-none focus:border-[#6366F1]">
            {[5,6,7,8,9,10,11,12].map(c => <option key={c} value={c-4}>Class {c}</option>)}
          </select>
          <select value={selectedSection} onChange={(e) => setSelectedSection(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#1E293B] border border-white/10 text-[#F1F5F9] text-sm focus:outline-none focus:border-[#6366F1]">
            <option value="1">A</option><option value="2">B</option>
          </select>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Present", count: presentCount, icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { label: "Absent", count: absentCount, icon: XCircle, color: "text-[#F43F5E]", bg: "bg-[#F43F5E]/10" },
          { label: "Late", count: lateCount, icon: Clock, color: "text-[#F59E0B]", bg: "bg-amber-500/10" },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4 border border-white/[0.04]`}>
            <div className="flex items-center gap-2">
              <s.icon className={`w-4 h-4 ${s.color}`} />
              <span className="text-sm text-[#94A3B8]">{s.label}</span>
            </div>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.count}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#0F172A]/50 text-[#94A3B8] text-xs uppercase tracking-wider">
              <th className="px-4 py-3 text-left">Roll No</th>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {(attendanceData || []).map((s) => (
              <tr key={s.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 text-sm text-[#94A3B8]">{s.rollNumber}</td>
                <td className="px-4 py-3 text-sm font-medium">{s.name}</td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    {(["present", "absent", "late"] as const).map((status) => (
                      <button key={status} onClick={() =>
                        markMutation.mutate({ studentId: s.id, classId: Number(selectedClass), sectionId: Number(selectedSection), date, status })
                      }
                        className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                          s.attendance?.status === status
                            ? status === "present" ? "bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30" :
                              status === "absent" ? "bg-[#F43F5E]/20 text-[#F43F5E] ring-1 ring-[#F43F5E]/30" :
                              "bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/30"
                            : "bg-white/[0.03] text-[#64748B] hover:bg-white/[0.06]"
                        }`}>
                        {status.charAt(0).toUpperCase()}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
            {(!attendanceData || attendanceData.length === 0) && (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-sm text-[#64748B]">
                <ClipboardCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />No students in this class
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
