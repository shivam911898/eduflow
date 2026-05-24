import { createRouter, publicQuery } from "./middleware";
import { localAuthRouter } from "./routers/local-auth-router";
import { dashboardRouter } from "./routers/dashboard-router";
import { studentRouter } from "./routers/student-router";
import { teacherRouter } from "./routers/teacher-router";
import { parentRouter } from "./routers/parent-router";
import { classRouter, subjectRouter } from "./routers/class-router";
import { attendanceRouter } from "./routers/attendance-router";
import { noticeRouter } from "./routers/notice-router";
import { feeRouter } from "./routers/fee-router";
import { assignmentRouter } from "./routers/assignment-router";
import { resultRouter } from "./routers/result-router";
import { eventRouter, galleryRouter } from "./routers/event-router";
import { transportRouter } from "./routers/transport-router";
import { messageRouter } from "./routers/message-router";
import { chatRouter } from "./routers/chat-router";
import { seedRouter } from "./routers/seed-router";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: localAuthRouter,
  dashboard: dashboardRouter,
  student: studentRouter,
  teacher: teacherRouter,
  parent: parentRouter,
  class: classRouter,
  subject: subjectRouter,
  attendance: attendanceRouter,
  notice: noticeRouter,
  fee: feeRouter,
  assignment: assignmentRouter,
  result: resultRouter,
  event: eventRouter,
  gallery: galleryRouter,
  transport: transportRouter,
  message: messageRouter,
  chat: chatRouter,
  seed: seedRouter,
});

export type AppRouter = typeof appRouter;
