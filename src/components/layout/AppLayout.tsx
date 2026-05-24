import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard, Users, UserCog, BookOpen, ClipboardCheck,
  IndianRupee, Bell, CalendarDays, Image, Bus, MessageSquare,
  GraduationCap, ChevronLeft, ChevronRight, LogOut,
  Menu, Phone,
} from "lucide-react";
import { AIChatWidget } from "@/components/shared/AIChatWidget";

const navItemsByRole: Record<string, Array<{ label: string; path: string; icon: React.ElementType }>> = {
  admin: [
    { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { label: "Students", path: "/admin/students", icon: Users },
    { label: "Teachers", path: "/admin/teachers", icon: UserCog },
    { label: "Classes", path: "/admin/classes", icon: BookOpen },
    { label: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
    { label: "Fees", path: "/admin/fees", icon: IndianRupee },
    { label: "Notices", path: "/admin/notices", icon: Bell },
    { label: "Events", path: "/admin/events", icon: CalendarDays },
    { label: "Gallery", path: "/admin/gallery", icon: Image },
    { label: "Transport", path: "/admin/transport", icon: Bus },
    { label: "Messages", path: "/admin/messages", icon: MessageSquare },
  ],
  teacher: [
    { label: "Dashboard", path: "/teacher", icon: LayoutDashboard },
    { label: "My Classes", path: "/teacher/classes", icon: BookOpen },
    { label: "Attendance", path: "/teacher/attendance", icon: ClipboardCheck },
    { label: "Assignments", path: "/teacher/assignments", icon: MessageSquare },
    { label: "Results", path: "/teacher/results", icon: CalendarDays },
    { label: "Notices", path: "/teacher/notices", icon: Bell },
  ],
  student: [
    { label: "Dashboard", path: "/student", icon: LayoutDashboard },
    { label: "My Profile", path: "/student/profile", icon: Users },
    { label: "Attendance", path: "/student/attendance", icon: ClipboardCheck },
    { label: "Homework", path: "/student/homework", icon: BookOpen },
    { label: "Results", path: "/student/results", icon: CalendarDays },
    { label: "Fees", path: "/student/fees", icon: IndianRupee },
    { label: "Notices", path: "/student/notices", icon: Bell },
    { label: "Events", path: "/student/events", icon: CalendarDays },
    { label: "Gallery", path: "/student/gallery", icon: Image },
  ],
  parent: [
    { label: "Dashboard", path: "/parent", icon: LayoutDashboard },
    { label: "My Child", path: "/parent/child", icon: Users },
    { label: "Attendance", path: "/parent/attendance", icon: ClipboardCheck },
    { label: "Results", path: "/parent/results", icon: CalendarDays },
    { label: "Fees", path: "/parent/fees", icon: IndianRupee },
    { label: "Notices", path: "/parent/notices", icon: Bell },
    { label: "Complaints", path: "/parent/complaints", icon: MessageSquare },
    { label: "Events", path: "/parent/events", icon: CalendarDays },
    { label: "Gallery", path: "/parent/gallery", icon: Image },
    { label: "Contact", path: "/parent/contact", icon: Phone },
  ],
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  if (!user) {
    navigate("/login");
    return null;
  }

  const role = user.role;
  const navItems = navItemsByRole[role] || [];
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const roleColor = role === "admin" ? "bg-amber-500/20 text-amber-400" :
    role === "teacher" ? "bg-sky-500/20 text-sky-400" :
    role === "student" ? "bg-emerald-500/20 text-emerald-400" :
    "bg-rose-500/20 text-rose-400";

  return (
    <div className="min-h-screen bg-[#0F172A] text-[#F1F5F9]">
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-full bg-[#0F172A] border-r border-white/10
        transition-all duration-300 ease-in-out
        ${sidebarCollapsed ? "w-16" : "w-[240px]"}
        ${mobileSidebarOpen ? "translate-x-0 w-[240px]" : "-translate-x-full lg:translate-x-0"}
      `}>
        {/* Logo */}
        <div className={`h-14 flex items-center gap-2 px-4 border-b border-white/10 ${sidebarCollapsed && !mobileSidebarOpen ? "justify-center px-2" : ""}`}>
          <GraduationCap className="w-7 h-7 text-[#6366F1] shrink-0" />
          {(!sidebarCollapsed || mobileSidebarOpen) && (
            <span className="text-lg font-semibold tracking-tight">EduFlow</span>
          )}
        </div>

        {/* Role Badge */}
        <div className={`px-4 py-3 ${sidebarCollapsed && !mobileSidebarOpen ? "px-2" : ""}`}>
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${roleColor} ${sidebarCollapsed && !mobileSidebarOpen ? "w-full justify-center" : ""}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${role === "admin" ? "bg-amber-400" : role === "teacher" ? "bg-sky-400" : role === "student" ? "bg-emerald-400" : "bg-rose-400"}`} />
            {(!sidebarCollapsed || mobileSidebarOpen) && roleLabel}
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-2 space-y-0.5">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-200
                  ${isActive
                    ? "bg-[#6366F1]/10 text-[#818CF8] border-l-[3px] border-[#6366F1]"
                    : "text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F1F5F9] border-l-[3px] border-transparent"
                  }
                  ${sidebarCollapsed && !mobileSidebarOpen ? "justify-center px-2" : ""}
                `}
              >
                <item.icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? "text-[#818CF8]" : "text-[#64748B]"}`} />
                {(!sidebarCollapsed || mobileSidebarOpen) && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-2">
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F1F5F9] transition-all w-full"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0 text-[#64748B]" />
            {(!sidebarCollapsed || mobileSidebarOpen) && <span>Logout</span>}
          </button>

          {/* Collapse toggle - desktop only */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:flex items-center justify-center w-full py-2 text-[#64748B] hover:text-[#94A3B8] transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className={`transition-all duration-300 ${sidebarCollapsed ? "lg:ml-16" : "lg:ml-[240px]"}`}>
        {/* Topbar */}
        <header className="h-14 bg-[#1E293B] border-b border-white/10 flex items-center justify-between px-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-[#94A3B8] hover:bg-white/[0.06]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold">
              {navItems.find((n) => n.path === location.pathname)?.label || "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/${role}/notices`}
              className="p-2 rounded-lg text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F1F5F9] transition-colors relative"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#F43F5E] rounded-full" />
            </Link>
            <Link
              to="/contact"
              className="p-2 rounded-lg text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F1F5F9] transition-colors"
            >
              <Phone className="w-[18px] h-[18px]" />
            </Link>
            <div className="flex items-center gap-2 ml-2 pl-2 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-[#6366F1]/20 flex items-center justify-center text-[#818CF8] text-xs font-semibold">
                {user.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium leading-tight">{user.name}</p>
                <p className="text-xs text-[#64748B]">{roleLabel}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6 min-h-[calc(100vh-3.5rem)]">
          {children}
        </main>
      </div>

      {/* AI Chat Widget */}
      <AIChatWidget />
    </div>
  );
}
