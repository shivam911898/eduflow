import { Link } from "react-router";
import { GraduationCap, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
      <div className="text-center">
        <GraduationCap className="w-16 h-16 text-[#6366F1] mx-auto mb-4" />
        <h1 className="text-6xl font-bold text-[#F1F5F9] mb-2">404</h1>
        <p className="text-[#94A3B8] mb-6">Page not found</p>
        <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366F1] hover:bg-[#818CF8] text-white text-sm font-medium rounded-lg transition-colors">
          <ArrowLeft className="w-4 h-4" />Go Home
        </Link>
      </div>
    </div>
  );
}
