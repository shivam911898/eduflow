import { z } from "zod";
import { createRouter, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { teachers, users, classSubjectTeachers, classes, sections, subjects } from "@db/schema";
import { eq, like } from "drizzle-orm";

export const teacherRouter = createRouter({
  list: adminQuery
    .input(
      z.object({
        department: z.string().optional(),
        search: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      let query = db
        .select({
          id: teachers.id,
          userId: teachers.userId,
          employeeId: teachers.employeeId,
          department: teachers.department,
          qualification: teachers.qualification,
          joinDate: teachers.joinDate,
          specialization: teachers.specialization,
          emergencyContact: teachers.emergencyContact,
          subjects: teachers.subjects,
          name: users.name,
          email: users.email,
          phone: users.phone,
          status: users.status,
        })
        .from(teachers)
        .innerJoin(users, eq(teachers.userId, users.id));

      if (input?.search) {
        query = query.where(like(users.name, `%${input.search}%`)) as typeof query;
      }

      return query;
    }),

  getById: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [teacher] = await db
        .select({
          id: teachers.id,
          userId: teachers.userId,
          employeeId: teachers.employeeId,
          department: teachers.department,
          qualification: teachers.qualification,
          joinDate: teachers.joinDate,
          specialization: teachers.specialization,
          address: teachers.address,
          emergencyContact: teachers.emergencyContact,
          subjects: teachers.subjects,
          name: users.name,
          email: users.email,
          phone: users.phone,
          status: users.status,
        })
        .from(teachers)
        .innerJoin(users, eq(teachers.userId, users.id))
        .where(eq(teachers.id, input.id))
        .limit(1);

      if (!teacher) return null;

      const assignedClasses = await db
        .select({
          className: classes.name,
          sectionName: sections.name,
          subjectName: subjects.name,
        })
        .from(classSubjectTeachers)
        .innerJoin(classes, eq(classSubjectTeachers.classId, classes.id))
        .innerJoin(sections, eq(classSubjectTeachers.sectionId, sections.id))
        .innerJoin(subjects, eq(classSubjectTeachers.subjectId, subjects.id))
        .where(eq(classSubjectTeachers.teacherId, input.id));

      return { ...teacher, assignedClasses };
    }),

  create: adminQuery
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        phone: z.string().optional(),
        employeeId: z.string().min(1),
        department: z.enum(["science", "mathematics", "english", "hindi", "social_science", "computer", "arts", "physical_education", "music", "other"]),
        qualification: z.string().optional(),
        joinDate: z.string(),
        specialization: z.string().optional(),
        address: z.string().optional(),
        emergencyContact: z.string().optional(),
        subjects: z.array(z.string()).optional(),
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
        role: "teacher",
        status: "active",
      });

      const userId = Number(userResult[0].insertId);

      await db.insert(teachers).values({
        userId,
        employeeId: input.employeeId,
        department: input.department,
        qualification: input.qualification || null,
        joinDate: new Date(input.joinDate),
        specialization: input.specialization || null,
        address: input.address || null,
        emergencyContact: input.emergencyContact || null,
        subjects: input.subjects ? JSON.stringify(input.subjects) : null,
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
        department: z.enum(["science", "mathematics", "english", "hindi", "social_science", "computer", "arts", "physical_education", "music", "other"]).optional(),
        qualification: z.string().optional(),
        specialization: z.string().optional(),
        emergencyContact: z.string().optional(),
        subjects: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;

      const teacher = await db
        .select()
        .from(teachers)
        .where(eq(teachers.id, id))
        .limit(1);

      if (!teacher[0]) throw new Error("Teacher not found");

      const updateData: Record<string, unknown> = {};
      if (data.department !== undefined) updateData.department = data.department;
      if (data.qualification !== undefined) updateData.qualification = data.qualification;
      if (data.specialization !== undefined) updateData.specialization = data.specialization;
      if (data.emergencyContact !== undefined) updateData.emergencyContact = data.emergencyContact;
      if (data.subjects !== undefined) updateData.subjects = JSON.stringify(data.subjects);

      if (Object.keys(updateData).length > 0) {
        await db.update(teachers).set(updateData).where(eq(teachers.id, id));
      }

      const userUpdate: Record<string, unknown> = {};
      if (data.name !== undefined) userUpdate.name = data.name;
      if (data.email !== undefined) userUpdate.email = data.email;
      if (data.phone !== undefined) userUpdate.phone = data.phone;

      if (Object.keys(userUpdate).length > 0) {
        await db.update(users).set(userUpdate).where(eq(users.id, teacher[0].userId));
      }

      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const teacher = await db
        .select()
        .from(teachers)
        .where(eq(teachers.id, input.id))
        .limit(1);

      if (teacher[0]) {
        await db.delete(classSubjectTeachers).where(eq(classSubjectTeachers.teacherId, input.id));
        await db.delete(teachers).where(eq(teachers.id, input.id));
        await db.delete(users).where(eq(users.id, teacher[0].userId));
      }

      return { success: true };
    }),

  assignClass: adminQuery
    .input(
      z.object({
        teacherId: z.number(),
        classId: z.number(),
        sectionId: z.number(),
        subjectId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.insert(classSubjectTeachers).values({
        teacherId: input.teacherId,
        classId: input.classId,
        sectionId: input.sectionId,
        subjectId: input.subjectId,
      });
      return { success: true };
    }),
});
