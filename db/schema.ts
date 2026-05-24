import {
  mysqlTable,
  mysqlEnum,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  decimal,
  date,
  json,
} from "drizzle-orm/mysql-core";

// ─── Users (Base Authentication) ──────────────────────────────────────────
export const users = mysqlTable("users", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  unionId: varchar("unionId", { length: 255 }).unique(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  password: varchar("password", { length: 255 }).notNull().default(""),
  role: mysqlEnum("role", ["admin", "teacher", "student", "parent"]).default("student").notNull(),
  avatar: varchar("avatar", { length: 255 }),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Teachers ─────────────────────────────────────────────────────────────
export const teachers = mysqlTable("teachers", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  employeeId: varchar("employeeId", { length: 20 }).notNull().unique(),
  department: mysqlEnum("department", [
    "science", "mathematics", "english", "hindi", "social_science",
    "computer", "arts", "physical_education", "music", "other",
  ]),
  qualification: varchar("qualification", { length: 255 }),
  joinDate: date("joinDate").notNull(),
  specialization: varchar("specialization", { length: 100 }),
  address: text("address"),
  emergencyContact: varchar("emergencyContact", { length: 20 }),
  subjects: json("subjects"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = typeof teachers.$inferInsert;

// ─── Parents ──────────────────────────────────────────────────────────────
export const parents = mysqlTable("parents", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  occupation: varchar("occupation", { length: 100 }),
  address: text("address").notNull(),
  emergencyContact: varchar("emergencyContact", { length: 20 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Parent = typeof parents.$inferSelect;
export type InsertParent = typeof parents.$inferInsert;

// ─── Classes ──────────────────────────────────────────────────────────────
export const classes = mysqlTable("classes", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  name: varchar("name", { length: 20 }).notNull(),
  numericLevel: int("numericLevel").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Class = typeof classes.$inferSelect;
export type InsertClass = typeof classes.$inferInsert;

// ─── Sections ─────────────────────────────────────────────────────────────
export const sections = mysqlTable("sections", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  classId: bigint("classId", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 10 }).notNull(),
  classTeacherId: bigint("classTeacherId", { mode: "number", unsigned: true }),
  roomNumber: varchar("roomNumber", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Section = typeof sections.$inferSelect;
export type InsertSection = typeof sections.$inferInsert;

// ─── Subjects ─────────────────────────────────────────────────────────────
export const subjects = mysqlTable("subjects", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  department: mysqlEnum("department", [
    "science", "mathematics", "english", "hindi", "social_science",
    "computer", "arts", "physical_education", "music", "other",
  ]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = typeof subjects.$inferInsert;

// ─── Students ─────────────────────────────────────────────────────────────
export const students = mysqlTable("students", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  parentId: bigint("parentId", { mode: "number", unsigned: true }).notNull(),
  rollNumber: varchar("rollNumber", { length: 20 }).notNull(),
  admissionNumber: varchar("admissionNumber", { length: 30 }).notNull().unique(),
  classId: bigint("classId", { mode: "number", unsigned: true }).notNull(),
  sectionId: bigint("sectionId", { mode: "number", unsigned: true }).notNull(),
  admissionDate: date("admissionDate").notNull(),
  dateOfBirth: date("dateOfBirth").notNull(),
  gender: mysqlEnum("gender", ["male", "female", "other"]).notNull(),
  bloodGroup: mysqlEnum("bloodGroup", [
    "a+", "a-", "b+", "b-", "ab+", "ab-", "o+", "o-",
  ]),
  address: text("address"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Student = typeof students.$inferSelect;
export type InsertStudent = typeof students.$inferInsert;

// ─── Class Subject Teacher (junction) ─────────────────────────────────────
export const classSubjectTeachers = mysqlTable("classSubjectTeachers", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  classId: bigint("classId", { mode: "number", unsigned: true }).notNull(),
  sectionId: bigint("sectionId", { mode: "number", unsigned: true }).notNull(),
  subjectId: bigint("subjectId", { mode: "number", unsigned: true }).notNull(),
  teacherId: bigint("teacherId", { mode: "number", unsigned: true }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ClassSubjectTeacher = typeof classSubjectTeachers.$inferSelect;

// ─── Attendance ───────────────────────────────────────────────────────────
export const attendance = mysqlTable("attendance", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  studentId: bigint("studentId", { mode: "number", unsigned: true }).notNull(),
  classId: bigint("classId", { mode: "number", unsigned: true }).notNull(),
  sectionId: bigint("sectionId", { mode: "number", unsigned: true }).notNull(),
  date: date("date").notNull(),
  status: mysqlEnum("status", ["present", "absent", "late"]).notNull(),
  remarks: varchar("remarks", { length: 255 }),
  markedBy: bigint("markedBy", { mode: "number", unsigned: true }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = typeof attendance.$inferInsert;

// ─── Notices ──────────────────────────────────────────────────────────────
export const notices = mysqlTable("notices", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  priority: mysqlEnum("priority", ["normal", "important", "emergency"]).default("normal").notNull(),
  targetAudience: mysqlEnum("targetAudience", ["all", "teachers", "students", "parents", "class"]).default("all").notNull(),
  targetClassId: bigint("targetClassId", { mode: "number", unsigned: true }),
  postedBy: bigint("postedBy", { mode: "number", unsigned: true }).notNull(),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notice = typeof notices.$inferSelect;
export type InsertNotice = typeof notices.$inferInsert;

// ─── Notice Reads ─────────────────────────────────────────────────────────
export const noticeReads = mysqlTable("noticeReads", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  noticeId: bigint("noticeId", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  readAt: timestamp("readAt").defaultNow().notNull(),
});

// ─── Fee Structure ────────────────────────────────────────────────────────
export const feeStructure = mysqlTable("feeStructure", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  classId: bigint("classId", { mode: "number", unsigned: true }).notNull(),
  feeType: mysqlEnum("feeType", [
    "tuition", "exam", "activity", "transport", "library", "laboratory", "sports", "other",
  ]).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  frequency: mysqlEnum("frequency", ["monthly", "quarterly", "half_yearly", "annual"]).default("annual").notNull(),
  academicYear: varchar("academicYear", { length: 10 }).notNull(),
  dueDate: date("dueDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FeeStructure = typeof feeStructure.$inferSelect;
export type InsertFeeStructure = typeof feeStructure.$inferInsert;

// ─── Student Fees ─────────────────────────────────────────────────────────
export const studentFees = mysqlTable("studentFees", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  studentId: bigint("studentId", { mode: "number", unsigned: true }).notNull(),
  feeStructureId: bigint("feeStructureId", { mode: "number", unsigned: true }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paidAmount: decimal("paidAmount", { precision: 10, scale: 2 }).default("0").notNull(),
  status: mysqlEnum("status", ["paid", "partial", "unpaid"]).default("unpaid").notNull(),
  dueDate: date("dueDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StudentFee = typeof studentFees.$inferSelect;
export type InsertStudentFee = typeof studentFees.$inferInsert;

// ─── Payments ─────────────────────────────────────────────────────────────
export const payments = mysqlTable("payments", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  studentFeeId: bigint("studentFeeId", { mode: "number", unsigned: true }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentDate: date("paymentDate").notNull(),
  paymentMode: mysqlEnum("paymentMode", ["cash", "cheque", "online", "upi"]).notNull(),
  transactionId: varchar("transactionId", { length: 100 }),
  receiptNumber: varchar("receiptNumber", { length: 50 }).notNull().unique(),
  notes: text("notes"),
  collectedBy: bigint("collectedBy", { mode: "number", unsigned: true }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// ─── Assignments ──────────────────────────────────────────────────────────
export const assignments = mysqlTable("assignments", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  classId: bigint("classId", { mode: "number", unsigned: true }).notNull(),
  sectionId: bigint("sectionId", { mode: "number", unsigned: true }).notNull(),
  subjectId: bigint("subjectId", { mode: "number", unsigned: true }).notNull(),
  teacherId: bigint("teacherId", { mode: "number", unsigned: true }).notNull(),
  dueDate: date("dueDate").notNull(),
  maxMarks: int("maxMarks").default(100).notNull(),
  status: mysqlEnum("status", ["active", "closed", "draft"]).default("active").notNull(),
  attachments: json("attachments"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = typeof assignments.$inferInsert;

// ─── Submissions ──────────────────────────────────────────────────────────
export const submissions = mysqlTable("submissions", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  assignmentId: bigint("assignmentId", { mode: "number", unsigned: true }).notNull(),
  studentId: bigint("studentId", { mode: "number", unsigned: true }).notNull(),
  submissionText: text("submissionText"),
  attachments: json("attachments"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  marksObtained: int("marksObtained"),
  feedback: text("feedback"),
  status: mysqlEnum("status", ["submitted", "graded", "late"]).default("submitted").notNull(),
});

export type Submission = typeof submissions.$inferSelect;
export type InsertSubmission = typeof submissions.$inferInsert;

// ─── Results (Exam Records) ───────────────────────────────────────────────
export const results = mysqlTable("results", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  examName: varchar("examName", { length: 100 }).notNull(),
  classId: bigint("classId", { mode: "number", unsigned: true }).notNull(),
  sectionId: bigint("sectionId", { mode: "number", unsigned: true }).notNull(),
  subjectId: bigint("subjectId", { mode: "number", unsigned: true }).notNull(),
  teacherId: bigint("teacherId", { mode: "number", unsigned: true }).notNull(),
  maxMarks: int("maxMarks").notNull(),
  examDate: date("examDate"),
  academicYear: varchar("academicYear", { length: 10 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Result = typeof results.$inferSelect;
export type InsertResult = typeof results.$inferInsert;

// ─── Marks ────────────────────────────────────────────────────────────────
export const marks = mysqlTable("marks", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  resultId: bigint("resultId", { mode: "number", unsigned: true }).notNull(),
  studentId: bigint("studentId", { mode: "number", unsigned: true }).notNull(),
  marksObtained: int("marksObtained").notNull(),
  grade: varchar("grade", { length: 5 }),
  remarks: varchar("remarks", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Mark = typeof marks.$inferSelect;
export type InsertMark = typeof marks.$inferInsert;

// ─── Events ───────────────────────────────────────────────────────────────
export const events = mysqlTable("events", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  eventDate: date("eventDate").notNull(),
  eventType: mysqlEnum("eventType", ["academic", "sports", "cultural", "holiday", "other"]).default("other").notNull(),
  createdBy: bigint("createdBy", { mode: "number", unsigned: true }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = typeof events.$inferInsert;

// ─── Gallery ──────────────────────────────────────────────────────────────
export const gallery = mysqlTable("gallery", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  eventId: bigint("eventId", { mode: "number", unsigned: true }).notNull(),
  title: varchar("title", { length: 200 }),
  fileUrl: varchar("fileUrl", { length: 500 }).notNull(),
  fileType: mysqlEnum("fileType", ["image", "video"]).default("image").notNull(),
  uploadedBy: bigint("uploadedBy", { mode: "number", unsigned: true }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Gallery = typeof gallery.$inferSelect;
export type InsertGallery = typeof gallery.$inferInsert;

// ─── Transport Routes ─────────────────────────────────────────────────────
export const transportRoutes = mysqlTable("transportRoutes", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  routeNumber: varchar("routeNumber", { length: 20 }).notNull(),
  routeName: varchar("routeName", { length: 100 }).notNull(),
  driverName: varchar("driverName", { length: 100 }),
  driverContact: varchar("driverContact", { length: 20 }),
  vehicleNumber: varchar("vehicleNumber", { length: 20 }),
  capacity: int("capacity"),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TransportRoute = typeof transportRoutes.$inferSelect;
export type InsertTransportRoute = typeof transportRoutes.$inferInsert;

// ─── Transport Stops ──────────────────────────────────────────────────────
export const transportStops = mysqlTable("transportStops", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  routeId: bigint("routeId", { mode: "number", unsigned: true }).notNull(),
  stopName: varchar("stopName", { length: 100 }).notNull(),
  stopOrder: int("stopOrder").notNull(),
  arrivalTime: varchar("arrivalTime", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TransportStop = typeof transportStops.$inferSelect;
export type InsertTransportStop = typeof transportStops.$inferInsert;

// ─── Transport Notices ────────────────────────────────────────────────────
export const transportNotices = mysqlTable("transportNotices", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  routeId: bigint("routeId", { mode: "number", unsigned: true }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  noticeType: mysqlEnum("noticeType", ["delay", "route_change", "breakdown", "general", "emergency"]).notNull(),
  effectiveFrom: timestamp("effectiveFrom").notNull(),
  effectiveTill: timestamp("effectiveTill"),
  createdBy: bigint("createdBy", { mode: "number", unsigned: true }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TransportNotice = typeof transportNotices.$inferSelect;
export type InsertTransportNotice = typeof transportNotices.$inferInsert;

// ─── Messages (Parent Complaints) ─────────────────────────────────────────
export const messages = mysqlTable("messages", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  senderId: bigint("senderId", { mode: "number", unsigned: true }).notNull(),
  recipientRole: mysqlEnum("recipientRole", ["admin", "teacher"]).default("admin").notNull(),
  subject: varchar("subject", { length: 200 }).notNull(),
  message: text("message").notNull(),
  messageType: mysqlEnum("messageType", ["general", "fee_issue", "academic", "transport", "complaint", "other"]).default("general").notNull(),
  status: mysqlEnum("status", ["new", "read", "replied", "resolved"]).default("new").notNull(),
  parentId: bigint("parentId", { mode: "number", unsigned: true }),
  reply: text("reply"),
  repliedBy: bigint("repliedBy", { mode: "number", unsigned: true }),
  repliedAt: timestamp("repliedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;
