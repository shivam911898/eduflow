import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { MessageSquare, Reply, CheckCircle, Clock } from "lucide-react";

export default function AdminMessages() {
  const { data: messages, refetch } = trpc.message.list.useQuery();
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");

  const replyMutation = trpc.message.reply.useMutation({
    onSuccess: () => { refetch(); setReplyingTo(null); setReplyText(""); },
  });

  const statusConfig: Record<string, { color: string; icon: typeof CheckCircle }> = {
    new: { color: "bg-[#6366F1]/10 text-[#818CF8]", icon: Clock },
    read: { color: "bg-white/5 text-[#94A3B8]", icon: CheckCircle },
    replied: { color: "bg-emerald-500/10 text-emerald-400", icon: CheckCircle },
    resolved: { color: "bg-sky-500/10 text-sky-400", icon: CheckCircle },
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Parent Messages & Complaints</h2>

      <div className="space-y-3">
        {(messages || []).map((msg) => {
          const config = statusConfig[msg.status] || statusConfig.new;
          const StatusIcon = config.icon;
          return (
            <div key={msg.id} className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${config.color}`}>
                      <StatusIcon className="w-3 h-3" />{msg.status}
                    </span>
                    <span className="text-[10px] text-[#64748B] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.04]">
                      {msg.messageType.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="font-semibold">{msg.subject}</h3>
                  <p className="text-sm text-[#94A3B8] mt-1">{msg.message}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-[#64748B]">
                    <span>From: {msg.senderName}</span>
                    <span>{msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : ""}</span>
                  </div>

                  {msg.reply && (
                    <div className="mt-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                      <p className="text-xs font-medium text-emerald-400 mb-1">Reply:</p>
                      <p className="text-sm text-[#94A3B8]">{msg.reply}</p>
                    </div>
                  )}

                  {replyingTo === msg.id ? (
                    <div className="mt-3 flex gap-2">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type your reply..."
                        rows={2}
                        className="flex-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-[#F1F5F9] text-sm focus:outline-none focus:border-[#6366F1] resize-none"
                      />
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => replyMutation.mutate({ id: msg.id, reply: replyText })}
                          disabled={!replyText.trim()}
                          className="px-3 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#818CF8] text-white text-xs font-medium disabled:opacity-50"
                        >
                          Send
                        </button>
                        <button
                          onClick={() => setReplyingTo(null)}
                          className="px-3 py-1.5 rounded-lg bg-white/[0.04] text-[#94A3B8] text-xs hover:bg-white/[0.08]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : !msg.reply && (
                    <button
                      onClick={() => setReplyingTo(msg.id)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#818CF8] hover:text-[#6366F1]"
                    >
                      <Reply className="w-3.5 h-3.5" />Reply
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {(!messages || messages.length === 0) && (
          <div className="py-12 text-center text-sm text-[#64748B]">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />No messages yet
          </div>
        )}
      </div>
    </div>
  );
}
