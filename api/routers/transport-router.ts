import { z } from "zod";
import { createRouter, adminQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { transportRoutes, transportStops, transportNotices, users } from "@db/schema";
import { eq, sql } from "drizzle-orm";

export const transportRouter = createRouter({
  routes: authedQuery.query(async () => {
    const db = getDb();
    return db.select().from(transportRoutes).orderBy(transportRoutes.routeNumber);
  }),

  getRoute: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [route] = await db
        .select()
        .from(transportRoutes)
        .where(eq(transportRoutes.id, input.id))
        .limit(1);

      if (!route) return null;

      const stops = await db
        .select()
        .from(transportStops)
        .where(eq(transportStops.routeId, input.id))
        .orderBy(transportStops.stopOrder);

      return { ...route, stops };
    }),

  createRoute: adminQuery
    .input(
      z.object({
        routeNumber: z.string().min(1),
        routeName: z.string().min(1),
        driverName: z.string().optional(),
        driverContact: z.string().optional(),
        vehicleNumber: z.string().optional(),
        capacity: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(transportRoutes).values({
        routeNumber: input.routeNumber,
        routeName: input.routeName,
        driverName: input.driverName || null,
        driverContact: input.driverContact || null,
        vehicleNumber: input.vehicleNumber || null,
        capacity: input.capacity || null,
      });
      return { success: true, id: Number(result[0].insertId) };
    }),

  addStop: adminQuery
    .input(
      z.object({
        routeId: z.number(),
        stopName: z.string().min(1),
        stopOrder: z.number(),
        arrivalTime: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.insert(transportStops).values({
        routeId: input.routeId,
        stopName: input.stopName,
        stopOrder: input.stopOrder,
        arrivalTime: input.arrivalTime || null,
      });
      return { success: true };
    }),

  notices: authedQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        id: transportNotices.id,
        routeId: transportNotices.routeId,
        title: transportNotices.title,
        description: transportNotices.description,
        noticeType: transportNotices.noticeType,
        effectiveFrom: transportNotices.effectiveFrom,
        effectiveTill: transportNotices.effectiveTill,
        createdAt: transportNotices.createdAt,
        createdBy: transportNotices.createdBy,
        creatorName: users.name,
      })
      .from(transportNotices)
      .innerJoin(users, eq(transportNotices.createdBy, users.id))
      .orderBy(sql`${transportNotices.createdAt} DESC`);
  }),

  createNotice: adminQuery
    .input(
      z.object({
        routeId: z.number().optional(),
        title: z.string().min(1),
        description: z.string().min(1),
        noticeType: z.enum(["delay", "route_change", "breakdown", "general", "emergency"]),
        effectiveFrom: z.string(),
        effectiveTill: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      await db.insert(transportNotices).values({
        routeId: input.routeId || null,
        title: input.title,
        description: input.description,
        noticeType: input.noticeType,
        effectiveFrom: new Date(input.effectiveFrom),
        effectiveTill: input.effectiveTill ? new Date(input.effectiveTill) : null,
        createdBy: ctx.user.id,
      });
      return { success: true };
    }),
});
