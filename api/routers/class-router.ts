import { z } from "zod";
import { createRouter, adminQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { classes, sections, subjects, classSubjectTeachers, teachers, users, students } from "@db/schema";
import { eq, sql } from "drizzle-orm";

export const classRouter = createRouter({
  list: authedQuery.query(async () => {
    const db = getDb();
    const allClasses = await db.select().from(classes).orderBy(classes.numericLevel);

    const result = [];
    for (const cls of allClasses) {
      const classSections = await db
        .select({
          id: sections.id,
          name: sections.name,
          roomNumber: sections.roomNumber,
          classTeacherId: sections.classTeacherId,
          teacherName: users.name,
          studentCount: sql<number>`(SELECT COUNT(*) FROM students WHERE classId = ${cls.id} AND sectionId = ${sections.id})`,
        })
        .from(sections)
        .leftJoin(teachers, eq(sections.classTeacherId, teachers.id))
        .leftJoin(users, eq(teachers.userId, users.id))
        .where(eq(sections.classId, cls.id));

      result.push({ ...cls, sections: classSections });
    }

    return result;
  }),

  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [cls] = await db
        .select()
        .from(classes)
        .where(eq(classes.id, input.id))
        .limit(1);

      if (!cls) return null;

      const classSections = await db
        .select({
          id: sections.id,
          name: sections.name,
          roomNumber: sections.roomNumber,
          classTeacherId: sections.classTeacherId,
          teacherName: users.name,
        })
        .from(sections)
        .leftJoin(teachers, eq(sections.classTeacherId, teachers.id))
        .leftJoin(users, eq(teachers.userId, users.id))
        .where(eq(sections.classId, input.id));

      const subjectTeachers = await db
        .select({
          subjectName: subjects.name,
          teacherName: users.name,
          sectionName: sections.name,
        })
        .from(classSubjectTeachers)
        .innerJoin(subjects, eq(classSubjectTeachers.subjectId, subjects.id))
        .innerJoin(teachers, eq(classSubjectTeachers.teacherId, teachers.id))
        .innerJoin(users, eq(teachers.userId, users.id))
        .innerJoin(sections, eq(classSubjectTeachers.sectionId, sections.id))
        .where(eq(classSubjectTeachers.classId, input.id));

      const studentCount = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(students)
        .where(eq(students.classId, input.id));

      return {
        ...cls,
        sections: classSections,
        subjectTeachers,
        totalStudents: studentCount[0]?.count || 0,
      };
    }),

  create: adminQuery
    .input(z.object({ name: z.string().min(1), numericLevel: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(classes).values({
        name: input.name,
        numericLevel: input.numericLevel,
      });
      return { success: true, id: Number(result[0].insertId) };
    }),

  addSection: adminQuery
    .input(
      z.object({
        classId: z.number(),
        name: z.string().min(1),
        roomNumber: z.string().optional(),
        classTeacherId: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(sections).values({
        classId: input.classId,
        name: input.name,
        roomNumber: input.roomNumber || null,
        classTeacherId: input.classTeacherId || null,
      });
      return { success: true, id: Number(result[0].insertId) };
    }),

  assignTeacher: adminQuery
    .input(
      z.object({
        classId: z.number(),
        sectionId: z.number(),
        subjectId: z.number(),
        teacherId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.insert(classSubjectTeachers).values({
        classId: input.classId,
        sectionId: input.sectionId,
        subjectId: input.subjectId,
        teacherId: input.teacherId,
      });
      return { success: true };
    }),
});

export const subjectRouter = createRouter({
  list: authedQuery.query(async () => {
    const db = getDb();
    return db.select().from(subjects);
  }),

  create: adminQuery
    .input(
      z.object({
        name: z.string().min(1),
        code: z.string().min(1),
        department: z.enum(["science", "mathematics", "english", "hindi", "social_science", "computer", "arts", "physical_education", "music", "other"]),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(subjects).values({
        name: input.name,
        code: input.code,
        department: input.department,
      });
      return { success: true, id: Number(result[0].insertId) };
    }),
});
