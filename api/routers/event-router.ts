import { z } from "zod";
import { createRouter, adminQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { events, gallery, users } from "@db/schema";
import { eq, sql } from "drizzle-orm";

export const eventRouter = createRouter({
  list: authedQuery
    .input(
      z.object({
        eventType: z.enum(["academic", "sports", "cultural", "holiday", "other"]).optional(),
        limit: z.number().default(20),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      let query = db
        .select({
          id: events.id,
          title: events.title,
          description: events.description,
          eventDate: events.eventDate,
          eventType: events.eventType,
          createdAt: events.createdAt,
          createdBy: events.createdBy,
          creatorName: users.name,
        })
        .from(events)
        .innerJoin(users, eq(events.createdBy, users.id));

      if (input?.eventType) {
        query = query.where(eq(events.eventType, input.eventType)) as typeof query;
      }

      return query
        .orderBy(sql`${events.eventDate} DESC`)
        .limit(input?.limit || 20);
    }),

  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [event] = await db
        .select()
        .from(events)
        .where(eq(events.id, input.id))
        .limit(1);

      if (!event) return null;

      const photos = await db
        .select()
        .from(gallery)
        .where(eq(gallery.eventId, input.id));

      return { ...event, photos };
    }),

  create: adminQuery
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        eventDate: z.string(),
        eventType: z.enum(["academic", "sports", "cultural", "holiday", "other"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const result = await db.insert(events).values({
        title: input.title,
        description: input.description || null,
        eventDate: new Date(input.eventDate),
        eventType: input.eventType,
        createdBy: ctx.user.id,
      });
      return { success: true, id: Number(result[0].insertId) };
    }),

  update: adminQuery
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        eventDate: z.string().optional(),
        eventType: z.enum(["academic", "sports", "cultural", "holiday", "other"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      const updateData: Record<string, unknown> = {};
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.eventDate !== undefined) updateData.eventDate = new Date(data.eventDate);
      if (data.eventType !== undefined) updateData.eventType = data.eventType;

      await db.update(events).set(updateData).where(eq(events.id, id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(gallery).where(eq(gallery.eventId, input.id));
      await db.delete(events).where(eq(events.id, input.id));
      return { success: true };
    }),
});

export const galleryRouter = createRouter({
  list: authedQuery
    .input(
      z.object({
        eventId: z.number().optional(),
        limit: z.number().default(50),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      let query = db
        .select({
          id: gallery.id,
          eventId: gallery.eventId,
          title: gallery.title,
          fileUrl: gallery.fileUrl,
          fileType: gallery.fileType,
          createdAt: gallery.createdAt,
          uploadedBy: gallery.uploadedBy,
          uploaderName: users.name,
        })
        .from(gallery)
        .innerJoin(users, eq(gallery.uploadedBy, users.id));

      if (input?.eventId) {
        query = query.where(eq(gallery.eventId, input.eventId)) as typeof query;
      }

      return query.orderBy(sql`${gallery.createdAt} DESC`).limit(input?.limit || 50);
    }),

  upload: adminQuery
    .input(
      z.object({
        eventId: z.number(),
        title: z.string().optional(),
        fileUrl: z.string(),
        fileType: z.enum(["image", "video"]).default("image"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      await db.insert(gallery).values({
        eventId: input.eventId,
        title: input.title || null,
        fileUrl: input.fileUrl,
        fileType: input.fileType,
        uploadedBy: ctx.user.id,
      });
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(gallery).where(eq(gallery.id, input.id));
      return { success: true };
    }),
});
