"use client";

import { useState } from "react";
import {
  X,
  Building,
  Mail,
  Phone,
  Calendar,
  Clock,
  Send,
  MessageSquare,
  Activity,
  UserCheck,
  Tag,
  ArrowRight,
  Shield,
  Sparkles,
} from "lucide-react";
import { Lead, LeadActivity, LeadNote, PipelineStage, LeadPriority } from "@/lib/types/crm";

interface LeadDetailDrawerProps {
  lead: Lead | null;
  activities: LeadActivity[];
  notes: LeadNote[];
  isOpen: boolean;
  onClose: () => void;
  onUpdateStage: (leadId: string, newStage: PipelineStage) => void;
  onUpdatePriority: (leadId: string, priority: LeadPriority) => void;
  onUpdateAssignee: (leadId: string, assignee: string) => void;
  onAddNote: (leadId: string, content: string) => void;
  onConvertToClient?: (lead: Lead) => void;
}

export function LeadDetailDrawer({
  lead,
  activities,
  notes,
  isOpen,
  onClose,
  onUpdateStage,
  onUpdatePriority,
  onUpdateAssignee,
  onAddNote,
  onConvertToClient,
}: LeadDetailDrawerProps) {
  const [newNote, setNewNote] = useState("");

  if (!isOpen || !lead) return null;

  const leadActivities = activities.filter((a) => a.lead_id === lead.id);
  const leadNotes = notes.filter((n) => n.lead_id === lead.id);

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onAddNote(lead.id, newNote.trim());
    setNewNote("");
  };

  const STAGE_LABELS: Record<PipelineStage, string> = {
    new: "1. Inbound Ingestion",
    contacted: "2. Initial Contact",
    evaluating: "3. Scope Evaluation",
    proposal_sent: "4. Proposal Sent",
    qualified: "5. Qualified / Won",
    lost: "Closed / Lost",
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-2xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-full sm:w-screen max-w-full sm:max-w-xl bg-white shadow-2xl border-l border-[#E8E5DD] flex flex-col">
          {/* Header */}
          <div className="p-6 bg-[#20242C] text-white border-b border-[#2C323D] flex items-start justify-between">
            <div className="space-y-1 min-w-0 pr-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2C323D] text-[#C9A45C] border border-[#C9A45C]/30 uppercase font-semibold">
                  CRM Lead #{lead.id.slice(-6)}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    lead.priority === "urgent"
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : lead.priority === "high"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : "bg-[#2C323D] text-[#D5D1C7]"
                  }`}
                >
                  {lead.priority} priority
                </span>
              </div>
              <h2 className="text-lg font-bold text-white truncate">{lead.full_name}</h2>
              {lead.company_name && (
                <div className="flex items-center gap-1.5 text-xs text-[#D5D1C7]">
                  <Building className="w-3.5 h-3.5 text-[#C9A45C]" />
                  <span>{lead.company_name}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Quick Valuation & Currency Isolated Card */}
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#697386]">
                  Estimated Value ({lead.currency})
                </span>
                <div className="text-2xl font-bold font-mono text-[#20242C] mt-0.5">
                  {lead.currency === "USD" ? "$" : "₹"}
                  {lead.estimated_value.toLocaleString()}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#697386]">
                  Assigned Advisor
                </span>
                <div className="text-xs font-semibold text-[#20242C] mt-1 flex items-center gap-1.5 justify-end">
                  <UserCheck className="w-3.5 h-3.5 text-[#2147FF]" />
                  <span>{lead.assigned_to}</span>
                </div>
              </div>
            </div>

            {/* Pipeline Stage Controller */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#20242C] flex items-center justify-between">
                <span>Pipeline Stage</span>
                <span className="text-[11px] font-normal text-[#697386]">
                  Advances CRM workflow
                </span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(["new", "contacted", "evaluating", "proposal_sent", "qualified", "lost"] as PipelineStage[]).map(
                  (stage) => {
                    const isCurrent = lead.pipeline_stage === stage;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => onUpdateStage(lead.id, stage)}
                        className={`p-2 rounded-lg text-left text-xs font-medium border transition-all ${
                          isCurrent
                            ? "bg-[#2147FF] text-white border-[#2147FF] shadow-xs font-bold"
                            : "bg-white text-[#20242C] border-[#E8E5DD] hover:bg-[#F8F7F3]"
                        }`}
                      >
                        <div className="text-[10px] opacity-75 uppercase">
                          {isCurrent ? "Active" : "Move to"}
                        </div>
                        <div className="truncate">{STAGE_LABELS[stage]}</div>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Contact & Scope Details */}
            <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] space-y-3">
              <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                Engagement Profile
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#697386] block text-[11px]">Direct Email</span>
                  <a
                    href={`mailto:${lead.email}`}
                    className="font-medium text-[#2147FF] hover:underline flex items-center gap-1 mt-0.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{lead.email}</span>
                  </a>
                </div>
                {lead.phone && (
                  <div>
                    <span className="text-[#697386] block text-[11px]">Phone / Mobile</span>
                    <a
                      href={`tel:${lead.phone}`}
                      className="font-medium text-[#20242C] hover:underline flex items-center gap-1 mt-0.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#697386]" />
                      <span>{lead.phone}</span>
                    </a>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[#F2EFE9]">
                <span className="text-[#697386] block text-[11px]">Requested Scope / Practice</span>
                <span className="font-semibold text-[#20242C] text-xs mt-0.5 block">
                  {lead.service_interest}
                </span>
              </div>
            </div>

            {/* Team Notes Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-[#2147FF]" />
                  <span>Team Advisory Notes ({leadNotes.length})</span>
                </h3>
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleNoteSubmit} className="space-y-2">
                <textarea
                  rows={2}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Record call summary, consultation feedback, or client requirements..."
                  className="w-full p-2.5 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] outline-none resize-none bg-[#FDFCF9]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newNote.trim()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#20242C] text-white text-xs font-semibold hover:bg-[#2C323D] transition-colors disabled:opacity-50"
                  >
                    <Send className="w-3 h-3" />
                    <span>Post Internal Note</span>
                  </button>
                </div>
              </form>

              {/* Notes List */}
              <div className="space-y-2">
                {leadNotes.length === 0 ? (
                  <p className="text-xs text-[#697386] italic">No internal notes posted yet.</p>
                ) : (
                  leadNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 rounded-lg bg-[#F8F7F3] border border-[#E8E5DD] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#20242C]">{note.author_name}</span>
                        <span className="text-[#697386]">
                          {new Date(note.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-[#20242C] leading-relaxed">{note.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Activity Progression Timeline */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#C9A45C]" />
                <span>Audit Timeline</span>
              </h3>
              <div className="space-y-2 border-l-2 border-[#E8E5DD] ml-2 pl-3">
                {leadActivities.map((act) => (
                  <div key={act.id} className="text-xs space-y-0.5 relative">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#20242C]">{act.actor_name}</span>
                      <span className="text-[10px] text-[#697386]">
                        {new Date(act.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#697386]">{act.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Drawer Footer / Conversion Action */}
          <div className="p-4 bg-[#F8F7F3] border-t border-[#E8E5DD] flex items-center justify-between">
            {lead.converted_to_client_id ? (
              <div className="flex items-center justify-between w-full">
                <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Converted to Active Client Account</span>
                </span>
                <a
                  href="/clients"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>View in Clients Directory</span>
                </a>
              </div>
            ) : (
              <>
                <span className="text-[11px] text-[#697386]">
                  {lead.pipeline_stage === "qualified"
                    ? "Deal qualified! Convert directly to an active billing client."
                    : "Move deal to Qualified or convert directly to Client account."}
                </span>
                <button
                  type="button"
                  onClick={() => onConvertToClient && onConvertToClient(lead)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold shadow-xs transition-all ${
                    lead.pipeline_stage === "qualified"
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse"
                      : "bg-[#2147FF] hover:bg-[#1835CC] text-white"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
                  <span>Convert to Client Account</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
