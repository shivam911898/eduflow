import { useState, useRef, useEffect } from "react";
import { trpc } from "@/providers/trpc";
import { Sparkles, X, Send, Bot, User } from "lucide-react";

export function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: string; content: string }>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sendMessage = trpc.chat.send.useMutation({
    onSuccess: (data) => {
      setChatHistory((prev) => [...prev, { role: "assistant", content: data.response }]);
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sendMessage.isPending) return;

    const userMessage = message.trim();
    setChatHistory((prev) => [...prev, { role: "user", content: userMessage }]);
    setMessage("");
    sendMessage.mutate({ message: userMessage });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  return (
    <>
      {/* Floating trigger button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-50 w-12 h-12 rounded-full bg-[#6366F1] hover:bg-[#818CF8] text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
        >
          <Sparkles className="w-5 h-5" />
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-2rem)] bg-[#1E293B] rounded-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="h-12 px-4 flex items-center justify-between border-b border-white/10 bg-[#6366F1]/10">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#818CF8]" />
              <span className="font-medium text-sm">EduFlow Assistant</span>
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F1F5F9]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatHistory.length === 0 && (
              <div className="text-center py-8">
                <Sparkles className="w-10 h-10 text-[#6366F1] mx-auto mb-3" />
                <p className="text-[#94A3B8] text-sm">
                  Hi! I&apos;m your EduFlow assistant. Ask me anything about the platform!
                </p>
              </div>
            )}
            {chatHistory.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === "user" ? "bg-[#6366F1]/20" : "bg-emerald-500/20"
                }`}>
                  {msg.role === "user" ? <User className="w-3.5 h-3.5 text-[#818CF8]" /> : <Bot className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                  msg.role === "user"
                    ? "bg-[#6366F1] text-white rounded-br-sm"
                    : "bg-white/[0.04] text-[#F1F5F9] rounded-bl-sm border border-white/5"
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {sendMessage.isPending && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="bg-white/[0.04] border border-white/5 px-3 py-2 rounded-xl rounded-bl-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1]/20"
              />
              <button
                type="submit"
                disabled={sendMessage.isPending || !message.trim()}
                className="p-2 rounded-lg bg-[#6366F1] hover:bg-[#818CF8] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
