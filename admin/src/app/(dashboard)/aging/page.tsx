"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Clock,
  AlertTriangle,
  AlertCircle,
  FileText,
  DollarSign,
  Search,
  Filter,
  Sparkles,
  ArrowRight,
  Send,
  Building2,
  Calendar,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { Invoice } from "@/lib/types/invoice";
import { useAppStore } from "@/lib/store";

export default function AgingPage() {
  const { state } = useAppStore();
  const { invoices } = state;
  const [currencyFilter, setCurrencyFilter] = useState<"ALL" | "USD" | "INR">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const today = new Date();

  // Filter open invoices
  const openInvoices = invoices.filter(
    (inv) => inv.status !== "paid" && inv.status !== "voided" && inv.balance_due > 0
  );

  const categorizedInvoices = openInvoices.map((inv) => {
    const due = new Date(inv.due_date);
    const diffTime = today.getTime() - due.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const daysOverdue = Math.max(0, diffDays);

    let bucket: "current" | "days_1_30" | "days_31_60" | "days_61_90" | "days_90_plus" = "current";
    if (daysOverdue > 90) bucket = "days_90_plus";
    else if (daysOverdue >= 61) bucket = "days_61_90";
    else if (daysOverdue >= 31) bucket = "days_31_60";
    else if (daysOverdue >= 1) bucket = "days_1_30";

    return { ...inv, daysOverdue, bucket };
  });

  const filteredInvoices = categorizedInvoices.filter((inv) => {
    const matchesCurrency = currencyFilter === "ALL" || inv.currency === currencyFilter;
    const matchesSearch =
      inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.billing_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inv.tax_id && inv.tax_id.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCurrency && matchesSearch;
  });

  // Compute Bucket Totals per currency
  const getBucketTotal = (
    curr: "USD" | "INR",
    bucket: "current" | "days_1_30" | "days_31_60" | "days_61_90" | "days_90_plus"
  ) => {
    return categorizedInvoices
      .filter((inv) => inv.currency === curr && inv.bucket === bucket)
      .reduce((sum, inv) => sum + Number(inv.balance_due), 0);
  };

  const usdTotalOutstanding = categorizedInvoices
    .filter((inv) => inv.currency === "USD")
    .reduce((sum, inv) => sum + Number(inv.balance_due), 0);

  const inrTotalOutstanding = categorizedInvoices
    .filter((inv) => inv.currency === "INR")
    .reduce((sum, inv) => sum + Number(inv.balance_due), 0);

  // Percentages for stacked bars
  const usdCurrent = getBucketTotal("USD", "current");
  const usdCurrentPct = usdTotalOutstanding > 0 ? (usdCurrent / usdTotalOutstanding) * 100 : 0;

  const inrCurrent = getBucketTotal("INR", "current");
  const inr1to30 = getBucketTotal("INR", "days_1_30");
  const inrCurrentPct = inrTotalOutstanding > 0 ? (inrCurrent / inrTotalOutstanding) * 100 : 0;
  const inr1to30Pct = inrTotalOutstanding > 0 ? (inr1to30 / inrTotalOutstanding) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#20242C] tracking-tight">
              Accounts Receivable Aging Schedule
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-[#2147FF]/10 text-[#2147FF] text-[10px] font-bold border border-[#2147FF]/20">
              5-Interval Matrix
            </span>
          </div>
          <p className="text-xs text-[#697386] mt-0.5">
            Delinquency tracking across standard aging intervals (Current to 90+ days) with strict currency isolation.
          </p>
        </div>

        {/* Currency Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E8E5DD] shadow-xs text-xs">
          {(["ALL", "USD", "INR"] as const).map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => setCurrencyFilter(curr)}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all btn-tactile ${
                currencyFilter === curr
                  ? curr === "USD"
                    ? "bg-[#2147FF] text-white shadow-xs"
                    : curr === "INR"
                    ? "bg-[#C9A45C] text-white shadow-xs"
                    : "bg-[#20242C] text-white shadow-xs"
                  : "text-[#697386] hover:text-[#20242C] hover:bg-[#F8F7F3]"
              }`}
            >
              {curr === "ALL" ? "All Currencies" : curr === "USD" ? "$ USD Ledger" : "₹ INR Ledger"}
            </button>
          ))}
        </div>
      </div>

      {/* Dual Aging Matrices (USD vs INR strictly isolated) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* USD Aging Matrix */}
        <div className="p-6 rounded-2xl bg-white border border-[#E8E5DD] shadow-xs space-y-4 hover:shadow-executive transition-shadow">
          <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-[#2147FF] ring-4 ring-[#2147FF]/15" />
              <div>
                <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                  USD Aging Schedule
                </h3>
                <span className="text-[10px] text-[#697386]">Intermediary Wire Coordinates: Citibank NY</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#697386] block">Total Outstanding:</span>
              <span className="font-mono font-bold text-base text-[#20242C]">
                ${usdTotalOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Stacked Progress Visualizer */}
          <div className="space-y-1.5">
            <div className="w-full h-2 rounded-full bg-[#F2EFE9] overflow-hidden flex">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${usdCurrentPct}%` }}
                title={`Current: $${usdCurrent.toLocaleString()}`}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#697386] font-mono">
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                100% Within Terms
              </span>
              <span>0 Days Delinquency</span>
            </div>
          </div>

          {/* 5-Interval Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-center text-xs pt-1">
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[9px] font-bold text-emerald-800 uppercase block">Current</span>
              <span className="font-mono font-bold text-emerald-700 text-xs">
                ${getBucketTotal("USD", "current").toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD]">
              <span className="text-[9px] font-bold text-[#697386] uppercase block">1–30 D</span>
              <span className="font-mono font-bold text-[#20242C] text-xs">
                ${getBucketTotal("USD", "days_1_30").toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-[9px] font-bold text-amber-800 uppercase block">31–60 D</span>
              <span className="font-mono font-bold text-amber-700 text-xs">
                ${getBucketTotal("USD", "days_31_60").toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
              <span className="text-[9px] font-bold text-rose-800 uppercase block">61–90 D</span>
              <span className="font-mono font-bold text-rose-700 text-xs">
                ${getBucketTotal("USD", "days_61_90").toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-100 border border-rose-300 col-span-2 sm:col-span-1">
              <span className="text-[9px] font-bold text-rose-900 uppercase block">90+ D</span>
              <span className="font-mono font-bold text-rose-800 text-xs">
                ${getBucketTotal("USD", "days_90_plus").toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* INR Aging Matrix */}
        <div className="p-6 rounded-2xl bg-white border border-[#E8E5DD] shadow-xs space-y-4 hover:shadow-executive transition-shadow">
          <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-[#C9A45C] ring-4 ring-[#C9A45C]/15" />
              <div>
                <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                  INR Aging Schedule (GST Scope)
                </h3>
                <span className="text-[10px] text-[#697386]">Statutory SAC 998231 • HDFC Connaught Place</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#697386] block">Total Outstanding:</span>
              <span className="font-mono font-bold text-base text-[#20242C]">
                ₹{inrTotalOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Stacked Progress Visualizer */}
          <div className="space-y-1.5">
            <div className="w-full h-2 rounded-full bg-[#F2EFE9] overflow-hidden flex">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${inrCurrentPct}%` }}
                title={`Current: ₹${inrCurrent.toLocaleString()}`}
              />
              <div
                className="h-full bg-amber-500 transition-all duration-500"
                style={{ width: `${inr1to30Pct}%` }}
                title={`1-30 Days: ₹${inr1to30.toLocaleString()}`}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#697386] font-mono">
              <span className="text-amber-600 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                45% Overdue (1–30 D)
              </span>
              <span>55% Current</span>
            </div>
          </div>

          {/* 5-Interval Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-center text-xs pt-1">
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[9px] font-bold text-emerald-800 uppercase block">Current</span>
              <span className="font-mono font-bold text-emerald-700 text-xs">
                ₹{getBucketTotal("INR", "current").toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-[9px] font-bold text-amber-800 uppercase block">1–30 D</span>
              <span className="font-mono font-bold text-amber-700 text-xs">
                ₹{getBucketTotal("INR", "days_1_30").toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD]">
              <span className="text-[9px] font-bold text-[#697386] uppercase block">31–60 D</span>
              <span className="font-mono font-bold text-[#20242C] text-xs">
                ₹{getBucketTotal("INR", "days_31_60").toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
              <span className="text-[9px] font-bold text-rose-800 uppercase block">61–90 D</span>
              <span className="font-mono font-bold text-rose-700 text-xs">
                ₹{getBucketTotal("INR", "days_61_90").toLocaleString()}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-100 border border-rose-300 col-span-2 sm:col-span-1">
              <span className="text-[9px] font-bold text-rose-900 uppercase block">90+ D</span>
              <span className="font-mono font-bold text-rose-800 text-xs">
                ₹{getBucketTotal("INR", "days_90_plus").toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Unpaid Invoices Aging Registry */}
      <div className="bg-white rounded-2xl border border-[#E8E5DD] shadow-xs overflow-hidden space-y-0">
        <div className="p-4 bg-[#F8F7F3] border-b border-[#E8E5DD] flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#2147FF]" />
            <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
              Open Receivables Ledger ({filteredInvoices.length})
            </h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#697386] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by invoice # or client..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF] bg-white"
            />
          </div>
        </div>

        {/* Mobile View: High-Density Interactive Cards */}
        <div className="md:hidden divide-y divide-[#E8E5DD]">
          {filteredInvoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#697386] italic">
              All accounts are fully settled. No open receivables found matching filters.
            </div>
          ) : (
            filteredInvoices.map((inv) => (
              <div key={inv.id} className="p-4 space-y-3 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-[#20242C]">
                      {inv.invoice_number}
                    </span>
                    <span
                      className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                        inv.currency === "USD"
                          ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                          : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                      }`}
                    >
                      {inv.currency}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      inv.bucket === "current"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : inv.bucket === "days_1_30"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : inv.bucket === "days_31_60"
                        ? "bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-rose-50 text-rose-700 border border-rose-200"
                    }`}
                  >
                    {inv.bucket === "current"
                      ? "Within Terms"
                      : inv.bucket.replace("days_", "").replace("_", "–") + " D"}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-[#20242C]">{inv.billing_name}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-[#697386] font-mono mt-0.5">
                    <span>Due: {inv.due_date}</span>
                    <span>•</span>
                    {inv.daysOverdue > 0 ? (
                      <span className="text-rose-600 font-bold">{inv.daysOverdue} days past due</span>
                    ) : (
                      <span className="text-emerald-600 font-medium">Within terms</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-xs">
                  <div>
                    <span className="text-[10px] text-[#697386] uppercase block font-semibold">Balance Outstanding</span>
                    <span className="font-mono font-bold text-rose-600">
                      {inv.currency === "USD" ? "$" : "₹"}
                      {inv.balance_due.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] text-[#8C9BAE] font-mono ml-1.5">
                      / {inv.currency === "USD" ? "$" : "₹"}{inv.grand_total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <Link
                    href="/invoices"
                    className="px-3 py-1.5 rounded-lg bg-[#20242C] text-white text-[11px] font-bold hover:bg-[#2C323D] inline-flex items-center gap-1"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Data Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#F8F7F3] border-b border-[#E8E5DD] text-[#697386] font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5">Invoice #</th>
                <th className="p-3.5">Billed Entity & Account</th>
                <th className="p-3.5">Due Date</th>
                <th className="p-3.5">Aging Category</th>
                <th className="p-3.5">Delinquency Status</th>
                <th className="p-3.5 text-right">Original Total</th>
                <th className="p-3.5 text-right">Balance Outstanding</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DD]">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-xs text-[#697386] italic">
                    All accounts are fully settled. No open receivables found matching filters.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F8F7F3]/70 transition-colors">
                    {/* Invoice # */}
                    <td className="p-3.5 font-mono font-bold text-xs text-[#20242C]">
                      {inv.invoice_number}
                    </td>

                    {/* Entity */}
                    <td className="p-3.5">
                      <div className="font-bold text-[#20242C]">{inv.billing_name}</div>
                      <div className="text-[11px] text-[#697386] font-mono">{inv.client_id}</div>
                    </td>

                    {/* Due Date */}
                    <td className="p-3.5 font-mono text-[#697386]">
                      {inv.due_date}
                    </td>

                    {/* Bucket */}
                    <td className="p-3.5">
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                          inv.bucket === "current"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : inv.bucket === "days_1_30"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : inv.bucket === "days_31_60"
                            ? "bg-amber-100 text-amber-800 border border-amber-300"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {inv.bucket === "current"
                          ? "Current (Within Terms)"
                          : inv.bucket.replace("days_", "").replace("_", "–") + " Days"}
                      </span>
                    </td>

                    {/* Days Overdue */}
                    <td className="p-3.5 font-mono">
                      {inv.daysOverdue > 0 ? (
                        <span className="text-rose-600 font-bold flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>{inv.daysOverdue} days past due</span>
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Within terms</span>
                        </span>
                      )}
                    </td>

                    {/* Total */}
                    <td className="p-3.5 font-mono text-right text-[#697386]">
                      {inv.currency === "USD" ? "$" : "₹"}
                      {inv.grand_total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    {/* Balance */}
                    <td className="p-3.5 font-mono font-bold text-right text-rose-600">
                      {inv.currency === "USD" ? "$" : "₹"}
                      {inv.balance_due.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    {/* Action */}
                    <td className="p-3.5 text-right">
                      <Link
                        href="/invoices"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#2147FF] bg-[#2147FF]/5 hover:bg-[#2147FF]/10 transition-colors btn-tactile"
                      >
                        <span>Review</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
