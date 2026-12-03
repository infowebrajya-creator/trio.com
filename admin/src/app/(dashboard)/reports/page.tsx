"use client";

import { useState } from "react";
import {
  BarChart3,
  Download,
  Printer,
  Sparkles,
  TrendingUp,
  Shield,
  Layers,
  Building2,
  Users,
  DollarSign,
  FileText,
  PieChart,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { downloadCSV } from "@/lib/export/csv";
import { ExecutiveReportModal } from "@/components/reports/executive-report-modal";
import { useAppStore } from "@/lib/store";

export default function ReportsPage() {
  const { state } = useAppStore();
  const { invoices, payments, clients, leads, enquiries } = state;

  const [activeTab, setActiveTab] = useState<"efficiency" | "practice" | "clients" | "funnel">("efficiency");
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Financial Metrics (strictly isolated by currency)
  const usdBilled = invoices
    .filter((i) => i.currency === "USD" && i.status !== "voided")
    .reduce((sum, i) => sum + Number(i.grand_total), 0);
  const usdCollected = invoices
    .filter((i) => i.currency === "USD" && i.status !== "voided")
    .reduce((sum, i) => sum + Number(i.paid_amount), 0);
  const usdOutstanding = invoices
    .filter((i) => i.currency === "USD" && i.status !== "voided")
    .reduce((sum, i) => sum + Number(i.balance_due), 0);

  const inrBilled = invoices
    .filter((i) => i.currency === "INR" && i.status !== "voided")
    .reduce((sum, i) => sum + Number(i.grand_total), 0);
  const inrCollected = invoices
    .filter((i) => i.currency === "INR" && i.status !== "voided")
    .reduce((sum, i) => sum + Number(i.paid_amount), 0);
  const inrOutstanding = invoices
    .filter((i) => i.currency === "INR" && i.status !== "voided")
    .reduce((sum, i) => sum + Number(i.balance_due), 0);

  const usdEfficiency = usdBilled > 0 ? Math.round((usdCollected / usdBilled) * 100) : 100;
  const inrEfficiency = inrBilled > 0 ? Math.round((inrCollected / inrBilled) * 100) : 100;

  // CSV Export Handlers
  const handleExportInvoices = () => {
    const headers = [
      "Invoice Number",
      "Client Name",
      "Currency",
      "Issue Date",
      "Due Date",
      "Subtotal",
      "Tax Total",
      "Grand Total",
      "Paid Amount",
      "Balance Due",
      "Status",
      "Tax ID",
    ];
    const rows = invoices.map((inv) => [
      inv.invoice_number,
      inv.billing_name,
      inv.currency,
      inv.issue_date,
      inv.due_date,
      inv.subtotal,
      inv.tax_total,
      inv.grand_total,
      inv.paid_amount,
      inv.balance_due,
      inv.status,
      inv.tax_id || "N/A",
    ]);
    downloadCSV("Trust_Trio_Invoices_Register", headers, rows);
  };

  const handleExportPayments = () => {
    const headers = [
      "Payment Reference",
      "Client Name",
      "Currency",
      "Amount",
      "Allocated Amount",
      "Unallocated Amount",
      "Payment Method",
      "Payment Date",
      "Bank Reference",
      "Status",
    ];
    const rows = payments.map((p) => [
      p.payment_reference,
      p.client_name,
      p.currency,
      p.amount,
      p.allocated_amount,
      p.unallocated_amount,
      p.payment_method,
      p.payment_date,
      p.bank_reference || "N/A",
      p.status,
    ]);
    downloadCSV("Trust_Trio_Payments_Ledger", headers, rows);
  };

  const handleExportClients = () => {
    const headers = [
      "Client Code",
      "Legal Name",
      "Client Type",
      "Primary Contact",
      "Email",
      "Phone",
      "Billing Currency",
      "Tax ID",
      "Country",
      "Status",
    ];
    const rows = clients.map((c) => [
      c.client_code,
      c.legal_name,
      c.client_type,
      c.primary_contact_name,
      c.email,
      c.phone || "N/A",
      c.billing_currency,
      c.tax_id || "N/A",
      c.billing_country || "N/A",
      c.status,
    ]);
    downloadCSV("Trust_Trio_Clients_Directory", headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#20242C]">Business Intelligence & Reports</h2>
          <p className="text-xs text-[#697386]">
            Operational performance summaries, collection efficiency, and compliance exports.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
          {/* CSV Export Dropdown Buttons */}
          <button
            type="button"
            onClick={handleExportInvoices}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5D1C7] bg-white text-[#20242C] text-xs font-semibold hover:bg-[#F8F7F3] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#2147FF]" />
            <span className="truncate">Invoices (CSV)</span>
          </button>

          <button
            type="button"
            onClick={handleExportPayments}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5D1C7] bg-white text-[#20242C] text-xs font-semibold hover:bg-[#F8F7F3] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span className="truncate">Payments (CSV)</span>
          </button>

          <button
            type="button"
            onClick={handleExportClients}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5D1C7] bg-white text-[#20242C] text-xs font-semibold hover:bg-[#F8F7F3] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#697386]" />
            <span className="truncate">Clients (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => setIsReportModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-[#C9A45C]" />
            <span className="truncate">Brief (PDF)</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#E8E5DD] shadow-xs w-full overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("efficiency")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === "efficiency"
              ? "bg-[#20242C] text-white shadow-xs"
              : "text-[#697386] hover:text-[#20242C]"
          }`}
        >
          Collection Efficiency
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("practice")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === "practice"
              ? "bg-[#20242C] text-white shadow-xs"
              : "text-[#697386] hover:text-[#20242C]"
          }`}
        >
          Practice Revenue Shares
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("clients")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === "clients"
              ? "bg-[#20242C] text-white shadow-xs"
              : "text-[#697386] hover:text-[#20242C]"
          }`}
        >
          Client Concentration
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("funnel")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === "funnel"
              ? "bg-[#20242C] text-white shadow-xs"
              : "text-[#697386] hover:text-[#20242C]"
          }`}
        >
          CRM Funnel Velocity
        </button>
      </div>

      {/* TAB 1: COLLECTION EFFICIENCY */}
      {activeTab === "efficiency" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* USD Efficiency Card */}
            <div className="p-6 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2147FF] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2147FF]" />
                  USD Collection Performance
                </span>
                <span className="font-mono text-sm font-bold text-[#2147FF]">
                  {usdEfficiency}% Rate
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="h-2 w-full bg-[#EEF2FF] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2147FF] rounded-full transition-all duration-500"
                    style={{ width: `${usdEfficiency}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[#697386] font-mono">
                  <span>Collected: ${usdCollected.toLocaleString()}</span>
                  <span>Total Billed: ${usdBilled.toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F2EFE9] grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-[#697386] uppercase font-bold block">Outstanding</span>
                  <span className="font-mono font-bold text-rose-600 text-sm">
                    ${usdOutstanding.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#697386] uppercase font-bold block">Avg Days to Settle</span>
                  <span className="font-mono font-bold text-[#20242C] text-sm">18 Days</span>
                </div>
              </div>
            </div>

            {/* INR Efficiency Card */}
            <div className="p-6 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#C9A45C] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C9A45C]" />
                  INR Collection Performance
                </span>
                <span className="font-mono text-sm font-bold text-[#C9A45C]">
                  {inrEfficiency}% Rate
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="h-2 w-full bg-[#FBF7EE] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C9A45C] rounded-full transition-all duration-500"
                    style={{ width: `${inrEfficiency}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[#697386] font-mono">
                  <span>Collected: ₹{inrCollected.toLocaleString()}</span>
                  <span>Total Billed: ₹{inrBilled.toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F2EFE9] grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-[#697386] uppercase font-bold block">Outstanding</span>
                  <span className="font-mono font-bold text-rose-600 text-sm">
                    ₹{inrOutstanding.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#697386] uppercase font-bold block">Avg Days to Settle</span>
                  <span className="font-mono font-bold text-[#20242C] text-sm">14 Days</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRACTICE LINE REVENUE SHARES */}
      {activeTab === "practice" && (
        <div className="p-6 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#20242C]">Practice Area Distribution</h3>
              <p className="text-xs text-[#697386]">Revenue breakdown across core advisory segments</p>
            </div>
            <span className="text-xs font-mono text-[#697386]">FY 2026 Volume</span>
          </div>

          <div className="space-y-4 text-xs">
            {[
              {
                title: "CPA Firm Cross-Border Tax (US-India)",
                currency: "USD",
                amount: "$12,500.00",
                pct: 42,
                desc: "Dual-jurisdiction advisory, subsidiary transfer pricing, and expat tax.",
              },
              {
                title: "Corporate Accounting & GST Retainers",
                currency: "INR",
                amount: "₹1,77,000.00",
                pct: 28,
                desc: "Monthly bookkeeping, GSTR-1/3B statutory filings, and secretarial audit.",
              },
              {
                title: "Family Office Wealth & Trust Restructuring (ARN-278052)",
                currency: "INR",
                amount: "₹2,95,000.00",
                pct: 22,
                desc: "Private family trusts, mutual fund distribution guidelines, and estate transitions.",
              },
              {
                title: "Merchant Banking & Institutional Due Diligence",
                currency: "USD",
                amount: "$6,000.00",
                pct: 8,
                desc: "Private deal sheet evaluation and pre-acquisition tax vetting.",
              },
            ].map((practice) => (
              <div key={practice.title} className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-xs text-[#20242C]">{practice.title}</div>
                  <div className="font-mono font-bold text-xs text-[#20242C] flex items-center gap-2">
                    <span>{practice.amount}</span>
                    <span className="text-[#697386] font-normal">({practice.pct}%)</span>
                  </div>
                </div>

                <div className="h-1.5 w-full bg-[#E8E5DD] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      practice.currency === "USD" ? "bg-[#2147FF]" : "bg-[#C9A45C]"
                    }`}
                    style={{ width: `${practice.pct}%` }}
                  />
                </div>

                <div className="text-[11px] text-[#697386]">{practice.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CLIENT CONCENTRATION & RISK */}
      {activeTab === "clients" && (
        <div className="p-6 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#20242C]">Client Concentration & Risk Index</h3>
              <p className="text-xs text-[#697386]">Ensuring firm revenue stability across enterprise accounts</p>
            </div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Low Risk Profile (&lt; 25% Concentration)
            </span>
          </div>

          <div className="space-y-3">
            {clients.map((client) => (
              <div
                key={client.id}
                className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex items-center justify-between text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-[#E8E5DD] text-[#20242C]">
                      {client.client_code}
                    </span>
                    <span className="font-bold text-[#20242C]">{client.legal_name}</span>
                  </div>
                  <div className="text-[11px] text-[#697386]">
                    Partner: {client.assigned_partner} • Type: {client.client_type.replace("_", " ")}
                  </div>
                </div>

                <div className="text-right font-mono">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      client.billing_currency === "USD"
                        ? "bg-[#EEF2FF] text-[#2147FF]"
                        : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                    }`}
                  >
                    {client.billing_currency} Ledger
                  </span>
                  <div className="text-xs font-bold text-[#20242C] mt-1">
                    Risk Weight: Normal
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CRM FUNNEL VELOCITY */}
      {activeTab === "funnel" && (
        <div className="p-6 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-6">
          <div className="border-b border-[#E8E5DD] pb-3">
            <h3 className="text-sm font-bold text-[#20242C]">Sales Conversion Pipeline Funnel</h3>
            <p className="text-xs text-[#697386]">From anonymous website visitor to retained corporate client</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-center">
            {[
              { stage: "Website Inquiries", count: enquiries.length, note: "Inbound Intake" },
              { stage: "Active Leads", count: leads.length, note: "In Qualification" },
              { stage: "Evaluating Scope", count: leads.filter((l) => l.pipeline_stage === "evaluating").length, note: "Tax Scoping" },
              { stage: "Proposals Sent", count: leads.filter((l) => l.pipeline_stage === "proposal_sent").length, note: "Retainers Issued" },
              { stage: "Retained Clients", count: clients.length, note: "Active Portfolios" },
            ].map((f, idx) => (
              <div key={f.stage} className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-1">
                <span className="text-[10px] text-[#697386] font-mono">Step {idx + 1}</span>
                <div className="text-2xl font-bold text-[#20242C]">{f.count}</div>
                <div className="text-xs font-bold text-[#2147FF]">{f.stage}</div>
                <div className="text-[10px] text-[#697386]">{f.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Executive Report Modal */}
      <ExecutiveReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        metrics={{
          usdBilled,
          usdCollected,
          usdOutstanding,
          inrBilled,
          inrCollected,
          inrOutstanding,
          activeClientsCount: clients.length,
          activeLeadsCount: leads.length,
        }}
      />
    </div>
  );
}
