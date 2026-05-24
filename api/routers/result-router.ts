import { z } from "zod";
import { createRouter, teacherQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { results, marks, subjects, users, students, teachers as teachersTable } from "@db/schema";
import { eq, sql } from "drizzle-orm";

function calculateGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
}

export const resultRouter = createRouter({
  list: authedQuery
    .input(
      z.object({
        classId: z.number().optional(),
        sectionId: z.number().optional(),
        academicYear: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      let query = db
        .select({
          id: results.id,
          examName: results.examName,
          maxMarks: results.maxMarks,
          examDate: results.examDate,
          academicYear: results.academicYear,
          classId: results.classId,
          sectionId: results.sectionId,
          subjectId: results.subjectId,
          teacherId: results.teacherId,
          createdAt: results.createdAt,
        })
        .from(results);

      const conditions = [];
      if (input?.classId) conditions.push(eq(results.classId, input.classId));
      if (input?.sectionId) conditions.push(eq(results.sectionId, input.sectionId));
      if (input?.academicYear) conditions.push(eq(results.academicYear, input.academicYear));

      if (conditions.length > 0) {
        query = query.where(sql.join(conditions, sql` AND `)) as typeof query;
      }

      return query.orderBy(sql`${results.createdAt} DESC`);
    }),

  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [result] = await db
        .select()
        .from(results)
        .where(eq(results.id, input.id))
        .limit(1);

      if (!result) return null;

      const allMarks = await db
        .select({
          id: marks.id,
          studentId: marks.studentId,
          marksObtained: marks.marksObtained,
          grade: marks.grade,
          remarks: marks.remarks,
          studentName: users.name,
          rollNumber: students.rollNumber,
        })
        .from(marks)
        .innerJoin(students, eq(marks.studentId, students.id))
        .innerJoin(users, eq(students.userId, users.id))
        .where(eq(marks.resultId, input.id));

      return { ...result, marks: allMarks };
    }),

  create: teacherQuery
    .input(
      z.object({
        examName: z.string().min(1),
        classId: z.number(),
        sectionId: z.number(),
        subjectId: z.number(),
        maxMarks: z.number(),
        examDate: z.string().optional(),
        academicYear: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      const teacherRecord = await db
        .select()
        .from(teachersTable)
        .where(eq(teachersTable.userId, ctx.user.id))
        .limit(1);

      const teacherId = teacherRecord[0]?.id || 0;

      const result = await db.insert(results).values({
        examName: input.examName,
        classId: input.classId,
        sectionId: input.sectionId,
        subjectId: input.subjectId,
        maxMarks: input.maxMarks,
        examDate: input.examDate ? new Date(input.examDate) : null,
        academicYear: input.academicYear,
        teacherId,
      });

      return { success: true, id: Number(result[0].insertId) };
    }),

  addMarks: teacherQuery
    .input(
      z.object({
        resultId: z.number(),
        marks: z.array(
          z.object({
            studentId: z.number(),
            marksObtained: z.number(),
            remarks: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      const [result] = await db
        .select()
        .from(results)
        .where(eq(results.id, input.resultId))
        .limit(1);

      if (!result) throw new Error("Result not found");

      for (const mark of input.marks) {
        const percentage = (mark.marksObtained / result.maxMarks) * 100;
        const grade = calculateGrade(percentage);

        await db.insert(marks).values({
          resultId: input.resultId,
          studentId: mark.studentId,
          marksObtained: mark.marksObtained,
          grade,
          remarks: mark.remarks || null,
        });
      }

      return { success: true };
    }),

  getByStudent: authedQuery
    .input(z.object({ studentId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();

      const studentMarks = await db
        .select({
          id: marks.id,
          marksObtained: marks.marksObtained,
          grade: marks.grade,
          remarks: marks.remarks,
          examName: results.examName,
          maxMarks: results.maxMarks,
          examDate: results.examDate,
          academicYear: results.academicYear,
          subjectName: subjects.name,
        })
        .from(marks)
        .innerJoin(results, eq(marks.resultId, results.id))
        .innerJoin(subjects, eq(results.subjectId, subjects.id))
        .where(eq(marks.studentId, input.studentId))
        .orderBy(sql`${results.examDate} DESC`);

      return studentMarks;
    }),
});
