import { z } from "zod";
import { createRouter, teacherQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { assignments, submissions, teachers as teachersTable, students as studentsTable } from "@db/schema";
import { eq, sql } from "drizzle-orm";

export const assignmentRouter = createRouter({
  list: authedQuery
    .input(
      z.object({
        classId: z.number().optional(),
        sectionId: z.number().optional(),
        teacherId: z.number().optional(),
        status: z.enum(["active", "closed", "draft"]).optional(),
      }).optional()
    )
    .query(async () => {
      const db = getDb();

      const results = await db
        .select({
          id: assignments.id,
          title: assignments.title,
          description: assignments.description,
          dueDate: assignments.dueDate,
          maxMarks: assignments.maxMarks,
          status: assignments.status,
          attachments: assignments.attachments,
          createdAt: assignments.createdAt,
          classId: assignments.classId,
          sectionId: assignments.sectionId,
          subjectId: assignments.subjectId,
          teacherId: assignments.teacherId,
        })
        .from(assignments)
        .orderBy(sql`${assignments.createdAt} DESC`);

      return results;
    }),

  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [assignment] = await db
        .select()
        .from(assignments)
        .where(eq(assignments.id, input.id))
        .limit(1);

      if (!assignment) return null;

      const allSubmissions = await db
        .select({
          id: submissions.id,
          studentId: submissions.studentId,
          submissionText: submissions.submissionText,
          submittedAt: submissions.submittedAt,
          marksObtained: submissions.marksObtained,
          feedback: submissions.feedback,
          status: submissions.status,
        })
        .from(submissions)
        .where(eq(submissions.assignmentId, input.id));

      return { ...assignment, submissions: allSubmissions };
    }),

  create: teacherQuery
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        classId: z.number(),
        sectionId: z.number(),
        subjectId: z.number(),
        dueDate: z.string(),
        maxMarks: z.number().default(100),
        attachments: z.array(z.string()).optional(),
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

      await db.insert(assignments).values({
        title: input.title,
        description: input.description || null,
        classId: input.classId,
        sectionId: input.sectionId,
        subjectId: input.subjectId,
        teacherId,
        dueDate: new Date(input.dueDate),
        maxMarks: input.maxMarks,
        attachments: input.attachments ? JSON.stringify(input.attachments) : null,
        status: "active",
      });

      return { success: true };
    }),

  delete: teacherQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(submissions).where(eq(submissions.assignmentId, input.id));
      await db.delete(assignments).where(eq(assignments.id, input.id));
      return { success: true };
    }),

  submit: authedQuery
    .input(
      z.object({
        assignmentId: z.number(),
        submissionText: z.string().optional(),
        attachments: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      const studentRecord = await db
        .select()
        .from(studentsTable)
        .where(eq(studentsTable.userId, ctx.user.id))
        .limit(1);

      const studentId = studentRecord[0]?.id || 0;

      await db.insert(submissions).values({
        assignmentId: input.assignmentId,
        studentId,
        submissionText: input.submissionText || null,
        attachments: input.attachments ? JSON.stringify(input.attachments) : null,
      });

      return { success: true };
    }),

  grade: teacherQuery
    .input(
      z.object({
        submissionId: z.number(),
        marksObtained: z.number(),
        feedback: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(submissions)
        .set({
          marksObtained: input.marksObtained,
          feedback: input.feedback || null,
          status: "graded",
        })
        .where(eq(submissions.id, input.submissionId));
      return { success: true };
    }),
});
