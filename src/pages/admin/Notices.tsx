import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Bell, Plus, AlertTriangle, Siren, Info, X } from "lucide-react";

export default function AdminNotices() {
  const { data: notices, refetch } = trpc.notice.list.useQuery({ limit: 50 });
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", priority: "normal" as const, targetAudience: "all" as const });

  const createMutation = trpc.notice.create.useMutation({ onSuccess: () => { refetch(); setShowCreate(false); setForm({ title: "", description: "", priority: "normal", targetAudience: "all" }); } });
  const deleteMutation = trpc.notice.delete.useMutation({ onSuccess: () => refetch() });

  const priorityConfig = {
    normal: { color: "border-l-[#6366F1]", badge: "bg-[#6366F1]/10 text-[#818CF8]", icon: Info },
    important: { color: "border-l-[#F59E0B]", badge: "bg-[#F59E0B]/10 text-[#F59E0B]", icon: AlertTriangle },
    emergency: { color: "border-l-[#F43F5E]", badge: "bg-[#F43F5E]/10 text-[#F43F5E]", icon: Siren },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Notices & Announcements</h2>
        <button onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366F1] hover:bg-[#818CF8] text-white text-sm font-medium rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Create Notice
        </button>
      </div>

      <div className="space-y-3">
        {(notices || []).map((notice) => {
          const config = priorityConfig[notice.priority as keyof typeof priorityConfig] || priorityConfig.normal;
          const Icon = config.icon;
          return (
            <div key={notice.id} className={`bg-[#1E293B] border border-white/[0.06] border-l-4 ${config.color} rounded-xl p-5 hover:border-white/[0.1] transition-all`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${config.badge}`}>
                      <Icon className="w-3 h-3" />{notice.priority}
                    </span>
                    <span className="text-[10px] text-[#64748B] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.04]">
                      {notice.targetAudience}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[#F1F5F9]">{notice.title}</h3>
                  <p className="text-sm text-[#94A3B8] mt-1 line-clamp-2">{notice.description}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-[#64748B]">
                    <span>By {notice.posterName}</span>
                    <span>{notice.createdAt ? new Date(notice.createdAt).toLocaleDateString() : ""}</span>
                  </div>
                </div>
                <button onClick={() => deleteMutation.mutate({ id: notice.id })}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors ml-3">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
        {(!notices || notices.length === 0) && (
          <div className="py-12 text-center text-sm text-[#64748B]">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-40" />No notices yet
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1E293B] rounded-2xl border border-white/10 shadow-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">Create Notice</h3>
              <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg text-[#64748B] hover:bg-white/[0.06]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.04] border border-white/10 text-[#F1F5F9] text-sm focus:outline-none focus:border-[#6366F1]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-[#F1F5F9] text-sm focus:outline-none focus:border-[#6366F1] resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as typeof form.priority })}
                    className="w-full h-10 px-3 rounded-lg bg-white/[0.04] border border-white/10 text-[#F1F5F9] text-sm focus:outline-none focus:border-[#6366F1]">
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Target</label>
                  <select value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value as typeof form.targetAudience })}
                    className="w-full h-10 px-3 rounded-lg bg-white/[0.04] border border-white/10 text-[#F1F5F9] text-sm focus:outline-none focus:border-[#6366F1]">
                    <option value="all">All</option>
                    <option value="teachers">Teachers</option>
                    <option value="students">Students</option>
                    <option value="parents">Parents</option>
                  </select>
                </div>
              </div>
              <button onClick={() => createMutation.mutate(form)}
                disabled={!form.title || !form.description || createMutation.isPending}
                className="w-full h-10 rounded-lg bg-[#6366F1] hover:bg-[#818CF8] text-white font-medium text-sm transition-colors disabled:opacity-50">
                {createMutation.isPending ? "Publishing..." : "Publish Notice"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
