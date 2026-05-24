import { Routes, Route, Navigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { AppLayout } from "@/components/layout/AppLayout";
import Login from "./pages/Login";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminStudents from "./pages/admin/Students";
import AdminTeachers from "./pages/admin/Teachers";
import AdminClasses from "./pages/admin/Classes";
import AdminAttendance from "./pages/admin/Attendance";
import AdminFees from "./pages/admin/Fees";
import AdminNotices from "./pages/admin/Notices";
import AdminEvents from "./pages/admin/Events";
import AdminGallery from "./pages/admin/Gallery";
import AdminTransport from "./pages/admin/Transport";
import AdminMessages from "./pages/admin/Messages";

// Teacher pages
import TeacherDashboard from "./pages/teacher/Dashboard";

// Student pages
import StudentDashboard from "./pages/student/Dashboard";

// Parent pages
import ParentDashboard from "./pages/parent/Dashboard";

function RoleRoute({ role, children }: { role: string; children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen bg-[#0F172A] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#6366F1] border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} />;
  return <AppLayout>{children}</AppLayout>;
}

function RedirectToRole() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen bg-[#0F172A] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#6366F1] border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" />;
  return <Navigate to={`/${user.role}`} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/" element={<RedirectToRole />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<RoleRoute role="admin"><AdminDashboard /></RoleRoute>} />
      <Route path="/admin/students" element={<RoleRoute role="admin"><AdminStudents /></RoleRoute>} />
      <Route path="/admin/teachers" element={<RoleRoute role="admin"><AdminTeachers /></RoleRoute>} />
      <Route path="/admin/classes" element={<RoleRoute role="admin"><AdminClasses /></RoleRoute>} />
      <Route path="/admin/attendance" element={<RoleRoute role="admin"><AdminAttendance /></RoleRoute>} />
      <Route path="/admin/fees" element={<RoleRoute role="admin"><AdminFees /></RoleRoute>} />
      <Route path="/admin/notices" element={<RoleRoute role="admin"><AdminNotices /></RoleRoute>} />
      <Route path="/admin/events" element={<RoleRoute role="admin"><AdminEvents /></RoleRoute>} />
      <Route path="/admin/gallery" element={<RoleRoute role="admin"><AdminGallery /></RoleRoute>} />
      <Route path="/admin/transport" element={<RoleRoute role="admin"><AdminTransport /></RoleRoute>} />
      <Route path="/admin/messages" element={<RoleRoute role="admin"><AdminMessages /></RoleRoute>} />

      {/* Teacher Routes */}
      <Route path="/teacher" element={<RoleRoute role="teacher"><TeacherDashboard /></RoleRoute>} />
      <Route path="/teacher/classes" element={<RoleRoute role="teacher"><TeacherDashboard /></RoleRoute>} />
      <Route path="/teacher/attendance" element={<RoleRoute role="teacher"><AdminAttendance /></RoleRoute>} />
      <Route path="/teacher/assignments" element={<RoleRoute role="teacher"><TeacherDashboard /></RoleRoute>} />
      <Route path="/teacher/results" element={<RoleRoute role="teacher"><TeacherDashboard /></RoleRoute>} />
      <Route path="/teacher/notices" element={<RoleRoute role="teacher"><AdminNotices /></RoleRoute>} />

      {/* Student Routes */}
      <Route path="/student" element={<RoleRoute role="student"><StudentDashboard /></RoleRoute>} />
      <Route path="/student/profile" element={<RoleRoute role="student"><StudentDashboard /></RoleRoute>} />
      <Route path="/student/attendance" element={<RoleRoute role="student"><StudentDashboard /></RoleRoute>} />
      <Route path="/student/homework" element={<RoleRoute role="student"><StudentDashboard /></RoleRoute>} />
      <Route path="/student/results" element={<RoleRoute role="student"><StudentDashboard /></RoleRoute>} />
      <Route path="/student/fees" element={<RoleRoute role="student"><StudentDashboard /></RoleRoute>} />
      <Route path="/student/notices" element={<RoleRoute role="student"><AdminNotices /></RoleRoute>} />
      <Route path="/student/events" element={<RoleRoute role="student"><AdminEvents /></RoleRoute>} />
      <Route path="/student/gallery" element={<RoleRoute role="student"><AdminGallery /></RoleRoute>} />

      {/* Parent Routes */}
      <Route path="/parent" element={<RoleRoute role="parent"><ParentDashboard /></RoleRoute>} />
      <Route path="/parent/child" element={<RoleRoute role="parent"><ParentDashboard /></RoleRoute>} />
      <Route path="/parent/attendance" element={<RoleRoute role="parent"><ParentDashboard /></RoleRoute>} />
      <Route path="/parent/results" element={<RoleRoute role="parent"><ParentDashboard /></RoleRoute>} />
      <Route path="/parent/fees" element={<RoleRoute role="parent"><ParentDashboard /></RoleRoute>} />
      <Route path="/parent/notices" element={<RoleRoute role="parent"><AdminNotices /></RoleRoute>} />
      <Route path="/parent/complaints" element={<RoleRoute role="parent"><AdminMessages /></RoleRoute>} />
      <Route path="/parent/events" element={<RoleRoute role="parent"><AdminEvents /></RoleRoute>} />
      <Route path="/parent/gallery" element={<RoleRoute role="parent"><AdminGallery /></RoleRoute>} />
      <Route path="/parent/contact" element={<RoleRoute role="parent"><Contact /></RoleRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
