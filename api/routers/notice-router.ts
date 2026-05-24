import { z } from "zod";
import { createRouter, adminQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { notices, noticeReads, users } from "@db/schema";
import { eq, sql } from "drizzle-orm";

export const noticeRouter = createRouter({
  list: authedQuery
    .input(
      z.object({
        priority: z.enum(["normal", "important", "emergency"]).optional(),
        targetAudience: z.enum(["all", "teachers", "students", "parents", "class"]).optional(),
        limit: z.number().default(20),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const db = getDb();
      let query = db
        .select({
          id: notices.id,
          title: notices.title,
          description: notices.description,
          priority: notices.priority,
          targetAudience: notices.targetAudience,
          targetClassId: notices.targetClassId,
          postedBy: notices.postedBy,
          createdAt: notices.createdAt,
          expiresAt: notices.expiresAt,
          posterName: users.name,
        })
        .from(notices)
        .innerJoin(users, eq(notices.postedBy, users.id));

      const conditions = [];
      if (input?.priority) conditions.push(eq(notices.priority, input.priority));
      if (input?.targetAudience) conditions.push(eq(notices.targetAudience, input.targetAudience));

      const userRole = ctx.user.role;
      if (userRole === "teacher") {
        conditions.push(sql`${notices.targetAudience} IN ('all', 'teachers')`);
      } else if (userRole === "student") {
        conditions.push(sql`${notices.targetAudience} IN ('all', 'students')`);
      } else if (userRole === "parent") {
        conditions.push(sql`${notices.targetAudience} IN ('all', 'parents')`);
      }

      if (conditions.length > 0) {
        query = query.where(sql.join(conditions, sql` AND `)) as typeof query;
      }

      const results = await query
        .orderBy(sql`${notices.createdAt} DESC`)
        .limit(input?.limit || 20);

      const reads = await db
        .select()
        .from(noticeReads)
        .where(eq(noticeReads.userId, ctx.user.id));

      const readSet = new Set(reads.map((r) => r.noticeId));

      return results.map((n) => ({
        ...n,
        isRead: readSet.has(n.id),
      }));
    }),

  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [notice] = await db
        .select({
          id: notices.id,
          title: notices.title,
          description: notices.description,
          priority: notices.priority,
          targetAudience: notices.targetAudience,
          targetClassId: notices.targetClassId,
          createdAt: notices.createdAt,
          expiresAt: notices.expiresAt,
          posterName: users.name,
        })
        .from(notices)
        .innerJoin(users, eq(notices.postedBy, users.id))
        .where(eq(notices.id, input.id))
        .limit(1);

      return notice || null;
    }),

  create: adminQuery
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        priority: z.enum(["normal", "important", "emergency"]),
        targetAudience: z.enum(["all", "teachers", "students", "parents", "class"]),
        targetClassId: z.number().optional(),
        expiresAt: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      await db.insert(notices).values({
        title: input.title,
        description: input.description,
        priority: input.priority,
        targetAudience: input.targetAudience,
        targetClassId: input.targetClassId || null,
        postedBy: ctx.user.id,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      });
      return { success: true };
    }),

  update: adminQuery
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        description: z.string().min(1).optional(),
        priority: z.enum(["normal", "important", "emergency"]).optional(),
        targetAudience: z.enum(["all", "teachers", "students", "parents", "class"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      const updateData: Record<string, unknown> = {};
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.priority !== undefined) updateData.priority = data.priority;
      if (data.targetAudience !== undefined) updateData.targetAudience = data.targetAudience;

      await db.update(notices).set(updateData).where(eq(notices.id, id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(notices).where(eq(notices.id, input.id));
      return { success: true };
    }),

  markRead: authedQuery
    .input(z.object({ noticeId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      await db.insert(noticeReads).values({
        noticeId: input.noticeId,
        userId: ctx.user.id,
      }).onDuplicateKeyUpdate({ set: { readAt: new Date() } });
      return { success: true };
    }),

  getUnreadCount: authedQuery.query(async ({ ctx }) => {
    const db = getDb();

    const allNotices = await db
      .select({ id: notices.id })
      .from(notices)
      .where(
        sql`${notices.targetAudience} = 'all' OR (
          ${notices.targetAudience} = ${ctx.user.role + "s"}
        )`
      );

    const reads = await db
      .select({ noticeId: noticeReads.noticeId })
      .from(noticeReads)
      .where(eq(noticeReads.userId, ctx.user.id));

    const readSet = new Set(reads.map((r) => r.noticeId));
    const unreadCount = allNotices.filter((n) => !readSet.has(n.id)).length;

    return { unreadCount };
  }),
});
