import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Users, Search, Plus, Trash2 } from "lucide-react";

export default function AdminStudents() {
  const [search, setSearch] = useState("");
  const { data: students, refetch } = trpc.student.list.useQuery({ search: search || undefined });

  const deleteMutation = trpc.student.delete.useMutation({
    onSuccess: () => { refetch(); },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Students</h2>
        <button
          onClick={() => alert("Student registration form coming soon!")}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366F1] hover:bg-[#818CF8] text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Student
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
        <input
          type="text"
          placeholder="Search students..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#1E293B] border border-white/10 text-[#F1F5F9] placeholder-[#64748B] text-sm focus:outline-none focus:border-[#6366F1]"
        />
      </div>

      {/* Table */}
      <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#0F172A]/50 text-[#94A3B8] text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left font-medium">Student</th>
                <th className="px-4 py-3 text-left font-medium">Roll No</th>
                <th className="px-4 py-3 text-left font-medium">Class</th>
                <th className="px-4 py-3 text-left font-medium">Parent</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {(students || []).map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#6366F1]/15 flex items-center justify-center text-[#818CF8] text-xs font-semibold">
                        {s.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-xs text-[#64748B]">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-[#94A3B8]">{s.rollNumber}</td>
                  <td className="px-4 py-3 text-sm text-[#94A3B8]">{s.className} {s.sectionName}</td>
                  <td className="px-4 py-3 text-sm text-[#94A3B8]">{s.parentName}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      s.status === "active" ? "bg-emerald-500/10 text-emerald-400" : "bg-[#F43F5E]/10 text-[#F43F5E]"
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => deleteMutation.mutate({ id: s.id })}
                      className="p-1.5 rounded-lg text-[#64748B] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {(!students || students.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#64748B]">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No students found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
