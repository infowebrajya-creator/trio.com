"use client";

import { useState } from "react";
import {
  Inbox,
  Plus,
  Filter,
  Search,
  Sparkles,
  Layers,
  Kanban,
  Table as TableIcon,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import {
  Enquiry,
  Lead,
  LeadActivity,
  LeadNote,
  PipelineStage,
  LeadPriority,
} from "@/lib/types/crm";
import { useAppStore } from "@/lib/store";
import { PipelineBoard } from "@/components/crm/pipeline-board";
import { EnquiriesInbox } from "@/components/crm/enquiries-inbox";
import { LeadDetailDrawer } from "@/components/crm/lead-detail-drawer";
import { CreateLeadModal } from "@/components/crm/create-lead-modal";
import { ConvertLeadModal } from "@/components/crm/convert-lead-modal";

export default function LeadsPage() {
  const { state, dispatch } = useAppStore();
  const { enquiries, leads, activities, notes, clients } = state;

  const [activeTab, setActiveTab] = useState<"kanban" | "inbox" | "table">("kanban");
  const [currencyFilter, setCurrencyFilter] = useState<"ALL" | "USD" | "INR">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals & Drawers state
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Conversion Modal state
  const [leadToConvert, setLeadToConvert] = useState<Lead | null>(null);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);

  // Live selected lead from centralized store
  const selectedLead = selectedLeadId ? leads.find((l) => l.id === selectedLeadId) || null : null;

  // Filtered Leads
  const filteredLeads = leads.filter((lead) => {
    const matchesCurrency =
      currencyFilter === "ALL" || lead.currency === currencyFilter;
    const matchesSearch =
      !searchQuery ||
      lead.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (lead.company_name &&
        lead.company_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      lead.service_interest.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCurrency && matchesSearch;
  });

  // Calculate Pipeline Volumes (strictly isolated)
  const totalUsdPipeline = leads
    .filter((l) => l.currency === "USD" && l.pipeline_stage !== "lost")
    .reduce((sum, l) => sum + Number(l.estimated_value), 0);

  const totalInrPipeline = leads
    .filter((l) => l.currency === "INR" && l.pipeline_stage !== "lost")
    .reduce((sum, l) => sum + Number(l.estimated_value), 0);

  const unreadEnquiriesCount = enquiries.filter((e) => e.status === "unread").length;

  // Handler: Select Lead to inspect
  const handleSelectLead = (lead: Lead) => {
    setSelectedLeadId(lead.id);
    setIsDetailOpen(true);
  };

  // Handler: Advance Stage
  const handleAdvanceStage = (leadId: string, currentStage: PipelineStage) => {
    const STAGE_FLOW: Record<PipelineStage, PipelineStage> = {
      new: "contacted",
      contacted: "evaluating",
      evaluating: "proposal_sent",
      proposal_sent: "qualified",
      qualified: "qualified",
      lost: "lost",
    };

    const nextStage = STAGE_FLOW[currentStage];
    dispatch({
      type: "LEAD_UPDATE_STAGE",
      payload: { id: leadId, stage: nextStage },
    });
  };

  // Handler: Update Stage directly
  const handleUpdateStage = (leadId: string, newStage: PipelineStage) => {
    dispatch({
      type: "LEAD_UPDATE_STAGE",
      payload: { id: leadId, stage: newStage },
    });
  };

  // Handler: Add Note
  const handleAddNote = (leadId: string, content: string) => {
    dispatch({
      type: "LEAD_ADD_NOTE",
      payload: { leadId, content, author_name: "Principal Partner" },
    });
  };

  // Handler: Create Lead
  const handleCreateLead = (leadData: Omit<Lead, "id" | "created_at" | "updated_at">) => {
    dispatch({
      type: "LEAD_ADD",
      payload: leadData,
    });
  };

  // Handler: Promote Enquiry to Lead with customizable parameters
  const handlePromoteEnquiry = (data: {
    enquiryId: string;
    currency: "USD" | "INR";
    estimated_value: number;
    assigned_to: string;
    priority: LeadPriority;
    notes_summary: string;
  }) => {
    dispatch({
      type: "ENQUIRY_PROMOTE_TO_LEAD",
      payload: data,
    });

    // Switch to Kanban view to observe the promoted lead
    setActiveTab("kanban");
  };

  // Handler: Mark Enquiry as Reviewed
  const handleMarkReviewed = (enquiryId: string) => {
    dispatch({
      type: "ENQUIRY_MARK_REVIEWED",
      payload: { id: enquiryId },
    });
  };

  // Handler: Convert Lead to Client
  const handleConfirmConvert = (
    leadId: string,
    clientData: Parameters<typeof dispatch>[0] extends { type: "LEAD_CONVERT_TO_CLIENT"; payload: { clientData: infer C } } ? C : any
  ) => {
    dispatch({
      type: "LEAD_CONVERT_TO_CLIENT",
      payload: { leadId, clientData },
    });
    setIsConvertModalOpen(false);
  };

  const nextClientCode = `TT-2026-${String(clients.length + 1).padStart(3, "0")}`;

  return (
    <div className="space-y-6">
      {/* Top Banner: Metrics & Dual-Currency Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Active Leads */}
        <div className="bg-white rounded-xl p-4 border border-[#E8E5DD] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#697386]">
              Active Leads
            </span>
            <div className="text-2xl font-bold text-[#20242C]">{leads.length}</div>
            <div className="text-[11px] text-[#697386]">In qualification pipeline</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex items-center justify-center text-[#20242C]">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* Website Enquiries Stream */}
        <div className="bg-white rounded-xl p-4 border border-[#E8E5DD] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#697386]">
              Web Inquiries
            </span>
            <div className="text-2xl font-bold text-[#20242C] flex items-center gap-2">
              <span>{enquiries.length}</span>
              {unreadEnquiriesCount > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#2147FF] text-white font-bold">
                  {unreadEnquiriesCount} New
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#2147FF] font-medium">from trusttrio.com</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] flex items-center justify-center text-[#2147FF]">
            <Inbox className="w-5 h-5" />
          </div>
        </div>

        {/* USD Pipeline Volume */}
        <div className="bg-white rounded-xl p-4 border border-[#E8E5DD] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2147FF] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2147FF]" />
              USD Pipeline
            </span>
            <div className="text-2xl font-bold font-mono text-[#20242C]">
              ${totalUsdPipeline.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#697386]">Cross-border & US tax</div>
          </div>
          <div className="text-[10px] font-mono px-2 py-1 rounded bg-[#EEF2FF] text-[#2147FF] font-bold">
            USD ($)
          </div>
        </div>

        {/* INR Pipeline Volume */}
        <div className="bg-white rounded-xl p-4 border border-[#E8E5DD] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9A45C] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C9A45C]" />
              INR Pipeline
            </span>
            <div className="text-2xl font-bold font-mono text-[#20242C]">
              ₹{totalInrPipeline.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#697386]">GST & Wealth (ARN-278052)</div>
          </div>
          <div className="text-[10px] font-mono px-2 py-1 rounded bg-[#FBF7EE] text-[#C9A45C] font-bold border border-[#C9A45C]/30">
            INR (₹)
          </div>
        </div>
      </div>

      {/* Main Control Bar: Navigation Tabs, Currency Filter & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Left: View Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#E8E5DD] shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("kanban")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "kanban"
                ? "bg-[#20242C] text-white shadow-xs"
                : "text-[#697386] hover:text-[#20242C]"
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Pipeline Board</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("inbox")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
              activeTab === "inbox"
                ? "bg-[#20242C] text-white shadow-xs"
                : "text-[#697386] hover:text-[#20242C]"
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Website Inquiries</span>
            {unreadEnquiriesCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#2147FF]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("table")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "table"
                ? "bg-[#20242C] text-white shadow-xs"
                : "text-[#697386] hover:text-[#20242C]"
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Table Registry</span>
          </button>
        </div>

        {/* Right: Currency Filter, Search & Quick Lead Button */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Currency Toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E8E5DD] text-xs shadow-xs">
            {(["ALL", "USD", "INR"] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrencyFilter(curr)}
                className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                  currencyFilter === curr
                    ? curr === "USD"
                      ? "bg-[#2147FF] text-white shadow-xs"
                      : curr === "INR"
                      ? "bg-[#C9A45C] text-white shadow-xs"
                      : "bg-[#20242C] text-white shadow-xs"
                    : "text-[#697386] hover:text-[#20242C]"
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative flex-1 sm:flex-initial min-w-[140px]">
            <Search className="w-3.5 h-3.5 text-[#697386] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#E8E5DD] bg-white focus:border-[#2147FF] outline-none sm:w-56 shadow-xs"
            />
          </div>

          {/* "+ New Lead" Button */}
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Main Tab View Contents */}
      {activeTab === "kanban" && (
        <PipelineBoard
          leads={filteredLeads}
          onSelectLead={handleSelectLead}
          onAdvanceStage={handleAdvanceStage}
        />
      )}

      {activeTab === "inbox" && (
        <EnquiriesInbox
          enquiries={enquiries}
          onPromoteEnquiry={handlePromoteEnquiry}
          onMarkReviewed={handleMarkReviewed}
        />
      )}

      {activeTab === "table" && (
        <div className="bg-white rounded-2xl border border-[#E8E5DD] shadow-xs overflow-hidden">
          {/* Mobile View: High-Density Interactive Cards */}
          <div className="md:hidden divide-y divide-[#E8E5DD]">
            {filteredLeads.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#697386] italic">
                No matching leads found.
              </div>
            ) : (
              filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => handleSelectLead(lead)}
                  className="p-4 space-y-3 bg-white hover:bg-[#F8F7F3] active:bg-[#F2EFE9] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        lead.pipeline_stage === "qualified"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-[#F8F7F3] border border-[#E8E5DD] text-[#20242C]"
                      }`}
                    >
                      {lead.pipeline_stage.replace("_", " ")}
                    </span>

                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        lead.priority === "urgent"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : lead.priority === "high"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-[#F8F7F3] text-[#697386]"
                      }`}
                    >
                      {lead.priority}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#20242C]">{lead.full_name}</h4>
                    <p className="text-[11px] text-[#697386]">{lead.email}</p>
                    {lead.company_name && (
                      <p className="text-[11px] text-[#20242C] font-medium mt-0.5">{lead.company_name}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-xs">
                    <div>
                      <span className="text-[10px] text-[#697386] block font-semibold">Value</span>
                      <span
                        className={`font-mono font-bold ${
                          lead.currency === "USD" ? "text-[#2147FF]" : "text-[#C9A45C]"
                        }`}
                      >
                        {lead.currency === "USD" ? "$" : "₹"}
                        {lead.estimated_value.toLocaleString()}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-[#697386] block font-semibold">Partner</span>
                      <span className="text-[11px] font-medium text-[#20242C]">{lead.assigned_to}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Data Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F3] border-b border-[#E8E5DD] text-[#697386] font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5">Lead / Client</th>
                  <th className="p-3.5">Company</th>
                  <th className="p-3.5">Stage</th>
                  <th className="p-3.5">Currency & Value</th>
                  <th className="p-3.5">Assigned To</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5DD]">
                {filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => handleSelectLead(lead)}
                    className="hover:bg-[#F8F7F3]/60 cursor-pointer transition-colors"
                  >
                    <td className="p-3.5">
                      <div className="font-bold text-[#20242C]">{lead.full_name}</div>
                      <div className="text-[11px] text-[#697386]">{lead.email}</div>
                    </td>
                    <td className="p-3.5 text-[#20242C] font-medium">
                      {lead.company_name || "—"}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          lead.pipeline_stage === "qualified"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-[#F8F7F3] border border-[#E8E5DD] text-[#20242C]"
                        }`}
                      >
                        {lead.pipeline_stage.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-[#20242C]">
                      <span
                        className={
                          lead.currency === "USD" ? "text-[#2147FF]" : "text-[#C9A45C]"
                        }
                      >
                        {lead.currency === "USD" ? "$" : "₹"}
                        {lead.estimated_value.toLocaleString()}
                      </span>
                    </td>
                    <td className="p-3.5 text-[#697386]">{lead.assigned_to}</td>
                    <td className="p-3.5">
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          lead.priority === "urgent"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : lead.priority === "high"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-[#F8F7F3] text-[#697386]"
                        }`}
                      >
                        {lead.priority}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectLead(lead);
                        }}
                        className="px-2.5 py-1 rounded text-xs font-semibold text-[#2147FF] hover:bg-[#EEF2FF] transition-colors"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-out Detail Drawer */}
      <LeadDetailDrawer
        lead={selectedLead}
        activities={activities}
        notes={notes}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdateStage={handleUpdateStage}
        onUpdatePriority={(leadId, prio) => {
          dispatch({
            type: "LEAD_UPDATE_PRIORITY",
            payload: { id: leadId, priority: prio },
          });
        }}
        onUpdateAssignee={(leadId, assignee) => {
          dispatch({
            type: "LEAD_UPDATE_ASSIGNEE",
            payload: { id: leadId, assigned_to: assignee },
          });
        }}
        onAddNote={handleAddNote}
        onConvertToClient={(lead) => {
          setLeadToConvert(lead);
          setIsConvertModalOpen(true);
        }}
      />

      {/* Quick Add Lead Modal */}
      <CreateLeadModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateLead={handleCreateLead}
      />

      {/* Convert Won Lead to Client Modal */}
      <ConvertLeadModal
        lead={leadToConvert}
        isOpen={isConvertModalOpen}
        nextClientCode={nextClientCode}
        onClose={() => setIsConvertModalOpen(false)}
        onConfirmConvert={handleConfirmConvert}
      />
    </div>
  );
}
