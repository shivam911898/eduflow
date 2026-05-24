import { z } from "zod";
import { createRouter, adminQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { messages, users } from "@db/schema";
import { eq, sql } from "drizzle-orm";

export const messageRouter = createRouter({
  list: adminQuery
    .input(
      z.object({
        status: z.enum(["new", "read", "replied", "resolved"]).optional(),
        messageType: z.enum(["general", "fee_issue", "academic", "transport", "complaint", "other"]).optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      let query = db
        .select({
          id: messages.id,
          senderId: messages.senderId,
          subject: messages.subject,
          message: messages.message,
          messageType: messages.messageType,
          status: messages.status,
          reply: messages.reply,
          repliedAt: messages.repliedAt,
          createdAt: messages.createdAt,
          senderName: users.name,
          senderEmail: users.email,
        })
        .from(messages)
        .innerJoin(users, eq(messages.senderId, users.id));

      const conditions = [];
      if (input?.status) conditions.push(eq(messages.status, input.status));
      if (input?.messageType) conditions.push(eq(messages.messageType, input.messageType));

      if (conditions.length > 0) {
        query = query.where(sql.join(conditions, sql` AND `)) as typeof query;
      }

      return query.orderBy(sql`${messages.createdAt} DESC`);
    }),

  getById: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [msg] = await db
        .select({
          id: messages.id,
          senderId: messages.senderId,
          subject: messages.subject,
          message: messages.message,
          messageType: messages.messageType,
          status: messages.status,
          reply: messages.reply,
          repliedBy: messages.repliedBy,
          repliedAt: messages.repliedAt,
          createdAt: messages.createdAt,
          senderName: users.name,
          senderEmail: users.email,
        })
        .from(messages)
        .innerJoin(users, eq(messages.senderId, users.id))
        .where(eq(messages.id, input.id))
        .limit(1);

      return msg || null;
    }),

  create: authedQuery
    .input(
      z.object({
        subject: z.string().min(1),
        message: z.string().min(1),
        messageType: z.enum(["general", "fee_issue", "academic", "transport", "complaint", "other"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      await db.insert(messages).values({
        senderId: ctx.user.id,
        subject: input.subject,
        message: input.message,
        messageType: input.messageType,
        status: "new",
      });
      return { success: true };
    }),

  reply: adminQuery
    .input(
      z.object({
        id: z.number(),
        reply: z.string().min(1),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      await db
        .update(messages)
        .set({
          reply: input.reply,
          repliedBy: ctx.user.id,
          repliedAt: new Date(),
          status: "replied",
        })
        .where(eq(messages.id, input.id));
      return { success: true };
    }),

  updateStatus: adminQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["new", "read", "replied", "resolved"]),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(messages)
        .set({ status: input.status })
        .where(eq(messages.id, input.id));
      return { success: true };
    }),
});
