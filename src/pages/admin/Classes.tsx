import { trpc } from "@/providers/trpc";
import { BookOpen, Users, UserCog } from "lucide-react";

export default function AdminClasses() {
  const { data: classList } = trpc.class.list.useQuery();

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Classes & Sections</h2>
      <div className="space-y-4">
        {(classList || []).map((cls) => (
          <div key={cls.id} className="bg-[#1E293B] border border-white/[0.06] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.04] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#6366F1]/10 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-[#818CF8]" />
                </div>
                <div>
                  <h3 className="font-semibold">{cls.name}</h3>
                  <p className="text-xs text-[#64748B]">Level {cls.numericLevel}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#94A3B8]">
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />
                  {(cls.sections || []).reduce((sum, s) => sum + (s.studentCount || 0), 0)} students
                </span>
                <span>{cls.sections?.length || 0} sections</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4">
              {(cls.sections || []).map((sec) => (
                <div key={sec.id} className="bg-[#0F172A]/50 rounded-lg p-4 border border-white/[0.04]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">Section {sec.name}</span>
                    <span className="text-xs text-[#64748B]">Room {sec.roomNumber}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                    <UserCog className="w-3.5 h-3.5" />
                    <span>Class Teacher: {sec.teacherName || "Not assigned"}</span>
                  </div>
                  <div className="mt-2 text-xs text-[#64748B]">
                    {sec.studentCount || 0} students
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {(!classList || classList.length === 0) && (
          <div className="py-12 text-center text-sm text-[#64748B]">
            <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40" />No classes found
          </div>
        )}
      </div>
    </div>
  );
}
