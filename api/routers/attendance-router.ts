import { z } from "zod";
import { createRouter, teacherQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { attendance, students, users } from "@db/schema";
import { eq, and, sql, count } from "drizzle-orm";

export const attendanceRouter = createRouter({
  getByClass: teacherQuery
    .input(
      z.object({
        classId: z.number(),
        sectionId: z.number(),
        date: z.string(),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();

      const allStudents = await db
        .select({
          id: students.id,
          rollNumber: students.rollNumber,
          name: users.name,
          userId: students.userId,
        })
        .from(students)
        .innerJoin(users, eq(students.userId, users.id))
        .where(
          and(
            eq(students.classId, input.classId),
            eq(students.sectionId, input.sectionId)
          )
        )
        .orderBy(students.rollNumber);

      const attendanceRecords = await db
        .select()
        .from(attendance)
        .where(
          and(
            eq(attendance.classId, input.classId),
            eq(attendance.sectionId, input.sectionId),
            sql`DATE(${attendance.date}) = ${input.date}`
          )
        );

      const recordMap = new Map(
        attendanceRecords.map((r) => [r.studentId, r])
      );

      return allStudents.map((student) => ({
        ...student,
        attendance: recordMap.get(student.id)
          ? {
              id: recordMap.get(student.id)!.id,
              status: recordMap.get(student.id)!.status,
              remarks: recordMap.get(student.id)!.remarks,
            }
          : null,
      }));
    }),

  getByStudent: authedQuery
    .input(z.object({ studentId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();

      const records = await db
        .select()
        .from(attendance)
        .where(eq(attendance.studentId, input.studentId))
        .orderBy(sql`${attendance.date} DESC`)
        .limit(90);

      const [present] = await db
        .select({ count: count() })
        .from(attendance)
        .where(
          and(
            eq(attendance.studentId, input.studentId),
            eq(attendance.status, "present")
          )
        );

      const [absent] = await db
        .select({ count: count() })
        .from(attendance)
        .where(
          and(
            eq(attendance.studentId, input.studentId),
            eq(attendance.status, "absent")
          )
        );

      const [late] = await db
        .select({ count: count() })
        .from(attendance)
        .where(
          and(
            eq(attendance.studentId, input.studentId),
            eq(attendance.status, "late")
          )
        );

      const total = present.count + absent.count + late.count;

      return {
        records,
        summary: {
          present: present.count,
          absent: absent.count,
          late: late.count,
          total,
          percentage: total > 0 ? Math.round(((present.count + late.count * 0.5) / total) * 100) : 0,
        },
      };
    }),

  mark: teacherQuery
    .input(
      z.object({
        studentId: z.number(),
        classId: z.number(),
        sectionId: z.number(),
        date: z.string(),
        status: z.enum(["present", "absent", "late"]),
        remarks: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      const existing = await db
        .select()
        .from(attendance)
        .where(
          and(
            eq(attendance.studentId, input.studentId),
            sql`DATE(${attendance.date}) = ${input.date}`
          )
        )
        .limit(1);

      const { teachers: teachersTable } = await import("@db/schema");
      const teacherRecord = await db
        .select()
        .from(teachersTable)
        .where(eq(teachersTable.userId, ctx.user.id))
        .limit(1);

      const teacherId = teacherRecord[0]?.id || 0;

      if (existing[0]) {
        await db
          .update(attendance)
          .set({
            status: input.status,
            remarks: input.remarks || null,
            markedBy: teacherId,
          })
          .where(eq(attendance.id, existing[0].id));
      } else {
        await db.insert(attendance).values({
          studentId: input.studentId,
          classId: input.classId,
          sectionId: input.sectionId,
          date: new Date(input.date),
          status: input.status,
          remarks: input.remarks || null,
          markedBy: teacherId,
        });
      }

      return { success: true };
    }),

  markBulk: teacherQuery
    .input(
      z.object({
        records: z.array(
          z.object({
            studentId: z.number(),
            classId: z.number(),
            sectionId: z.number(),
            date: z.string(),
            status: z.enum(["present", "absent", "late"]),
            remarks: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      const { teachers: teachersTable } = await import("@db/schema");
      const teacherRecord = await db
        .select()
        .from(teachersTable)
        .where(eq(teachersTable.userId, ctx.user.id))
        .limit(1);

      const teacherId = teacherRecord[0]?.id || 0;

      for (const record of input.records) {
        const existing = await db
          .select()
          .from(attendance)
          .where(
            and(
              eq(attendance.studentId, record.studentId),
              sql`DATE(${attendance.date}) = ${record.date}`
            )
          )
          .limit(1);

        if (existing[0]) {
          await db
            .update(attendance)
            .set({
              status: record.status,
              remarks: record.remarks || null,
              markedBy: teacherId,
            })
            .where(eq(attendance.id, existing[0].id));
        } else {
          await db.insert(attendance).values({
            studentId: record.studentId,
            classId: record.classId,
            sectionId: record.sectionId,
            date: new Date(record.date),
            status: record.status,
            remarks: record.remarks || null,
            markedBy: teacherId,
          });
        }
      }

      return { success: true };
    }),

  getStats: teacherQuery.query(async () => {
    const db = getDb();

    const today = new Date().toISOString().split("T")[0];

    const [presentToday] = await db
      .select({ count: count() })
      .from(attendance)
      .where(
        and(
          eq(attendance.status, "present"),
          sql`DATE(${attendance.date}) = ${today}`
        )
      );

    const [absentToday] = await db
      .select({ count: count() })
      .from(attendance)
      .where(
        and(
          eq(attendance.status, "absent"),
          sql`DATE(${attendance.date}) = ${today}`
        )
      );

    const [lateToday] = await db
      .select({ count: count() })
      .from(attendance)
      .where(
        and(
          eq(attendance.status, "late"),
          sql`DATE(${attendance.date}) = ${today}`
        )
      );

    return {
      today: {
        present: presentToday.count,
        absent: absentToday.count,
        late: lateToday.count,
        total: presentToday.count + absentToday.count + lateToday.count,
      },
    };
  }),
});
