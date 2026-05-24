import { z } from "zod";
import { createRouter, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { parents, users, students, classes, sections } from "@db/schema";
import { eq, like } from "drizzle-orm";
import { sql } from "drizzle-orm";

export const parentRouter = createRouter({
  list: adminQuery
    .input(z.object({ search: z.string().optional() }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      let query = db
        .select({
          id: parents.id,
          userId: parents.userId,
          occupation: parents.occupation,
          address: parents.address,
          emergencyContact: parents.emergencyContact,
          name: users.name,
          email: users.email,
          phone: users.phone,
          status: users.status,
          childrenCount: sql<number>`(SELECT COUNT(*) FROM students WHERE parentId = ${parents.id})`,
        })
        .from(parents)
        .innerJoin(users, eq(parents.userId, users.id));

      if (input?.search) {
        query = query.where(like(users.name, `%${input.search}%`)) as typeof query;
      }

      return query;
    }),

  getById: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [parent] = await db
        .select({
          id: parents.id,
          userId: parents.userId,
          occupation: parents.occupation,
          address: parents.address,
          emergencyContact: parents.emergencyContact,
          name: users.name,
          email: users.email,
          phone: users.phone,
        })
        .from(parents)
        .innerJoin(users, eq(parents.userId, users.id))
        .where(eq(parents.id, input.id))
        .limit(1);

      if (!parent) return null;

      const children = await db
        .select({
          id: students.id,
          rollNumber: students.rollNumber,
          name: users.name,
          className: classes.name,
          sectionName: sections.name,
        })
        .from(students)
        .innerJoin(users, eq(students.userId, users.id))
        .innerJoin(classes, eq(students.classId, classes.id))
        .innerJoin(sections, eq(students.sectionId, sections.id))
        .where(eq(students.parentId, input.id));

      return { ...parent, children };
    }),

  create: adminQuery
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        phone: z.string().optional(),
        occupation: z.string().optional(),
        address: z.string().min(1),
        emergencyContact: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { hashPassword } = await import("../local-auth");

      const hashedPassword = await hashPassword(input.password);

      const userResult = await db.insert(users).values({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        phone: input.phone || null,
        role: "parent",
        status: "active",
      });

      const userId = Number(userResult[0].insertId);

      await db.insert(parents).values({
        userId,
        occupation: input.occupation || null,
        address: input.address,
        emergencyContact: input.emergencyContact,
      });

      return { success: true, userId };
    }),
});
