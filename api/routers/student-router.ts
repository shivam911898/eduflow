import { z } from "zod";
import { createRouter, adminQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { students, users, classes, sections } from "@db/schema";
import { eq, and, like, sql } from "drizzle-orm";

export const studentRouter = createRouter({
  list: adminQuery
    .input(
      z.object({
        classId: z.number().optional(),
        sectionId: z.number().optional(),
        search: z.string().optional(),
        status: z.enum(["active", "inactive"]).optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      let query = db
        .select({
          id: students.id,
          rollNumber: students.rollNumber,
          admissionNumber: students.admissionNumber,
          dateOfBirth: students.dateOfBirth,
          gender: students.gender,
          bloodGroup: students.bloodGroup,
          admissionDate: students.admissionDate,
          classId: students.classId,
          sectionId: students.sectionId,
          parentId: students.parentId,
          userId: students.userId,
          name: users.name,
          email: users.email,
          phone: users.phone,
          status: users.status,
          className: classes.name,
          sectionName: sections.name,
          parentName: sql<string>`(SELECT name FROM users WHERE id = (SELECT userId FROM parents WHERE id = ${students.parentId}))`,
        })
        .from(students)
        .innerJoin(users, eq(students.userId, users.id))
        .innerJoin(classes, eq(students.classId, classes.id))
        .innerJoin(sections, eq(students.sectionId, sections.id));

      const conditions = [];
      if (input?.classId) conditions.push(eq(students.classId, input.classId));
      if (input?.sectionId) conditions.push(eq(students.sectionId, input.sectionId));
      if (input?.search) {
        conditions.push(like(users.name, `%${input.search}%`));
      }
      if (input?.status) conditions.push(eq(users.status, input.status));

      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as typeof query;
      }

      return query.orderBy(students.rollNumber);
    }),

  getById: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [student] = await db
        .select({
          id: students.id,
          rollNumber: students.rollNumber,
          admissionNumber: students.admissionNumber,
          dateOfBirth: students.dateOfBirth,
          gender: students.gender,
          bloodGroup: students.bloodGroup,
          admissionDate: students.admissionDate,
          address: students.address,
          classId: students.classId,
          sectionId: students.sectionId,
          parentId: students.parentId,
          userId: students.userId,
          name: users.name,
          email: users.email,
          phone: users.phone,
          status: users.status,
        })
        .from(students)
        .innerJoin(users, eq(students.userId, users.id))
        .where(eq(students.id, input.id))
        .limit(1);

      return student || null;
    }),

  create: adminQuery
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        phone: z.string().optional(),
        rollNumber: z.string().min(1),
        admissionNumber: z.string().min(1),
        classId: z.number(),
        sectionId: z.number(),
        parentId: z.number(),
        dateOfBirth: z.string(),
        gender: z.enum(["male", "female", "other"]),
        bloodGroup: z.enum(["a+", "a-", "b+", "b-", "ab+", "ab-", "o+", "o-"]).optional(),
        admissionDate: z.string(),
        address: z.string().optional(),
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
        role: "student",
        status: "active",
      });

      const userId = Number(userResult[0].insertId);

      await db.insert(students).values({
        userId,
        parentId: input.parentId,
        rollNumber: input.rollNumber,
        admissionNumber: input.admissionNumber,
        classId: input.classId,
        sectionId: input.sectionId,
        dateOfBirth: new Date(input.dateOfBirth),
        gender: input.gender,
        bloodGroup: input.bloodGroup || null,
        admissionDate: new Date(input.admissionDate),
        address: input.address || null,
      });

      return { success: true, userId };
    }),

  update: adminQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        rollNumber: z.string().optional(),
        classId: z.number().optional(),
        sectionId: z.number().optional(),
        status: z.enum(["active", "inactive"]).optional(),
        dateOfBirth: z.string().optional(),
        address: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;

      const student = await db
        .select()
        .from(students)
        .where(eq(students.id, id))
        .limit(1);

      if (!student[0]) throw new Error("Student not found");

      const updateData: Record<string, unknown> = {};
      if (data.rollNumber !== undefined) updateData.rollNumber = data.rollNumber;
      if (data.classId !== undefined) updateData.classId = data.classId;
      if (data.sectionId !== undefined) updateData.sectionId = data.sectionId;
      if (data.dateOfBirth !== undefined) updateData.dateOfBirth = new Date(data.dateOfBirth);
      if (data.address !== undefined) updateData.address = data.address;

      if (Object.keys(updateData).length > 0) {
        await db.update(students).set(updateData).where(eq(students.id, id));
      }

      const userUpdate: Record<string, unknown> = {};
      if (data.name !== undefined) userUpdate.name = data.name;
      if (data.email !== undefined) userUpdate.email = data.email;
      if (data.phone !== undefined) userUpdate.phone = data.phone;
      if (data.status !== undefined) userUpdate.status = data.status;

      if (Object.keys(userUpdate).length > 0) {
        await db.update(users).set(userUpdate).where(eq(users.id, student[0].userId));
      }

      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const student = await db
        .select()
        .from(students)
        .where(eq(students.id, input.id))
        .limit(1);

      if (student[0]) {
        await db.delete(students).where(eq(students.id, input.id));
        await db.delete(users).where(eq(users.id, student[0].userId));
      }

      return { success: true };
    }),

  getByParent: authedQuery
    .input(z.object({ parentId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select({
          id: students.id,
          rollNumber: students.rollNumber,
          admissionNumber: students.admissionNumber,
          name: users.name,
          className: classes.name,
          sectionName: sections.name,
          classId: students.classId,
          sectionId: students.sectionId,
        })
        .from(students)
        .innerJoin(users, eq(students.userId, users.id))
        .innerJoin(classes, eq(students.classId, classes.id))
        .innerJoin(sections, eq(students.sectionId, sections.id))
        .where(eq(students.parentId, input.parentId));
    }),
});
