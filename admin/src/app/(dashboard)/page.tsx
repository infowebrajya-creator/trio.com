'use client';

import Link from "next/link";
import {
  Inbox,
  Building2,
  FileText,
  CreditCard,
  ArrowUpRight,
  Shield,
  Layers,
  Sparkles,
  Database,
  Lock,
  ChevronRight,
  TrendingUp,
  Clock,
  BarChart3,
  Users,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Landmark,
  Plus,
  ArrowRight,
  Calendar,
  Globe,
} from "lucide-react";
import { INITIAL_AUDIT_LOGS } from "@/lib/mock-data/team";
import { useAppStore } from "@/lib/store";
import { UnifiedLifecycleTimeline } from "@/components/dashboard/unified-lifecycle-timeline";

export default function DashboardPage() {
  const { state } = useAppStore();
  const { invoices, payments, leads, clients, timeline } = state;

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  // Dynamic Telemetry Calculations
  const usdInvoices = invoices.filter((i) => i.currency === "USD" && i.status !== "voided");
  const usdReceivables = usdInvoices.reduce((sum, i) => sum + Number(i.balance_due), 0);
  const usdInvoiced = usdInvoices.reduce((sum, i) => sum + Number(i.grand_total), 0);
  const usdCollected = usdInvoices.reduce((sum, i) => sum + Number(i.paid_amount), 0);
  const usdCollectionRate = usdInvoiced > 0 ? Math.round((usdCollected / usdInvoiced) * 100) : 100;

  const inrInvoices = invoices.filter((i) => i.currency === "INR" && i.status !== "voided");
  const inrReceivables = inrInvoices.reduce((sum, i) => sum + Number(i.balance_due), 0);
  const inrInvoiced = inrInvoices.reduce((sum, i) => sum + Number(i.grand_total), 0);
  const inrCollected = inrInvoices.reduce((sum, i) => sum + Number(i.paid_amount), 0);
  const inrCollectionRate = inrInvoiced > 0 ? Math.round((inrCollected / inrInvoiced) * 100) : 100;

  const usdRetainers = payments
    .filter((p) => p.currency === "USD" && p.status !== "reversed")
    .reduce((sum, p) => sum + Number(p.unallocated_amount), 0);

  const activeLeads = leads.filter((l) => l.pipeline_stage !== "lost");
  const usdPipeline = activeLeads
    .filter((l) => l.currency === "USD")
    .reduce((sum, l) => sum + Number(l.estimated_value), 0);
  const inrPipeline = activeLeads
    .filter((l) => l.currency === "INR")
    .reduce((sum, l) => sum + Number(l.estimated_value), 0);

  const wonDealsCount = leads.filter((l) => l.pipeline_stage === "qualified" || l.converted_to_client_id).length;
  const winRate = leads.length > 0 ? Math.round((wonDealsCount / leads.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Executive Welcome Hero Banner */}
      <div className="bg-[#20242C] text-white rounded-2xl p-6 sm:p-8 border border-[#2C323D] relative overflow-hidden shadow-executive">
        {/* Ambient Gradient Mesh */}
        <div className="absolute top-0 right-0 w-[32rem] h-[32rem] bg-gradient-to-bl from-[#2147FF]/25 via-[#C9A45C]/15 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-[#2147FF]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2C323D] text-[11px] font-semibold text-[#C9A45C] border border-[#C9A45C]/30 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
                <span>Trust Trio Operations Hub</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-mono border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Unified Lifecycle Store
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Executive Command Center
            </h1>
            <p className="text-xs sm:text-sm text-[#D5D1C7] leading-relaxed">
              Managing partner console for Trust Trio & Associates LLP. Direct oversight of cross-border wealth advisory, dual-currency billing (USD & INR), multi-invoice wire settlement, and statutory RBAC governance.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-[#8C9BAE] font-mono">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#C9A45C]" />
                <span>{currentDate}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#2147FF]" />
                <span>Treasury: New Delhi (HDFC) · New York (Citi)</span>
              </div>
            </div>
          </div>

          {/* Quick Action Dock */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <Link
              href="/invoices"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2147FF] hover:bg-[#1835CC] text-white text-xs font-bold shadow-blue-subtle btn-tactile transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Invoicing Engine</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
            </Link>

            <Link
              href="/payments"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2C323D] hover:bg-[#38404E] text-[#F8F7F3] text-xs font-semibold border border-[#3E4554] btn-tactile transition-all"
            >
              <CreditCard className="w-4 h-4 text-[#C9A45C]" />
              <span>Record Wire Settlement</span>
            </Link>

            <Link
              href="/reports"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/90 text-xs font-medium border border-white/10 btn-tactile transition-all"
            >
              <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
              <span>BI Executive Brief</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Telemetry Bento Grid (Dual-Currency Isolation) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* USD Receivables */}
        <Link
          href="/aging"
          className="bg-white rounded-2xl p-5 border border-[#E8E5DD] shadow-xs space-y-3 hover:border-[#2147FF]/60 hover:shadow-executive transition-all block group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#2147FF] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#2147FF]" />
              USD Receivables
            </span>
            <div className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#2147FF] font-bold border border-[#2147FF]/20">
              USD ($)
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-[#20242C] tracking-tight">
              ${usdReceivables.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-emerald-600 mt-0.5 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              <span>{usdInvoices.filter((i) => i.balance_due > 0).length} Open Invoice(s)</span>
            </div>
          </div>

          {/* Micro Progress Bar */}
          <div className="space-y-1">
            <div className="w-full h-1.5 rounded-full bg-[#F2EFE9] overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, usdCollectionRate)}%` }} />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#697386] font-mono">
              <span>{usdCollectionRate}% Settled</span>
              <span className="text-[#2147FF] font-bold">${usdCollected.toLocaleString()} Paid</span>
            </div>
          </div>
        </Link>

        {/* INR Receivables */}
        <Link
          href="/aging"
          className="bg-white rounded-2xl p-5 border border-[#E8E5DD] shadow-xs space-y-3 hover:border-[#C9A45C]/60 hover:shadow-executive transition-all block group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#9A7B38] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C9A45C]" />
              INR Receivables
            </span>
            <div className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#FBF7EE] text-[#C9A45C] font-bold border border-[#C9A45C]/30">
              INR (₹)
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-[#20242C] tracking-tight">
              ₹{inrReceivables.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-amber-600 mt-0.5 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-amber-500" />
              <span>{inrInvoices.filter((i) => i.balance_due > 0).length} Active Invoices</span>
            </div>
          </div>

          {/* Micro Progress Bar */}
          <div className="space-y-1">
            <div className="w-full h-1.5 rounded-full bg-[#F2EFE9] overflow-hidden flex">
              <div className="h-full bg-[#C9A45C] rounded-full" style={{ width: `${Math.min(100, inrCollectionRate)}%` }} />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#697386] font-mono">
              <span>{inrCollectionRate}% Settled</span>
              <span className="text-[#C9A45C] font-bold">₹{inrCollected.toLocaleString()} Paid</span>
            </div>
          </div>
        </Link>

        {/* Advance Retainers */}
        <Link
          href="/payments"
          className="bg-white rounded-2xl p-5 border border-[#E8E5DD] shadow-xs space-y-3 hover:border-[#2147FF]/60 hover:shadow-executive transition-all block group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#697386] uppercase tracking-wider">
              Advance Retainers
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#F8F7F3] text-[#20242C] flex items-center justify-center border border-[#E8E5DD] group-hover:scale-105 transition-transform">
              <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-[#2147FF] tracking-tight">
              ${usdRetainers.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-[#697386] mt-0.5">Unallocated Client Retainer Credits</div>
          </div>

          <div className="pt-2 border-t border-[#F2EFE9] flex items-center justify-between text-[11px]">
            <span className="text-[#697386]">Account Balances</span>
            <span className="text-[#2147FF] font-semibold bg-blue-50 px-2 py-0.5 rounded text-[10px]">
              Available for Offset
            </span>
          </div>
        </Link>

        {/* Active CRM Pipeline */}
        <Link
          href="/leads"
          className="bg-white rounded-2xl p-5 border border-[#E8E5DD] shadow-xs space-y-3 hover:border-[#2147FF]/60 hover:shadow-executive transition-all block group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#697386] uppercase tracking-wider">
              CRM Advisory Pipeline
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#EEF2FF] text-[#2147FF] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Inbox className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#20242C] tracking-tight">
              {activeLeads.length} Active Deals
            </div>
            <div className="text-xs text-[#697386] mt-0.5 font-mono">
              ₹{(inrPipeline / 100000).toFixed(1)}L / ${(usdPipeline / 1000).toFixed(0)}k Est. Value
            </div>
          </div>

          <div className="pt-2 border-t border-[#F2EFE9] flex items-center justify-between text-[11px]">
            <span className="text-[#697386]">Conversion Velocity</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {winRate}% Win Rate
            </span>
          </div>
        </Link>
      </div>

      {/* Middle Operations Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Invoicing & Payment Health */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#E8E5DD] shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E8E5DD] pb-4">
            <div>
              <h2 className="text-base font-bold text-[#20242C] tracking-tight">
                Dual-Currency Settlement Telemetry
              </h2>
              <p className="text-xs text-[#697386] mt-0.5">
                Real-time collection efficiency and active billing status across jurisdictions
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/invoices"
                className="text-xs font-bold text-[#2147FF] hover:underline flex items-center gap-1"
              >
                <span>All Invoices</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Telemetry Splits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* USD Health Card */}
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-[#20242C] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2147FF]" />
                  USD International Practice
                </span>
                <span className="font-mono text-[10px] text-[#2147FF] font-bold">
                  {usdCollectionRate}% Efficiency
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[#697386]">
                  <span>Total Invoiced (USD):</span>
                  <span className="font-mono font-bold text-[#20242C]">
                    ${usdInvoiced.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-[#697386]">
                  <span>Collected Receipts:</span>
                  <span className="font-mono font-bold text-emerald-600">
                    ${usdCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-[#697386]">
                  <span>Open Balance:</span>
                  <span className="font-mono font-bold text-[#2147FF]">
                    ${usdReceivables.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white overflow-hidden border border-[#E8E5DD]">
                <div className="h-full bg-[#2147FF] rounded-full" style={{ width: `${Math.min(100, usdCollectionRate)}%` }} />
              </div>
              <span className="text-[10px] text-[#697386] block">
                Wire routed via HDFC Mumbai & Citibank NY
              </span>
            </div>

            {/* INR Health Card */}
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-[#20242C] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C9A45C]" />
                  INR Domestic Practice
                </span>
                <span className="font-mono text-[10px] text-[#C9A45C] font-bold">GST Compliant</span>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[#697386]">
                  <span>Total Invoiced (INR):</span>
                  <span className="font-mono font-bold text-[#20242C]">
                    ₹{inrInvoiced.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-[#697386]">
                  <span>Collected Receipts:</span>
                  <span className="font-mono font-bold text-emerald-600">
                    ₹{inrCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-[#697386]">
                  <span>Open Balance:</span>
                  <span className="font-mono font-bold text-amber-600">
                    ₹{inrReceivables.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white overflow-hidden border border-[#E8E5DD]">
                <div className="h-full bg-[#C9A45C] rounded-full" style={{ width: `${Math.min(100, inrCollectionRate)}%` }} />
              </div>
              <span className="text-[10px] text-[#697386] block">
                SAC 998231 with 18% GST breakdown
              </span>
            </div>
          </div>

          {/* Recent Invoices Table Preview */}
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
              Recent Invoices & State
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#E8E5DD]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8F7F3] border-b border-[#E8E5DD] text-[10px] font-bold text-[#697386] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Invoice #</th>
                    <th className="py-2.5 px-3">Client Account</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5DD]">
                  {invoices.slice(0, 4).map((inv) => (
                    <tr key={inv.id} className="hover:bg-[#F8F7F3]/60 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#20242C]">
                        {inv.invoice_number}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-[#20242C]">{inv.billing_name}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-[#20242C]">
                        {inv.currency === 'USD' ? `$${inv.grand_total.toLocaleString()}` : `₹${inv.grand_total.toLocaleString()}`}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            inv.status === 'paid'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : inv.status === 'partially_paid'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : inv.status === 'voided'
                              ? 'bg-zinc-100 text-zinc-600 line-through'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {inv.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Link
                          href="/invoices"
                          className="text-[11px] font-semibold text-[#2147FF] hover:underline"
                        >
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Col: Statutory Audit Activity & Integrity */}
        <div className="bg-white rounded-2xl p-6 border border-[#E8E5DD] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
            <div className="flex items-center gap-2 text-[#20242C]">
              <ShieldCheck className="w-5 h-5 text-[#00875A]" />
              <h3 className="text-sm font-bold">Statutory Audit Trail</h3>
            </div>
            <Link
              href="/team"
              className="text-xs font-bold text-[#2147FF] hover:underline flex items-center gap-0.5"
            >
              <span>Full Log</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {INITIAL_AUDIT_LOGS.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-1.5 hover:bg-[#F2EFE9] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-[#2147FF] bg-[#2147FF]/10 px-1.5 py-0.5 rounded">
                    {log.action}
                  </span>
                  <span className="font-mono text-[9px] text-[#697386]">
                    {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-[#20242C] font-medium line-clamp-2 leading-relaxed">
                  {log.summary}
                </p>
                <div className="flex items-center justify-between text-[10px] text-[#697386]">
                  <span>By: {log.actor_name}</span>
                  <span className="font-mono">{log.resource_id}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-[#00875A]/10 border border-[#00875A]/20 flex items-start gap-2.5 text-xs text-[#00875A]">
            <Lock className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Append-Only Integrity</span>
              <p className="text-[11px] text-[#00875A]/80 leading-relaxed mt-0.5">
                Every financial transaction, payment allocation, and void is cryptographically signed and non-repudiable.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Cross-Entity Lifecycle Timeline */}
      <UnifiedLifecycleTimeline events={timeline} />
    </div>
  );
}
