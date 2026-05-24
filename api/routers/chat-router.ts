import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";

// In-memory chat history per user session
const chatHistories: Map<number, { role: string; content: string }[]> = new Map();

export const chatRouter = createRouter({
  send: authedQuery
    .input(z.object({ message: z.string().min(1) }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id;

      // Get or create chat history for this user
      if (!chatHistories.has(userId)) {
        chatHistories.set(userId, [
          {
            role: "system",
            content:
              "You are EduFlow Assistant, a helpful AI assistant for a school management system. " +
              "You help users with school-related queries, explain platform features, " +
              "and provide guidance on using the system. Be concise, friendly, and professional. " +
              "You can help with: attendance tracking, fee management, notice creation, " +
              "assignment management, result entry, and general school administration.",
          },
        ]);
      }

      const history = chatHistories.get(userId)!;
      history.push({ role: "user", content: input.message });

      // Keep only last 20 messages (plus system)
      while (history.length > 21) {
        history.splice(1, 1);
      }

      // Call AI service
      try {
        const kimiOpenUrl = process.env.KIMI_OPEN_URL || "";
        const appId = process.env.APP_ID || "";
        const appSecret = process.env.APP_SECRET || "";

        const response = await fetch(`${kimiOpenUrl}/v1/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${appId}:${appSecret}`,
          },
          body: JSON.stringify({
            model: "deepseek-v3",
            messages: history.map((h) => ({ role: h.role, content: h.content })),
            max_tokens: 2000,
            temperature: 0.7,
          }),
        });

        if (!response.ok) {
          throw new Error(`AI service error: ${response.status}`);
        }

        const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
        const assistantMessage = data.choices?.[0]?.message?.content || "I'm sorry, I couldn't process your request. Please try again.";

        history.push({ role: "assistant", content: assistantMessage });

        return { response: assistantMessage };
      } catch {
        // Fallback response if AI service is unavailable
        const fallbackResponse = getFallbackResponse(input.message);
        history.push({ role: "assistant", content: fallbackResponse });
        return { response: fallbackResponse };
      }
    }),

  history: authedQuery.query(({ ctx }) => {
    const userId = ctx.user.id;
    const history = chatHistories.get(userId) || [];
    return history.filter((h) => h.role !== "system");
  }),

  clear: authedQuery.mutation(({ ctx }) => {
    chatHistories.delete(ctx.user.id);
    return { success: true };
  }),
});

function getFallbackResponse(message: string): string {
  const lowerMsg = message.toLowerCase();

  if (lowerMsg.includes("attendance")) {
    return "To mark attendance, go to the Attendance page from your sidebar. Teachers can mark attendance class-wise by selecting the class, section, and date. Students and parents can view attendance history and statistics from their dashboards.";
  }
  if (lowerMsg.includes("fee")) {
    return "Fee management allows admins to set up fee structures, assign fees to students, record payments, and generate receipts. Students and parents can view their fee status and payment history from the Fees section.";
  }
  if (lowerMsg.includes("notice")) {
    return "Notices can be created by admins from the Notices page. You can set priority levels (Normal, Important, Emergency) and target specific audiences (All, Teachers, Students, Parents, or specific classes).";
  }
  if (lowerMsg.includes("assignment")) {
    return "Teachers can create assignments from the Assignments page. Students can view their pending assignments, submit their work, and track their grades. Teachers can grade submissions and provide feedback.";
  }
  if (lowerMsg.includes("result") || lowerMsg.includes("mark")) {
    return "Results are managed through the Results page. Teachers can create exam records and enter marks for each student. Students and parents can view their performance reports and track progress over time.";
  }
  if (lowerMsg.includes("transport") || lowerMsg.includes("bus")) {
    return "The Transport section allows admins to manage bus routes, driver contacts, and send transport-related announcements like delays or route changes.";
  }

  return "I'm here to help you with EduFlow! I can assist with questions about attendance, fees, notices, assignments, results, transport, and general platform usage. What would you like to know?";
}
