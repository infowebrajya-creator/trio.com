"use client";

import { useState } from "react";
import {
  Inbox,
  Sparkles,
  Mail,
  Phone,
  Building,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Enquiry, LeadPriority } from "@/lib/types/crm";
import { PromoteEnquiryModal } from "@/components/crm/promote-enquiry-modal";

interface EnquiriesInboxProps {
  enquiries: Enquiry[];
  onPromoteEnquiry: (data: {
    enquiryId: string;
    currency: "USD" | "INR";
    estimated_value: number;
    assigned_to: string;
    priority: LeadPriority;
    notes_summary: string;
  }) => void;
  onMarkReviewed: (enquiryId: string) => void;
}

export function EnquiriesInbox({
  enquiries,
  onPromoteEnquiry,
  onMarkReviewed,
}: EnquiriesInboxProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<Enquiry | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E8E5DD] shadow-xs overflow-hidden">
      {/* Table Header */}
      <div className="p-4 bg-[#F8F7F3] border-b border-[#E8E5DD] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Inbox className="w-4 h-4 text-[#2147FF]" />
          <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
            Public Website Ingestion Stream ({enquiries.length})
          </h3>
        </div>
        <span className="text-[11px] text-[#697386]">
          Direct Write-Only Intake from <code className="font-mono text-[#20242C]">trusttrio.com</code>
        </span>
      </div>

      {/* Enquiries List */}
      <div className="divide-y divide-[#E8E5DD]">
        {enquiries.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#697386] italic">
            No incoming enquiries received yet.
          </div>
        ) : (
          enquiries.map((enq) => {
            const isExpanded = expandedId === enq.id;

            return (
              <div
                key={enq.id}
                className={`p-4 transition-colors ${
                  enq.status === "unread" ? "bg-[#EEF2FF]/20" : "hover:bg-[#F8F7F3]/60"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  {/* Left: Contact Details */}
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs text-[#20242C]">{enq.full_name}</span>
                      {enq.status === "unread" ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#2147FF] text-white text-[9px] font-bold uppercase tracking-wider">
                          New Unread
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-[#F2EFE9] text-[#697386] text-[9px] font-bold uppercase tracking-wider">
                          {enq.status}
                        </span>
                      )}
                      <span className="text-[11px] text-[#697386]">
                        {new Date(enq.created_at).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#697386] flex-wrap">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-[#2147FF]" />
                        <span>{enq.email}</span>
                      </span>
                      {enq.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-[#697386]" />
                          <span>{enq.phone}</span>
                        </span>
                      )}
                      {enq.company_name && (
                        <span className="flex items-center gap-1">
                          <Building className="w-3 h-3 text-[#C9A45C]" />
                          <span>{enq.company_name}</span>
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] font-semibold text-[#20242C] pt-0.5">
                      Scope: <span className="text-[#2147FF]">{enq.service_requested}</span>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleExpand(enq.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#D5D1C7] text-xs font-medium text-[#20242C] hover:bg-[#F8F7F3] flex items-center gap-1"
                    >
                      <span>{isExpanded ? "Hide Message" : "View Message"}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {enq.status === "unread" && (
                      <button
                        type="button"
                        onClick={() => onMarkReviewed(enq.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#D5D1C7] text-xs font-medium text-[#697386] hover:bg-[#F8F7F3]"
                        title="Mark as reviewed"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {enq.status === "promoted" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Promoted to Lead</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPromoteTarget(enq)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-xs transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
                        <span>Promote to CRM Lead</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Message Drawer */}
                {isExpanded && enq.message && (
                  <div className="mt-3 p-3.5 rounded-lg bg-[#F8F7F3] border border-[#E8E5DD] text-xs text-[#20242C] space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                      Enquiry Submission Text:
                    </span>
                    <p className="leading-relaxed whitespace-pre-line">{enq.message}</p>
                    <div className="pt-2 text-[10px] text-[#697386]">
                      Origin Source: <span className="font-mono text-[#20242C]">{enq.source}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Configurable Promotion Modal */}
      <PromoteEnquiryModal
        enquiry={promoteTarget}
        isOpen={!!promoteTarget}
        onClose={() => setPromoteTarget(null)}
        onConfirmPromote={(data) => {
          onPromoteEnquiry(data);
          setPromoteTarget(null);
        }}
      />
    </div>
  );
}
