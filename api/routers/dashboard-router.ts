import { createRouter, adminQuery, teacherQuery, studentQuery, parentQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { students, teachers, classes, attendance, studentFees, notices, assignments, parents } from "@db/schema";
import { eq, sql, count } from "drizzle-orm";

export const dashboardRouter = createRouter({
  admin: adminQuery.query(async () => {
    const db = getDb();

    const [totalStudents] = await db.select({ count: count() }).from(students);
    const [totalTeachers] = await db.select({ count: count() }).from(teachers);
    const [totalClasses] = await db.select({ count: count() }).from(classes);
    const [pendingFees] = await db
      .select({ count: count() })
      .from(studentFees)
      .where(sql`${studentFees.status} IN ('unpaid', 'partial')`);

    const today = new Date().toISOString().split("T")[0];
    const [todayAttendance] = await db
      .select({ count: count() })
      .from(attendance)
      .where(sql`DATE(${attendance.date}) = ${today}`);

    const recentNotices = await db
      .select()
      .from(notices)
      .orderBy(sql`${notices.createdAt} DESC`)
      .limit(5);

    return {
      stats: {
        totalStudents: totalStudents?.count || 0,
        totalTeachers: totalTeachers?.count || 0,
        totalClasses: totalClasses?.count || 0,
        pendingFees: pendingFees?.count || 0,
        todayAttendance: todayAttendance?.count || 0,
      },
      recentNotices,
    };
  }),

  teacher: teacherQuery.query(async ({ ctx }) => {
    const db = getDb();
    const teacher = await db
      .select()
      .from(teachers)
      .where(eq(teachers.userId, ctx.user.id))
      .limit(1);

    if (!teacher[0]) return { classes: [], assignments: [], notices: [] };

    const classSubjects = await db
      .select()
      .from(sql`classSubjectTeachers`)
      .where(sql`teacherId = ${teacher[0].id}`);

    const teacherAssignments = await db
      .select()
      .from(assignments)
      .where(eq(assignments.teacherId, teacher[0].id))
      .limit(5);

    const recentNotices = await db
      .select()
      .from(notices)
      .where(sql`${notices.targetAudience} IN ('all', 'teachers')`)
      .orderBy(sql`${notices.createdAt} DESC`)
      .limit(3);

    return {
      classes: classSubjects,
      assignments: teacherAssignments,
      notices: recentNotices,
    };
  }),

  student: studentQuery.query(async ({ ctx }) => {
    const db = getDb();
    const student = await db
      .select()
      .from(students)
      .where(eq(students.userId, ctx.user.id))
      .limit(1);

    if (!student[0]) return { stats: null, assignments: [], notices: [] };

    const [present] = await db
      .select({ count: count() })
      .from(attendance)
      .where(sql`${attendance.studentId} = ${student[0].id} AND ${attendance.status} = 'present'`);

    const [total] = await db
      .select({ count: count() })
      .from(attendance)
      .where(eq(attendance.studentId, student[0].id));

    const fees = await db
      .select()
      .from(studentFees)
      .where(eq(studentFees.studentId, student[0].id));

    const studentAssignments = await db
      .select()
      .from(assignments)
      .where(
        sql`${assignments.classId} = ${student[0].classId} AND ${assignments.sectionId} = ${student[0].sectionId}`)
      .limit(5);

    const recentNotices = await db
      .select()
      .from(notices)
      .where(
        sql`${notices.targetAudience} IN ('all', 'students') OR (${notices.targetAudience} = 'class' AND ${notices.targetClassId} = ${student[0].classId})`
      )
      .orderBy(sql`${notices.createdAt} DESC`)
      .limit(3);

    return {
      stats: {
        attendanceRate: total.count > 0 ? Math.round((present.count / total.count) * 100) : 0,
        totalFees: fees.reduce((sum, f) => sum + Number(f.amount), 0),
        paidFees: fees.reduce((sum, f) => sum + Number(f.paidAmount), 0),
      },
      assignments: studentAssignments,
      notices: recentNotices,
    };
  }),

  parent: parentQuery.query(async ({ ctx }) => {
    const db = getDb();
    const parent = await db
      .select()
      .from(parents)
      .where(eq(parents.userId, ctx.user.id))
      .limit(1);

    if (!parent[0]) return { children: [], notices: [] };

    const children = await db
      .select()
      .from(students)
      .where(eq(students.parentId, parent[0].id));

    const recentNotices = await db
      .select()
      .from(notices)
      .where(sql`${notices.targetAudience} IN ('all', 'parents')`)
      .orderBy(sql`${notices.createdAt} DESC`)
      .limit(3);

    return { children, notices: recentNotices };
  }),
});
