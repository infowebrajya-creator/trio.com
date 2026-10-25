"use client";

import { X, Printer, Download, Sparkles, Building2, BarChart3 } from "lucide-react";

interface ExecutiveReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: {
    usdBilled: number;
    usdCollected: number;
    usdOutstanding: number;
    inrBilled: number;
    inrCollected: number;
    inrOutstanding: number;
    activeClientsCount: number;
    activeLeadsCount: number;
  };
}

export function ExecutiveReportModal({
  isOpen,
  onClose,
  metrics,
}: ExecutiveReportModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const usdEfficiency = metrics.usdBilled > 0
    ? Math.round((metrics.usdCollected / metrics.usdBilled) * 100)
    : 100;

  const inrEfficiency = metrics.inrBilled > 0
    ? Math.round((metrics.inrCollected / metrics.inrBilled) * 100)
    : 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity print:hidden"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#E8E5DD] overflow-hidden z-10 print:border-none print:shadow-none print:w-full print:max-w-none print:rounded-none max-h-[92vh] flex flex-col">
        {/* Top Action Bar (Hidden in Print) */}
        <div className="p-4 bg-[#20242C] text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#C9A45C]">
              EXECUTIVE BRIEF
            </span>
            <span className="text-xs text-[#D5D1C7]">• Firm Performance & Receivables Audit</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save Executive PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Canvas */}
        <div className="flex-1 overflow-y-auto p-8 sm:p-12 space-y-8 bg-white print:p-8 print:overflow-visible">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 border-b border-[#E8E5DD] pb-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#20242C] text-white flex items-center justify-center font-bold text-sm border border-[#C9A45C]/40">
                  TT
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#20242C]">
                    Trust Trio & Associates
                  </h1>
                  <span className="text-[11px] uppercase font-bold text-[#697386] tracking-wider block">
                    Private Executive Financial & Operations Review
                  </span>
                </div>
              </div>
              <div className="text-xs text-[#697386]">
                Report Generated: {new Date().toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" })}
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <div className="inline-block px-3 py-1 rounded bg-[#F8F7F3] border border-[#E8E5DD] text-xs font-mono font-bold text-[#20242C]">
                FY 2026 AUDIT
              </div>
              <div className="text-xs text-[#697386]">Dual-Currency Ledger Isolation Enforced</div>
            </div>
          </div>

          {/* Executive Overview Narrative */}
          <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-1.5 text-xs">
            <h3 className="font-bold text-[#20242C] uppercase tracking-wider text-[11px]">
              Executive Summary & Operational Context
            </h3>
            <p className="text-[#20242C] leading-relaxed">
              This executive review presents Trust Trio's dual-currency billing, collection efficiency,
              and accounts receivable schedule. Operations across US Cross-Border entity advisory and
              India GST/Wealth Advisory (ARN-278052) remain mathematically isolated into separate ledgers.
            </p>
          </div>

          {/* Parallel Financial Ledgers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            {/* USD Balance Sheet */}
            <div className="p-5 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-2">
                <span className="font-bold text-[#2147FF] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2147FF]" />
                  USD Operating Ledger
                </span>
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#EEF2FF] text-[#2147FF]">
                  USD ($)
                </span>
              </div>
              <div className="space-y-2 font-mono">
                <div className="flex justify-between">
                  <span className="text-[#697386]">Total Invoiced (Billed):</span>
                  <span className="font-bold text-[#20242C]">
                    ${metrics.usdBilled.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#697386]">Total Settlements Collected:</span>
                  <span className="font-bold text-emerald-600">
                    ${metrics.usdCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#E8E5DD]">
                  <span className="text-[#697386]">Outstanding Receivables:</span>
                  <span className="font-bold text-rose-600">
                    ${metrics.usdOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-[11px]">
                  <span className="text-[#697386]">Collection Rate:</span>
                  <span className="font-bold text-[#20242C]">{usdEfficiency}%</span>
                </div>
              </div>
            </div>

            {/* INR Balance Sheet */}
            <div className="p-5 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-2">
                <span className="font-bold text-[#C9A45C] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C9A45C]" />
                  INR Operating Ledger (GST Scope)
                </span>
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30">
                  INR (₹)
                </span>
              </div>
              <div className="space-y-2 font-mono">
                <div className="flex justify-between">
                  <span className="text-[#697386]">Total Invoiced (Billed):</span>
                  <span className="font-bold text-[#20242C]">
                    ₹{metrics.inrBilled.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#697386]">Total Settlements Collected:</span>
                  <span className="font-bold text-emerald-600">
                    ₹{metrics.inrCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#E8E5DD]">
                  <span className="text-[#697386]">Outstanding Receivables:</span>
                  <span className="font-bold text-rose-600">
                    ₹{metrics.inrOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-[11px]">
                  <span className="text-[#697386]">Collection Rate:</span>
                  <span className="font-bold text-[#20242C]">{inrEfficiency}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Practice Line Distribution */}
          <div className="border border-[#E8E5DD] rounded-xl p-5 space-y-3 text-xs">
            <h3 className="font-bold text-[#20242C] uppercase tracking-wider text-[11px]">
              Practice Area Portfolio Breakdown
            </h3>
            <div className="space-y-2.5">
              {[
                { name: "CPA Firm Cross-Border Tax (US-India)", share: 38, currency: "USD" },
                { name: "Corporate Bookkeeping & GST Compliance Retainers", share: 32, currency: "INR" },
                { name: "Family Office Estate & Trust Restructuring (ARN-278052)", share: 22, currency: "INR" },
                { name: "Merchant Banking & Due Diligence Advisory", share: 8, currency: "USD" },
              ].map((p) => (
                <div key={p.name} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-semibold text-[#20242C]">{p.name}</span>
                    <span className="font-mono text-[#697386]">{p.share}% Share</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#F8F7F3] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        p.currency === "USD" ? "bg-[#2147FF]" : "bg-[#C9A45C]"
                      }`}
                      style={{ width: `${p.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signoff & Statutory Notes */}
          <div className="pt-8 border-t border-[#E8E5DD] grid grid-cols-2 gap-8 text-[11px] text-[#697386]">
            <div>
              <span className="font-bold text-[#20242C] block">Compliance Officer Certification</span>
              <p className="mt-0.5">
                Mutual fund distribution governed under AMFI ARN-278052. All client portfolios subject to statutory KYC regulations.
              </p>
            </div>

            <div className="text-right">
              <span className="font-bold text-[#20242C] block">Trust Trio & Associates</span>
              <p className="mt-0.5">Executive Management Review • Confidential</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
