import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { UserCog, Search, Plus, Trash2, Mail } from "lucide-react";

export default function AdminTeachers() {
  const [search, setSearch] = useState("");
  const { data: teachers, refetch } = trpc.teacher.list.useQuery({ search: search || undefined });
  const deleteMutation = trpc.teacher.delete.useMutation({ onSuccess: () => refetch() });

  const deptColors: Record<string, string> = {
    science: "bg-emerald-500/10 text-emerald-400",
    mathematics: "bg-[#6366F1]/10 text-[#818CF8]",
    english: "bg-sky-500/10 text-sky-400",
    hindi: "bg-amber-500/10 text-amber-400",
    social_science: "bg-rose-500/10 text-rose-400",
    computer: "bg-cyan-500/10 text-cyan-400",
    arts: "bg-pink-500/10 text-pink-400",
    physical_education: "bg-orange-500/10 text-orange-400",
    music: "bg-violet-500/10 text-violet-400",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Teachers</h2>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366F1] hover:bg-[#818CF8] text-white text-sm font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Add Teacher
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
        <input type="text" placeholder="Search teachers..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#1E293B] border border-white/10 text-[#F1F5F9] placeholder-[#64748B] text-sm focus:outline-none focus:border-[#6366F1]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(teachers || []).map((t) => (
          <div key={t.id} className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-5 hover:border-[#6366F1]/20 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="w-12 h-12 rounded-full bg-[#6366F1]/15 flex items-center justify-center text-[#818CF8] text-lg font-semibold">
                {t.name?.charAt(0)}
              </div>
              <div className="flex items-center gap-1">
                <button className="p-1.5 rounded-lg text-[#64748B] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors"
                  onClick={() => deleteMutation.mutate({ id: t.id })}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h3 className="font-semibold text-[#F1F5F9]">{t.name}</h3>
            <p className="text-xs text-[#64748B] mt-0.5">{t.employeeId}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {t.department && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${deptColors[t.department] || "bg-white/5 text-[#94A3B8]"}`}>
                  {t.department.replace("_", " ")}
                </span>
              )}
              {t.specialization && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-[#94A3B8]">{t.specialization}</span>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-white/[0.04] flex items-center gap-3 text-xs text-[#64748B]">
              {t.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{t.email}</span>}
            </div>
          </div>
        ))}
        {(!teachers || teachers.length === 0) && (
          <div className="col-span-full py-12 text-center text-sm text-[#64748B]">
            <UserCog className="w-8 h-8 mx-auto mb-2 opacity-40" />No teachers found
          </div>
        )}
      </div>
    </div>
  );
}
