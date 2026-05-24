import { z } from "zod";
import { createRouter, adminQuery, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { feeStructure, studentFees, payments, classes } from "@db/schema";
import { eq, sql, count } from "drizzle-orm";

export const feeRouter = createRouter({
  getStructure: adminQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        id: feeStructure.id,
        classId: feeStructure.classId,
        feeType: feeStructure.feeType,
        amount: feeStructure.amount,
        frequency: feeStructure.frequency,
        academicYear: feeStructure.academicYear,
        dueDate: feeStructure.dueDate,
        className: classes.name,
      })
      .from(feeStructure)
      .innerJoin(classes, eq(feeStructure.classId, classes.id))
      .orderBy(classes.numericLevel);
  }),

  createStructure: adminQuery
    .input(
      z.object({
        classId: z.number(),
        feeType: z.enum(["tuition", "exam", "activity", "transport", "library", "laboratory", "sports", "other"]),
        amount: z.number().positive(),
        frequency: z.enum(["monthly", "quarterly", "half_yearly", "annual"]),
        academicYear: z.string(),
        dueDate: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.insert(feeStructure).values({
        classId: input.classId,
        feeType: input.feeType,
        amount: String(input.amount),
        frequency: input.frequency,
        academicYear: input.academicYear,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      });
      return { success: true };
    }),

  listStudentFees: authedQuery
    .input(z.object({ studentId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select({
          id: studentFees.id,
          feeStructureId: studentFees.feeStructureId,
          amount: studentFees.amount,
          paidAmount: studentFees.paidAmount,
          status: studentFees.status,
          dueDate: studentFees.dueDate,
          feeType: feeStructure.feeType,
          frequency: feeStructure.frequency,
        })
        .from(studentFees)
        .innerJoin(feeStructure, eq(studentFees.feeStructureId, feeStructure.id))
        .where(eq(studentFees.studentId, input.studentId));
    }),

  assignFee: adminQuery
    .input(
      z.object({
        studentId: z.number(),
        feeStructureId: z.number(),
        amount: z.number().positive(),
        dueDate: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.insert(studentFees).values({
        studentId: input.studentId,
        feeStructureId: input.feeStructureId,
        amount: String(input.amount),
        paidAmount: "0",
        status: "unpaid",
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      });
      return { success: true };
    }),

  recordPayment: adminQuery
    .input(
      z.object({
        studentFeeId: z.number(),
        amount: z.number().positive(),
        paymentDate: z.string(),
        paymentMode: z.enum(["cash", "cheque", "online", "upi"]),
        transactionId: z.string().optional(),
        receiptNumber: z.string(),
        notes: z.string().optional(),
        collectedBy: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      await db.insert(payments).values({
        studentFeeId: input.studentFeeId,
        amount: String(input.amount),
        paymentDate: new Date(input.paymentDate),
        paymentMode: input.paymentMode,
        transactionId: input.transactionId || null,
        receiptNumber: input.receiptNumber,
        notes: input.notes || null,
        collectedBy: input.collectedBy,
      });

      const [fee] = await db
        .select()
        .from(studentFees)
        .where(eq(studentFees.id, input.studentFeeId))
        .limit(1);

      if (fee) {
        const newPaid = Number(fee.paidAmount) + input.amount;
        let status: "paid" | "partial" | "unpaid" = "unpaid";
        if (newPaid >= Number(fee.amount)) status = "paid";
        else if (newPaid > 0) status = "partial";

        await db
          .update(studentFees)
          .set({ paidAmount: String(newPaid), status })
          .where(eq(studentFees.id, input.studentFeeId));
      }

      return { success: true };
    }),

  getStats: adminQuery.query(async () => {
    const db = getDb();

    const [totalFees] = await db
      .select({ total: sql<string>`SUM(${studentFees.amount})` })
      .from(studentFees);

    const [totalPaid] = await db
      .select({ total: sql<string>`SUM(${studentFees.paidAmount})` })
      .from(studentFees);

    const [pendingCount] = await db
      .select({ count: count() })
      .from(studentFees)
      .where(sql`${studentFees.status} IN ('unpaid', 'partial')`);

    return {
      totalFees: Number(totalFees?.total || 0),
      totalPaid: Number(totalPaid?.total || 0),
      totalPending: Number(totalFees?.total || 0) - Number(totalPaid?.total || 0),
      pendingCount: pendingCount?.count || 0,
    };
  }),
});
