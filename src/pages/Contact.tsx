import { Phone, Mail, MapPin, MessageSquare, Clock } from "lucide-react";

export default function Contact() {
  return (
    <div className="min-h-screen bg-[#0F172A] text-[#F1F5F9]">
      <div className="max-w-4xl mx-auto p-6 lg:p-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-2">Contact Us</h1>
          <p className="text-[#94A3B8]">Get in touch with the school administration</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {[
            { icon: Phone, label: "Phone", value: "+91-11-2345-6789" },
            { icon: Mail, label: "Email", value: "info@eduflow.school" },
            { icon: MapPin, label: "Address", value: "123, MG Road, New Delhi - 110001" },
          ].map((item) => (
            <div key={item.label} className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-5 text-center">
              <div className="w-10 h-10 rounded-lg bg-[#6366F1]/10 flex items-center justify-center mx-auto mb-3">
                <item.icon className="w-5 h-5 text-[#818CF8]" />
              </div>
              <p className="text-sm font-medium text-[#94A3B8]">{item.label}</p>
              <p className="text-sm mt-1">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Office Hours</h2>
            <div className="space-y-3">
              {[
                { day: "Monday - Friday", time: "8:00 AM - 4:00 PM" },
                { day: "Saturday", time: "9:00 AM - 1:00 PM" },
                { day: "Sunday", time: "Closed" },
              ].map((schedule) => (
                <div key={schedule.day} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                  <span className="text-sm text-[#94A3B8]">{schedule.day}</span>
                  <span className="text-sm font-medium">{schedule.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#1E293B] border border-white/[0.06] rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Emergency Contact</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-[#F43F5E]/5 border border-[#F43F5E]/10">
                <MessageSquare className="w-5 h-5 text-[#F43F5E]" />
                <div>
                  <p className="text-sm font-medium">Principal Office</p>
                  <p className="text-xs text-[#94A3B8]">+91-9876543210</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                <Clock className="w-5 h-5 text-amber-400" />
                <div>
                  <p className="text-sm font-medium">Transport Helpline</p>
                  <p className="text-xs text-[#94A3B8]">+91-9876543211</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
