import { sql } from "drizzle-orm";
import type { getDb } from "../api/queries/connection";
import {
  users, teachers, parents, students, classes, sections, subjects,
  classSubjectTeachers, attendance, notices, feeStructure, studentFees,
  events, gallery, transportRoutes, transportStops, transportNotices, messages,
} from "./schema";
import { hashPassword } from "../api/local-auth";

type Db = ReturnType<typeof getDb>;

/**
 * Seeds the database with demo data. Idempotent: if the users table already
 * has rows, it does nothing. Safe to call on every boot.
 *
 * Returns a short status string describing what happened.
 */
export async function runSeed(db: Db): Promise<string> {
  const existing = await db.select({ count: sql<number>`count(*)` }).from(users);
  const userCount = Number(existing[0]?.count ?? 0);
  if (userCount > 0) {
    return `Seed skipped: ${userCount} users already present.`;
  }

  const hashedPassword = await hashPassword("password123");

  // ─── Admin ────────────────────────────────────────────────────────────
  await db.insert(users).values({
    name: "Principal Sharma",
    email: "admin@eduflow.com",
    password: hashedPassword,
    phone: "+91-9876543210",
    role: "admin",
    status: "active",
  });

  // ─── Teachers ─────────────────────────────────────────────────────────
  const tData = [
    { name: "Rajesh Kumar", email: "rajesh@eduflow.com", dept: "mathematics" as const, empId: "T001" },
    { name: "Priya Gupta", email: "priya@eduflow.com", dept: "science" as const, empId: "T002" },
    { name: "Anil Verma", email: "anil@eduflow.com", dept: "english" as const, empId: "T003" },
    { name: "Sunita Devi", email: "sunita@eduflow.com", dept: "hindi" as const, empId: "T004" },
    { name: "Deepak Singh", email: "deepak@eduflow.com", dept: "social_science" as const, empId: "T005" },
    { name: "Meera Patel", email: "meera@eduflow.com", dept: "computer" as const, empId: "T006" },
  ];
  for (const t of tData) {
    const u = await db.insert(users).values({ name: t.name, email: t.email, password: hashedPassword, role: "teacher", status: "active" });
    await db.insert(teachers).values({ userId: Number(u[0].insertId), employeeId: t.empId, department: t.dept, joinDate: new Date("2020-06-01"), qualification: "M.Ed", emergencyContact: "+91-9876510000" });
  }

  // ─── Parents ──────────────────────────────────────────────────────────
  const pNames = ["Amit Shah", "Sneha Reddy", "Rohan Mehta", "Pooja Iyer", "Sanjay Nair", "Anita Desai", "Manoj Tiwari", "Kiran Bedi", "Arun Khanna", "Divya Malhotra"];
  for (const name of pNames) {
    const email = name.toLowerCase().replace(" ", "") + "@parent.com";
    const u = await db.insert(users).values({ name, email, password: hashedPassword, phone: "+91-9988776600", role: "parent", status: "active" });
    await db.insert(parents).values({ userId: Number(u[0].insertId), address: "123, MG Road, New Delhi - 110001", emergencyContact: "+91-9988776655", occupation: "Business" });
  }

  // ─── Classes ──────────────────────────────────────────────────────────
  for (let i = 5; i <= 12; i++) await db.insert(classes).values({ name: `Class ${i}`, numericLevel: i });

  // ─── Sections ─────────────────────────────────────────────────────────
  for (let c = 1; c <= 8; c++) {
    await db.insert(sections).values([{ classId: c, name: "A", roomNumber: `${100 + c}A` }, { classId: c, name: "B", roomNumber: `${100 + c}B` }]);
  }

  // ─── Subjects ─────────────────────────────────────────────────────────
  const sNames = ["Mathematics", "Science", "English", "Hindi", "Social Science", "Computer Science"];
  const sCodes = ["MATH", "SCI", "ENG", "HIN", "SST", "CS"];
  const sDepts = ["mathematics", "science", "english", "hindi", "social_science", "computer"] as const;
  for (let i = 0; i < 6; i++) await db.insert(subjects).values({ name: sNames[i], code: sCodes[i], department: sDepts[i] });

  // ─── Students ─────────────────────────────────────────────────────────
  const stNames = ["Aarav Kumar", "Aditi Sharma", "Arjun Singh", "Ananya Gupta", "Bhavya Patel", "Chetan Verma", "Diya Reddy", "Esha Nair", "Farhan Khan", "Gaurav Joshi"];
  for (let i = 0; i < stNames.length; i++) {
    const ci = Math.floor(i / 3) + 1;
    const si = (ci - 1) * 2 + (i % 2 === 0 ? 1 : 2);
    const u = await db.insert(users).values({ name: stNames[i], email: `student${i + 1}@eduflow.com`, password: hashedPassword, role: "student", status: "active" });
    await db.insert(students).values({ userId: Number(u[0].insertId), parentId: (i % 10) + 1, rollNumber: String((i % 3) + 1), admissionNumber: `ADM2023${String(i + 1).padStart(3, "0")}`, classId: Math.min(ci, 8), sectionId: Math.min(si, 16), admissionDate: new Date("2023-04-01"), dateOfBirth: new Date(2010 + Math.floor(i / 3), (i % 12), 15), gender: (i % 3 === 0 ? "female" : "male") as typeof students.$inferInsert.gender, bloodGroup: (["a+", "b+", "o+", "ab+"][i % 4]) as typeof students.$inferInsert.bloodGroup, address: "Lajpat Nagar, New Delhi" });
  }

  // ─── Class Subject Teachers ───────────────────────────────────────────
  for (let c = 1; c <= 4; c++) for (let s = 1; s <= 2; s++) for (let sub = 1; sub <= 6; sub++)
    await db.insert(classSubjectTeachers).values({ classId: c, sectionId: (c - 1) * 2 + s, subjectId: sub, teacherId: ((c + sub + s) % 6) + 1 });

  // ─── Attendance ───────────────────────────────────────────────────────
  const today = new Date();
  for (let d = 0; d < 5; d++) {
    const dt = new Date(today); dt.setDate(dt.getDate() - d);
    if (dt.getDay() === 0) continue;
    for (let i = 1; i <= 10; i++) {
      const c = Math.floor((i - 1) / 3) + 1;
      const s = (c - 1) * 2 + ((i - 1) % 2 === 0 ? 1 : 2);
      const r = Math.random();
      await db.insert(attendance).values({ studentId: i, classId: Math.min(c, 8), sectionId: Math.min(s, 16), date: dt, status: (r > 0.9 ? "absent" : r > 0.82 ? "late" : "present"), markedBy: ((i + d) % 6) + 1 });
    }
  }

  // ─── Notices ──────────────────────────────────────────────────────────
  await db.insert(notices).values([
    { title: "Annual Sports Day - 2026", description: "Annual Sports Day will be held on 15th June 2026. All students must participate.", priority: "important", targetAudience: "all", postedBy: 1 },
    { title: "Holiday - Eid Celebration", description: "The school will remain closed on 7th June 2026 on account of Eid.", priority: "normal", targetAudience: "all", postedBy: 1 },
    { title: "Fee Payment Reminder", description: "Last date for Q2 fee payment is 30th June 2026.", priority: "important", targetAudience: "parents", postedBy: 1 },
    { title: "Bus Delay - Route 3", description: "Bus Route 3 will be delayed by 30 minutes today due to road construction.", priority: "emergency", targetAudience: "parents", postedBy: 1 },
    { title: "Parent-Teacher Meeting", description: "PTM for Classes 5-8 is scheduled for 20th June 2026.", priority: "important", targetAudience: "parents", postedBy: 1 },
    { title: "Exam Schedule - Unit Test 2", description: "Unit Test 2 for all classes will begin from 25th June 2026.", priority: "important", targetAudience: "all", postedBy: 1 },
  ]);

  // ─── Fee Structure ────────────────────────────────────────────────────
  for (let c = 1; c <= 8; c++) await db.insert(feeStructure).values([{ classId: c, feeType: "tuition", amount: "25000", frequency: "annual", academicYear: "2025-26" }, { classId: c, feeType: "exam", amount: "3000", frequency: "annual", academicYear: "2025-26" }, { classId: c, feeType: "activity", amount: "2000", frequency: "annual", academicYear: "2025-26" }]);

  // ─── Student Fees ─────────────────────────────────────────────────────
  for (let i = 1; i <= 10; i++) {
    const ci = Math.floor((i - 1) / 3) + 1;
    for (let f = 0; f < 3; f++) {
      const fsId = (ci - 1) * 3 + f + 1;
      const r = Math.random();
      const st = r > 0.6 ? "paid" : r > 0.3 ? "partial" : "unpaid";
      const amt = f === 0 ? "25000" : f === 1 ? "3000" : "2000";
      const pd = st === "paid" ? amt : st === "partial" ? String(Math.floor(Number(amt) * 0.5)) : "0";
      await db.insert(studentFees).values({ studentId: i, feeStructureId: fsId, amount: amt, paidAmount: pd, status: st as typeof studentFees.$inferInsert.status });
    }
  }

  // ─── Events ───────────────────────────────────────────────────────────
  const evItems = [
    { title: "Independence Day Celebration", description: "Flag hoisting ceremony and cultural program.", eventDate: "2025-08-15", eventType: "cultural" as const },
    { title: "Teachers' Day", description: "Special program to honor our teachers.", eventDate: "2025-09-05", eventType: "cultural" as const },
    { title: "Annual Sports Day", description: "Inter-house sports competitions.", eventDate: "2025-11-20", eventType: "sports" as const },
    { title: "Annual Function", description: "Annual day celebration with prize distribution.", eventDate: "2025-12-15", eventType: "cultural" as const },
    { title: "Science Exhibition", description: "Students showcase their science projects.", eventDate: "2026-01-25", eventType: "academic" as const },
  ];
  for (const e of evItems) await db.insert(events).values({ ...e, eventDate: new Date(e.eventDate), createdBy: 1 });

  // ─── Gallery ──────────────────────────────────────────────────────────
  for (let i = 1; i <= 5; i++) for (let j = 0; j < 3; j++) await db.insert(gallery).values({ eventId: i, title: `Photo ${j + 1}`, fileUrl: `https://picsum.photos/seed/event${i}photo${j}/800/600`, fileType: "image", uploadedBy: 1 });

  // ─── Transport ────────────────────────────────────────────────────────
  const rtData = [
    { routeNumber: "R1", routeName: "Dwarka - Janakpuri - Rajouri Garden", driverName: "Ramesh Yadav", driverContact: "+91-9876543211", vehicleNumber: "DL01AB1234", capacity: 40 },
    { routeNumber: "R2", routeName: "Rohini - Pitampura - Shalimar Bagh", driverName: "Suresh Kumar", driverContact: "+91-9876543212", vehicleNumber: "DL01CD5678", capacity: 35 },
    { routeNumber: "R3", routeName: "Vasant Kunj - Saket - Malviya Nagar", driverName: "Mohan Singh", driverContact: "+91-9876543213", vehicleNumber: "DL01EF9012", capacity: 45 },
  ];
  for (const r of rtData) {
    const res = await db.insert(transportRoutes).values(r);
    const stops = r.routeName.split(" - ");
    for (let i = 0; i < stops.length; i++) await db.insert(transportStops).values({ routeId: Number(res[0].insertId), stopName: stops[i].trim(), stopOrder: i + 1, arrivalTime: `${7 + Math.floor(i / 2)}:${String((i % 2) * 30).padStart(2, "0")} AM` });
  }
  await db.insert(transportNotices).values([
    { routeId: 3, title: "Route 3 Delay Alert", description: "Due to road construction near Vasant Kunj, Bus Route 3 will be delayed by 20-30 minutes.", noticeType: "delay", effectiveFrom: new Date(), createdBy: 1 },
    { title: "Bus Safety Guidelines", description: "All students must wear seat belts while in the school bus.", noticeType: "general", effectiveFrom: new Date(), createdBy: 1 },
  ]);

  // ─── Messages ─────────────────────────────────────────────────────────
  await db.insert(messages).values([
    { senderId: 8, subject: "Fee Clarification Needed", message: "I noticed a discrepancy in my child's fee statement. Could you please clarify?", messageType: "fee_issue", status: "new" },
    { senderId: 9, subject: "Absent Note for My Child", message: "My daughter was absent on 20th May due to fever. Please excuse her absence.", messageType: "general", status: "new" },
    { senderId: 10, subject: "Concern About Homework Load", message: "The amount of daily homework seems excessive. Can this be reviewed?", messageType: "academic", status: "new" },
    { senderId: 11, subject: "Bus Route Change Request", message: "We have moved to a new address. Can my child be transferred to Route 2?", messageType: "transport", status: "new" },
    { senderId: 12, subject: "Playground Safety Concern", message: "The swings in the primary playground are broken. Request immediate repair.", messageType: "complaint", status: "new" },
  ]);

  return "Seed complete: demo school data inserted.";
}
