"use client";

import {
  Building,
  UserCheck,
  ChevronRight,
  Sparkles,
  DollarSign,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { Lead, PipelineStage } from "@/lib/types/crm";

interface PipelineBoardProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onAdvanceStage: (leadId: string, currentStage: PipelineStage) => void;
}

const STAGES: { id: PipelineStage; label: string; accent: string; badgeColor: string }[] = [
  { id: "new", label: "Inbound Intake", accent: "#697386", badgeColor: "bg-slate-100 text-slate-700" },
  { id: "contacted", label: "Initial Contact", accent: "#2147FF", badgeColor: "bg-blue-50 text-[#2147FF]" },
  { id: "evaluating", label: "Scope Evaluation", accent: "#C9A45C", badgeColor: "bg-amber-50 text-[#9A7B38]" },
  { id: "proposal_sent", label: "Proposal Dispatched", accent: "#8B5CF6", badgeColor: "bg-purple-50 text-purple-700" },
  { id: "qualified", label: "Won / Converted", accent: "#10B981", badgeColor: "bg-emerald-50 text-emerald-700" },
];

export function PipelineBoard({
  leads,
  onSelectLead,
  onAdvanceStage,
}: PipelineBoardProps) {
  // Compute column monetary totals isolated by currency
  const getStageTotals = (stage: PipelineStage) => {
    const stageLeads = leads.filter((l) => l.pipeline_stage === stage);
    const usdTotal = stageLeads
      .filter((l) => l.currency === "USD")
      .reduce((sum, l) => sum + Number(l.estimated_value), 0);
    const inrTotal = stageLeads
      .filter((l) => l.currency === "INR")
      .reduce((sum, l) => sum + Number(l.estimated_value), 0);

    return { count: stageLeads.length, usdTotal, inrTotal };
  };

  return (
    <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5 overflow-x-auto pb-4 snap-x snap-mandatory sm:snap-none">
      {STAGES.map((col, idx) => {
        const colLeads = leads.filter((l) => l.pipeline_stage === col.id);
        const { count, usdTotal, inrTotal } = getStageTotals(col.id);

        return (
          <div
            key={col.id}
            className="flex flex-col bg-[#F8F7F3] rounded-2xl border border-[#E8E5DD] min-w-[85vw] sm:min-w-0 w-full overflow-hidden shadow-xs shrink-0 sm:shrink snap-center sm:snap-align-none"
          >
            {/* Top Accent Strip */}
            <div className="h-1 w-full" style={{ backgroundColor: col.accent }} />

            {/* Column Header */}
            <div className="p-3.5 border-b border-[#E8E5DD] bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#20242C] tracking-tight flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-[#697386]">{idx + 1}.</span>
                  <span>{col.label}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E8E5DD] text-[10px] font-bold text-[#20242C] font-mono">
                  {count}
                </span>
              </div>

              {/* Currency-Isolated Column Sum */}
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#697386]">
                {usdTotal > 0 && (
                  <span className="px-2 py-0.5 rounded bg-[#EEF2FF] text-[#2147FF] font-bold border border-[#2147FF]/20">
                    ${usdTotal.toLocaleString()}
                  </span>
                )}
                {inrTotal > 0 && (
                  <span className="px-2 py-0.5 rounded bg-[#FBF7EE] text-[#C9A45C] font-bold border border-[#C9A45C]/30">
                    ₹{inrTotal.toLocaleString()}
                  </span>
                )}
                {usdTotal === 0 && inrTotal === 0 && <span className="italic text-[11px]">No active pipeline volume</span>}
              </div>
            </div>

            {/* Column Cards Container */}
            <div className="p-2.5 flex-1 space-y-2.5 min-h-[380px]">
              {colLeads.length === 0 ? (
                <div className="h-32 rounded-xl border border-dashed border-[#D5D1C7] flex flex-col items-center justify-center text-[11px] text-[#697386] italic text-center p-3">
                  <span>No deals in this stage</span>
                </div>
              ) : (
                colLeads.map((lead) => (
                  <div
                    key={lead.id}
                    onClick={() => onSelectLead(lead)}
                    className="p-3.5 rounded-xl bg-white border border-[#E8E5DD] hover:border-[#2147FF]/60 hover:shadow-executive transition-all cursor-pointer space-y-2.5 group btn-tactile"
                  >
                    {/* Top Row: Priority & Currency Tag */}
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider inline-flex items-center gap-1 shrink-0 ${
                          lead.priority === "urgent"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : lead.priority === "high"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-[#F8F7F3] text-[#697386] border border-[#E8E5DD]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            lead.priority === "urgent"
                              ? "bg-rose-500 animate-pulse"
                              : lead.priority === "high"
                              ? "bg-amber-500"
                              : "bg-[#697386]"
                          }`}
                        />
                        <span>{lead.priority}</span>
                      </span>

                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded shrink-0 whitespace-nowrap ${
                          lead.currency === "USD"
                            ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                            : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                        }`}
                      >
                        {lead.currency === "USD" ? "$" : "₹"}
                        {lead.estimated_value.toLocaleString()}
                      </span>
                    </div>

                    {/* Middle: Name & Company */}
                    <div>
                      <h4 className="text-xs font-bold text-[#20242C] group-hover:text-[#2147FF] transition-colors leading-snug">
                        {lead.full_name}
                      </h4>
                      {lead.company_name && (
                        <div className="flex items-center gap-1 text-[11px] text-[#697386] mt-0.5">
                          <Building className="w-3 h-3 shrink-0 text-[#697386]" />
                          <span className="truncate">{lead.company_name}</span>
                        </div>
                      )}
                    </div>

                    {/* Scope Interest Pill */}
                    <div className="text-[10px] text-[#20242C] font-medium bg-[#F8F7F3] px-2.5 py-1 rounded-lg truncate border border-[#E8E5DD]/80">
                      {lead.service_interest}
                    </div>

                    {/* Footer: Assignee & Advance Button */}
                    <div className="pt-2 border-t border-[#F2EFE9] flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-1 text-[#697386] truncate max-w-[130px]">
                        <UserCheck className="w-3 h-3 text-[#2147FF] shrink-0" />
                        <span className="truncate">{lead.assigned_to}</span>
                      </div>

                      {col.id !== "qualified" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAdvanceStage(lead.id, lead.pipeline_stage);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold text-[#2147FF] hover:bg-[#EEF2FF] transition-colors btn-tactile"
                          title="Advance to next pipeline stage"
                        >
                          <span>Advance</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
