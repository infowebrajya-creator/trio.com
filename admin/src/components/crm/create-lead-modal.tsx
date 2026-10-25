"use client";

import { useState } from "react";
import { X, Sparkles, Building, Mail, Phone, User, DollarSign } from "lucide-react";
import { Lead, LeadPriority } from "@/lib/types/crm";

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateLead: (lead: Omit<Lead, "id" | "created_at" | "updated_at">) => void;
}

export function CreateLeadModal({
  isOpen,
  onClose,
  onCreateLead,
}: CreateLeadModalProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [serviceInterest, setServiceInterest] = useState("Corporate Advisory & Tax");
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [estimatedValue, setEstimatedValue] = useState("10000");
  const [assignedTo, setAssignedTo] = useState("Partner Vance");
  const [priority, setPriority] = useState<LeadPriority>("medium");
  const [notesSummary, setNotesSummary] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) return;

    onCreateLead({
      full_name: fullName,
      email,
      phone: phone || null,
      company_name: companyName || null,
      service_interest: serviceInterest,
      pipeline_stage: "new",
      estimated_value: parseFloat(estimatedValue) || 0,
      currency,
      assigned_to: assignedTo,
      priority,
      notes_summary: notesSummary || null,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#E8E5DD] overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-[#20242C] text-white p-5 border-b border-[#2C323D] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2147FF] flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Record Inbound Lead</h3>
              <p className="text-[11px] text-[#D5D1C7]">Add offline or referral enquiry to CRM pipeline</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-[#697386] absolute left-2.5 top-3" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. David Sterling"
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] focus:ring-1 focus:ring-[#2147FF] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#697386] absolute left-2.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="david@company.com"
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] focus:ring-1 focus:ring-[#2147FF] outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Company / Entity
              </label>
              <div className="relative">
                <Building className="w-3.5 h-3.5 text-[#697386] absolute left-2.5 top-3" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Sterling Holdings LLC"
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] focus:ring-1 focus:ring-[#2147FF] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-[#697386] absolute left-2.5 top-3" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] focus:ring-1 focus:ring-[#2147FF] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Service & Currency Selection */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#20242C] block">
              Service Interest
            </label>
            <select
              value={serviceInterest}
              onChange={(e) => setServiceInterest(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] outline-none bg-white"
            >
              <option value="CPA Firm Cross-Border Tax">CPA Firm Cross-Border Tax</option>
              <option value="Corporate Advisory & GST Compliance">Corporate Advisory & GST Compliance</option>
              <option value="Family Office & Wealth Restructuring">Family Office & Wealth Restructuring (ARN-278052)</option>
              <option value="Business Bookkeeping & Fractional CFO">Business Bookkeeping & Fractional CFO</option>
              <option value="Individual US-India Expat Tax">Individual US-India Expat Tax</option>
            </select>
          </div>

          {/* Valuation & Currency Isolation */}
          <div className="grid grid-cols-2 gap-3.5 p-3.5 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD]">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#20242C] block">
                Ledger Currency *
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                    currency === "USD"
                      ? "bg-[#2147FF] text-white border-[#2147FF] shadow-xs"
                      : "bg-white text-[#20242C] border-[#D5D1C7]"
                  }`}
                >
                  USD ($)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("INR")}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                    currency === "INR"
                      ? "bg-[#C9A45C] text-white border-[#C9A45C] shadow-xs"
                      : "bg-white text-[#20242C] border-[#D5D1C7]"
                  }`}
                >
                  INR (₹)
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#20242C] block">
                Estimated Retainer / Value
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 text-xs font-mono font-bold text-[#697386]">
                  {currency === "USD" ? "$" : "₹"}
                </span>
                <input
                  type="number"
                  value={estimatedValue}
                  onChange={(e) => setEstimatedValue(e.target.value)}
                  className="w-full pl-6 pr-3 py-1.5 text-xs font-mono font-bold rounded-lg border border-[#D5D1C7] bg-white focus:border-[#2147FF] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Assignment & Priority */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Assign Partner / Advisor
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] outline-none bg-white"
              >
                <option value="Partner Vance">Partner Vance</option>
                <option value="Senior Advisor Mehta">Senior Advisor Mehta</option>
                <option value="Principal Rajput">Principal Rajput</option>
                <option value="Unassigned">Unassigned</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as LeadPriority)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] outline-none bg-white"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#20242C] block">
              Initial Assessment Notes
            </label>
            <textarea
              rows={2}
              value={notesSummary}
              onChange={(e) => setNotesSummary(e.target.value)}
              placeholder="Key requirements, client context, or referral source details..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] outline-none resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#E8E5DD] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[#697386] hover:bg-[#F8F7F3] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-md shadow-[#2147FF]/20 transition-all"
            >
              Add to CRM Pipeline
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
