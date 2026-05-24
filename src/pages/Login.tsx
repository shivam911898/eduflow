import { useState } from "react";
import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { GraduationCap, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already logged in
  if (user) {
    const redirectPath = user.role === "admin" ? "/admin" :
      user.role === "teacher" ? "/teacher" :
      user.role === "student" ? "/student" : "/parent";
    navigate(redirectPath);
    return null;
  }

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("local_auth_token", data.token);
      window.location.href = data.user.role === "admin" ? "/admin" :
        data.user.role === "teacher" ? "/teacher" :
        data.user.role === "student" ? "/student" : "/parent";
    },
    onError: (err) => {
      setError(err.message || "Invalid email or password");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password");
      return;
    }
    loginMutation.mutate({ email: email.trim(), password });
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#6366F1]/15 mb-4">
            <GraduationCap className="w-8 h-8 text-[#6366F1]" />
          </div>
          <h1 className="text-2xl font-bold text-[#F1F5F9]">EduFlow</h1>
          <p className="text-[#94A3B8] text-sm mt-1">School Management System</p>
        </div>

        {/* Login form */}
        <div className="bg-[#1E293B] rounded-2xl border border-white/10 p-6 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">Sign In</h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full h-10 px-3 rounded-lg bg-white/[0.04] border border-white/10 text-[#F1F5F9] placeholder-[#64748B] text-sm focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-10 px-3 pr-10 rounded-lg bg-white/[0.04] border border-white/10 text-[#F1F5F9] placeholder-[#64748B] text-sm focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#94A3B8]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full h-10 rounded-lg bg-[#6366F1] hover:bg-[#818CF8] text-white font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/10">
            <p className="text-xs text-[#64748B] mb-2">Demo credentials:</p>
            <div className="space-y-1 text-xs text-[#94A3B8]">
              <p><span className="text-[#818CF8]">Admin:</span> admin@eduflow.com / password123</p>
              <p><span className="text-[#818CF8]">Teacher:</span> rajesh@eduflow.com / password123</p>
              <p><span className="text-[#818CF8]">Student:</span> student1@eduflow.com / password123</p>
              <p><span className="text-[#818CF8]">Parent:</span> amit@parent.com / password123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
