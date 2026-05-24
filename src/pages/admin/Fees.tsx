import { trpc } from "@/providers/trpc";
import { IndianRupee, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";

export default function AdminFees() {
  const { data: stats } = trpc.fee.getStats.useQuery();
  const { data: feeStructure } = trpc.fee.getStructure.useQuery();

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Fee Management</h2>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Fees", value: `Rs. ${(stats?.totalFees || 0).toLocaleString()}`, icon: IndianRupee, color: "text-[#818CF8]", bg: "bg-[#6366F1]/10" },
          { label: "Total Paid", value: `Rs. ${(stats?.totalPaid || 0).toLocaleString()}`, icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { label: "Pending", value: `Rs. ${(stats?.totalPending || 0).toLocaleString()}`, icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/10" },
          { label: "Overdue Count", value: stats?.pendingCount || 0, icon: TrendingDown, color: "text-[#F43F5E]", bg: "bg-[#F43F5E]/10" },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-xl p-5 border border-white/[0.04]`}>
            <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-xs text-[#94A3B8] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Fee Structure */}
      <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl">
        <div className="px-5 py-4 border-b border-white/[0.06]">
          <h3 className="font-semibold">Fee Structure</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#0F172A]/50 text-[#94A3B8] text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Class</th>
                <th className="px-4 py-3 text-left">Fee Type</th>
                <th className="px-4 py-3 text-left">Frequency</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {(feeStructure || []).map((f) => (
                <tr key={f.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 text-sm">{f.className}</td>
                  <td className="px-4 py-3 text-sm text-[#94A3B8] capitalize">{f.feeType}</td>
                  <td className="px-4 py-3 text-sm text-[#94A3B8] capitalize">{f.frequency}</td>
                  <td className="px-4 py-3 text-sm text-right font-medium">Rs. {Number(f.amount).toLocaleString()}</td>
                </tr>
              ))}
              {(!feeStructure || feeStructure.length === 0) && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-[#64748B]">No fee structure set</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
