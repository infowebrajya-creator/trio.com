"use client";

import Link from "next/link";
import {
  Inbox,
  UserCheck,
  Building2,
  FileText,
  CreditCard,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
} from "lucide-react";
import { TimelineEvent, EntityType } from "@/lib/types/timeline";

interface UnifiedLifecycleTimelineProps {
  events: TimelineEvent[];
}

export function UnifiedLifecycleTimeline({ events }: UnifiedLifecycleTimelineProps) {
  const getEntityIcon = (type: EntityType) => {
    switch (type) {
      case "enquiry":
        return <Inbox className="w-3.5 h-3.5 text-[#2147FF]" />;
      case "lead":
        return <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />;
      case "client":
        return <Building2 className="w-3.5 h-3.5 text-emerald-600" />;
      case "invoice":
        return <FileText className="w-3.5 h-3.5 text-indigo-600" />;
      case "payment":
        return <CreditCard className="w-3.5 h-3.5 text-emerald-600" />;
    }
  };

  const getEntityBadgeStyle = (type: EntityType) => {
    switch (type) {
      case "enquiry":
        return "bg-[#EEF2FF] text-[#2147FF] border-[#2147FF]/20";
      case "lead":
        return "bg-[#FBF7EE] text-[#C9A45C] border-[#C9A45C]/30";
      case "client":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "invoice":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "payment":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
  };

  const getEntityHref = (type: EntityType) => {
    switch (type) {
      case "enquiry":
      case "lead":
        return "/leads";
      case "client":
        return "/clients";
      case "invoice":
        return "/invoices";
      case "payment":
        return "/payments";
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E8E5DD] shadow-xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#2147FF]/10 flex items-center justify-center text-[#2147FF]">
            <Sparkles className="w-4 h-4 text-[#C9A45C]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#20242C]">Unified Client Lifecycle Timeline</h3>
            <p className="text-[11px] text-[#697386]">
              End-to-end audit: Enquiry ➔ Lead ➔ Client ➔ Invoice ➔ Settlement
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          Live Linked State
        </span>
      </div>

      {/* Timeline List */}
      <div className="space-y-3">
        {events.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#697386] italic">
            No lifecycle events recorded yet.
          </div>
        ) : (
          events.slice(0, 6).map((ev) => (
            <div
              key={ev.id}
              className="p-3.5 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] hover:bg-[#F2EFE9] transition-all space-y-2 group"
            >
              {/* Top metadata line */}
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {/* Primary Entity Badge */}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${getEntityBadgeStyle(
                      ev.entity_type
                    )}`}
                  >
                    {getEntityIcon(ev.entity_type)}
                    <span>{ev.entity_type}</span>
                  </span>

                  {/* Connected Entity Arrow if linked */}
                  {ev.linked_entity_type && (
                    <>
                      <ArrowRight className="w-3 h-3 text-[#697386]" />
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${getEntityBadgeStyle(
                          ev.linked_entity_type
                        )}`}
                      >
                        {getEntityIcon(ev.linked_entity_type)}
                        <span>{ev.linked_entity_type}</span>
                      </span>
                    </>
                  )}

                  <span className="font-bold text-[#20242C] ml-1">{ev.title}</span>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-[#697386] font-mono">
                  {ev.amount && (
                    <span className="font-bold text-[#20242C]">
                      {ev.currency === "USD" ? "$" : "₹"}
                      {ev.amount.toLocaleString()}
                    </span>
                  )}
                  <span>
                    {new Date(ev.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-[#20242C] leading-relaxed">{ev.description}</p>

              {/* Bottom actor & link */}
              <div className="flex items-center justify-between text-[10px] text-[#697386] pt-1 border-t border-[#E8E5DD]/60">
                <span>By: {ev.actor}</span>
                <Link
                  href={getEntityHref(ev.linked_entity_type || ev.entity_type)}
                  className="font-semibold text-[#2147FF] hover:underline flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform"
                >
                  <span>Inspect in {ev.linked_entity_type || ev.entity_type}</span>
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
