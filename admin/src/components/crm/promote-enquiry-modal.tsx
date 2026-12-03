"use client";

import { useState, useEffect } from "react";
import { X, Sparkles, DollarSign, Building, Mail, Phone, UserCheck, Shield } from "lucide-react";
import { Enquiry, LeadPriority } from "@/lib/types/crm";

interface PromoteEnquiryModalProps {
  enquiry: Enquiry | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmPromote: (data: {
    enquiryId: string;
    currency: "USD" | "INR";
    estimated_value: number;
    assigned_to: string;
    priority: LeadPriority;
    notes_summary: string;
  }) => void;
}

export function PromoteEnquiryModal({
  enquiry,
  isOpen,
  onClose,
  onConfirmPromote,
}: PromoteEnquiryModalProps) {
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [estimatedValue, setEstimatedValue] = useState<number>(15000);
  const [assignedTo, setAssignedTo] = useState<string>("Partner Vance");
  const [priority, setPriority] = useState<LeadPriority>("high");
  const [notesSummary, setNotesSummary] = useState<string>("");

  useEffect(() => {
    if (enquiry) {
      // Auto-detect currency recommendation based on service or company
      const isIndiaRelated =
        enquiry.service_requested.toLowerCase().includes("gst") ||
        enquiry.service_requested.toLowerCase().includes("indic") ||
        (enquiry.phone && enquiry.phone.includes("+91"));

      const defaultCurr = isIndiaRelated ? "INR" : "USD";
      setCurrency(defaultCurr);
      setEstimatedValue(defaultCurr === "INR" ? 350000 : 15000);
      setAssignedTo(defaultCurr === "INR" ? "Partner Rajput" : "Partner Vance");
      setPriority("high");
      setNotesSummary(enquiry.message || "");
    }
  }, [enquiry]);

  if (!isOpen || !enquiry) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmPromote({
      enquiryId: enquiry.id,
      currency,
      estimated_value: Number(estimatedValue) || 10000,
      assigned_to: assignedTo,
      priority,
      notes_summary: notesSummary,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#E8E5DD] overflow-hidden z-10 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 bg-[#20242C] text-white border-b border-[#2C323D] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#2147FF]/20 border border-[#2147FF]/40 flex items-center justify-center text-[#2147FF]">
              <Sparkles className="w-4 h-4 text-[#C9A45C]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Promote to CRM Advisory Lead</h3>
              <p className="text-[11px] text-[#D5D1C7]">
                Convert public website submission into qualified sales pipeline
              </p>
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

        {/* Source Enquiry Summary */}
        <div className="p-4 bg-[#F8F7F3] border-b border-[#E8E5DD] text-xs space-y-1.5 shrink-0">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#20242C]">{enquiry.full_name}</span>
            <span className="font-mono text-[10px] text-[#697386]">#{enquiry.id.slice(-6)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[#697386] text-[11px]">
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3 text-[#2147FF]" />
              {enquiry.email}
            </span>
            {enquiry.company_name && (
              <span className="flex items-center gap-1">
                <Building className="w-3 h-3 text-[#C9A45C]" />
                {enquiry.company_name}
              </span>
            )}
          </div>
          <div className="text-[11px] text-[#20242C]">
            <span className="text-[#697386]">Requested:</span>{" "}
            <span className="font-semibold text-[#2147FF]">{enquiry.service_requested}</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Currency Toggle */}
          <div>
            <label className="block text-xs font-bold text-[#20242C] mb-1.5">
              Practice Jurisdiction & Currency <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setCurrency("USD");
                  if (currency !== "USD") setEstimatedValue(15000);
                }}
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                  currency === "USD"
                    ? "bg-[#EEF2FF] border-[#2147FF] text-[#2147FF] shadow-xs"
                    : "bg-white border-[#E8E5DD] text-[#697386] hover:bg-[#F8F7F3]"
                }`}
              >
                <span>USD ($) — International / US Tax</span>
                <span className="w-2 h-2 rounded-full bg-[#2147FF]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrency("INR");
                  if (currency !== "INR") setEstimatedValue(350000);
                }}
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                  currency === "INR"
                    ? "bg-[#FBF7EE] border-[#C9A45C] text-[#C9A45C] shadow-xs"
                    : "bg-white border-[#E8E5DD] text-[#697386] hover:bg-[#F8F7F3]"
                }`}
              >
                <span>INR (₹) — Domestic / GST / ARN</span>
                <span className="w-2 h-2 rounded-full bg-[#C9A45C]" />
              </button>
            </div>
          </div>

          {/* Estimated Value & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Estimated Deal Value ({currency}) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-[#697386]">
                  {currency === "USD" ? "$" : "₹"}
                </span>
                <input
                  type="number"
                  min="0"
                  step="500"
                  required
                  value={estimatedValue}
                  onChange={(e) => setEstimatedValue(Number(e.target.value))}
                  className="w-full pl-7 pr-3 py-2 text-xs rounded-lg border border-[#D5D1C7] font-mono font-bold text-[#20242C] focus:border-[#2147FF] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Deal Priority <span className="text-rose-500">*</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as LeadPriority)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] font-semibold focus:border-[#2147FF] outline-none bg-white"
              >
                <option value="urgent">Urgent Priority</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Standard / Low Priority</option>
              </select>
            </div>
          </div>

          {/* Assigned Partner */}
          <div>
            <label className="block text-xs font-bold text-[#20242C] mb-1">
              Assigned Principal Partner <span className="text-rose-500">*</span>
            </label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none bg-white"
            >
              <option value="Partner Vance">Partner Vance (Cross-Border US Tax)</option>
              <option value="Partner Rajput">Partner Rajput (Corporate & GST Law)</option>
              <option value="Partner Mehta">Partner Mehta (Wealth & ARN Distribution)</option>
              <option value="Senior Associate Chen">Senior Associate Chen (International Tax)</option>
            </select>
          </div>

          {/* Initial Scope Notes */}
          <div>
            <label className="block text-xs font-bold text-[#20242C] mb-1">
              Advisory Scope & Strategy Notes
            </label>
            <textarea
              rows={3}
              value={notesSummary}
              onChange={(e) => setNotesSummary(e.target.value)}
              placeholder="Record preliminary strategy, engagement parameters, or client requirements..."
              className="w-full p-2.5 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none resize-none"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-[#E8E5DD] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#697386] hover:bg-[#F8F7F3] rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#2147FF] hover:bg-[#1835CC] rounded-lg shadow-xs transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>Confirm & Ingest to Pipeline</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
