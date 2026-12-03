"use client";

import { useState } from "react";
import {
  FileText,
  Plus,
  Search,
  Filter,
  DollarSign,
  Printer,
  Sparkles,
  AlertCircle,
  Clock,
  CheckCircle2,
  Ban,
  ArrowUpRight,
  Download,
  ChevronRight,
} from "lucide-react";
import { Invoice, InvoiceStatus } from "@/lib/types/invoice";
import { CreateInvoiceModal } from "@/components/invoices/create-invoice-modal";
import { InvoiceDetailDrawer } from "@/components/invoices/invoice-detail-drawer";
import { InvoicePrintModal } from "@/components/invoices/invoice-print-modal";
import { exportInvoicesCSV } from "@/lib/export/csv";
import { useAppStore } from "@/lib/store";

export default function InvoicesPage() {
  const { state, dispatch } = useAppStore();
  const { invoices, clients } = state;

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState<"ALL" | "USD" | "INR">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | InvoiceStatus>("ALL");

  // Modals & Drawers
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const selectedInvoice = selectedInvoiceId
    ? invoices.find((i) => i.id === selectedInvoiceId) || null
    : null;

  // Filtered invoices
  const filteredInvoices = invoices.filter((inv) => {
    const matchesCurrency =
      currencyFilter === "ALL" || inv.currency === currencyFilter;
    const matchesStatus = statusFilter === "ALL" || inv.status === statusFilter;
    const matchesSearch =
      !searchQuery ||
      inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.billing_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inv.tax_id && inv.tax_id.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCurrency && matchesStatus && matchesSearch;
  });

  // Calculate Metrics (strictly isolated by currency)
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

  // Handlers
  const handleSelectInvoice = (inv: Invoice) => {
    setSelectedInvoiceId(inv.id);
    setIsDetailOpen(true);
  };

  const handleOpenPrint = (inv: Invoice) => {
    setPrintInvoice(inv);
    setIsPrintModalOpen(true);
  };

  const handleCreateInvoice = (
    invData: Omit<Invoice, "id" | "created_at" | "updated_at">
  ) => {
    dispatch({
      type: "INVOICE_ADD",
      payload: invData,
    });
    setIsCreateModalOpen(false);
  };

  const handleUpdateStatus = (
    invoiceId: string,
    newStatus: InvoiceStatus,
    voidReason?: string
  ) => {
    dispatch({
      type: "INVOICE_UPDATE_STATUS",
      payload: { invoiceId, status: newStatus, voidReason },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Dual-Ledger Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* USD Ledger Summary */}
        <div className="p-5 rounded-2xl bg-white border border-[#E8E5DD] shadow-xs space-y-3 hover:shadow-executive transition-shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2147FF] ring-4 ring-[#2147FF]/15" />
              <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                USD Billing Ledger
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#EEF2FF] text-[#2147FF] font-bold border border-[#2147FF]/20">
              USD ($)
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1 text-xs">
            <div>
              <span className="text-[10px] text-[#697386] uppercase font-bold block">Billed</span>
              <div className="text-base font-bold font-mono text-[#20242C]">
                ${usdBilled.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-[#697386] uppercase font-bold block">Collected</span>
              <div className="text-base font-bold font-mono text-emerald-600">
                ${usdCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-[#697386] uppercase font-bold block">Outstanding</span>
              <div className="text-base font-bold font-mono text-[#2147FF]">
                ${usdOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        </div>

        {/* INR Ledger Summary */}
        <div className="p-5 rounded-2xl bg-white border border-[#E8E5DD] shadow-xs space-y-3 hover:shadow-executive transition-shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C9A45C] ring-4 ring-[#C9A45C]/15" />
              <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                INR Billing Ledger (GST Enforced)
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#FBF7EE] text-[#C9A45C] font-bold border border-[#C9A45C]/30">
              INR (₹)
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1 text-xs">
            <div>
              <span className="text-[10px] text-[#697386] uppercase font-bold block">Billed</span>
              <div className="text-base font-bold font-mono text-[#20242C]">
                ₹{inrBilled.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-[#697386] uppercase font-bold block">Collected</span>
              <div className="text-base font-bold font-mono text-emerald-600">
                ₹{inrCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-[#697386] uppercase font-bold block">Outstanding</span>
              <div className="text-base font-bold font-mono text-amber-600">
                ₹{inrOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#20242C] tracking-tight">Invoicing Console</h1>
            <span className="px-2 py-0.5 rounded-full bg-[#00875A]/10 text-[#00875A] text-[10px] font-bold border border-[#00875A]/20">
              Dual-Currency Sequence
            </span>
          </div>
          <p className="text-xs text-[#697386] mt-0.5">
            Sequential invoice generation, GST 18% breakdowns, print-ready PDF formats, and formal audit void controls.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Currency Filter Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E8E5DD] text-xs shadow-xs">
            {(["ALL", "USD", "INR"] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrencyFilter(curr)}
                className={`px-3 py-1 rounded-lg font-bold text-xs transition-all btn-tactile ${
                  currencyFilter === curr
                    ? curr === "USD"
                      ? "bg-[#2147FF] text-white shadow-xs"
                      : curr === "INR"
                      ? "bg-[#C9A45C] text-white shadow-xs"
                      : "bg-[#20242C] text-white shadow-xs"
                    : "text-[#697386] hover:text-[#20242C]"
                }`}
              >
                {curr === "ALL" ? "All" : curr === "USD" ? "$ USD" : "₹ INR"}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative flex-1 sm:flex-initial min-w-[140px]">
            <Search className="w-3.5 h-3.5 text-[#697386] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search invoice #, recipient..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#E8E5DD] bg-white focus:border-[#2147FF] focus:outline-hidden sm:w-56 shadow-xs"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Export CSV */}
            <button
              type="button"
              onClick={() => exportInvoicesCSV(filteredInvoices)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8E5DD] bg-white hover:bg-[#F8F7F3] text-xs font-semibold text-[#20242C] shadow-xs btn-tactile transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#697386]" />
              <span>Export CSV</span>
            </button>

            {/* Create Invoice Button */}
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2147FF] hover:bg-[#1835CC] text-white text-xs font-bold shadow-blue-subtle btn-tactile transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Invoice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Filter Chips Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: "ALL", label: "All Invoices", count: invoices.length },
            { id: "draft", label: "Drafts", count: invoices.filter((i) => i.status === "draft").length },
            { id: "issued", label: "Issued", count: invoices.filter((i) => i.status === "issued").length },
            { id: "partially_paid", label: "Partially Paid", count: invoices.filter((i) => i.status === "partially_paid").length },
            { id: "paid", label: "Fully Paid", count: invoices.filter((i) => i.status === "paid").length },
            { id: "voided", label: "Voided", count: invoices.filter((i) => i.status === "voided").length },
          ] as const
        ).map((chip) => (
          <button
            key={chip.id}
            onClick={() => setStatusFilter(chip.id as "ALL" | InvoiceStatus)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap btn-tactile ${
              statusFilter === chip.id
                ? "bg-[#20242C] text-white shadow-xs"
                : "bg-white border border-[#E8E5DD] text-[#697386] hover:bg-[#F8F7F3] hover:text-[#20242C]"
            }`}
          >
            <span>{chip.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                statusFilter === chip.id ? "bg-white/20 text-white" : "bg-[#F2EFE9] text-[#697386]"
              }`}
            >
              {chip.count}
            </span>
          </button>
        ))}
      </div>

      {/* Invoices Table Registry & Mobile Card View */}
      <div className="bg-white rounded-2xl border border-[#E8E5DD] shadow-xs overflow-hidden">
        {/* Mobile View: High-Density Interactive Cards */}
        <div className="md:hidden divide-y divide-[#E8E5DD]">
          {filteredInvoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#697386] italic">
              No matching invoices found.
            </div>
          ) : (
            filteredInvoices.map((inv) => (
              <div
                key={inv.id}
                onClick={() => handleSelectInvoice(inv)}
                className="p-4 space-y-3 bg-white hover:bg-[#F8F7F3] active:bg-[#F2EFE9] transition-colors cursor-pointer"
              >
                {/* Header: Invoice # + Status + Currency */}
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
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase inline-flex items-center gap-1 ${
                      inv.status === "paid"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : inv.status === "issued"
                        ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                        : inv.status === "partially_paid"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : inv.status === "voided"
                        ? "bg-rose-50 text-rose-700 border border-rose-200 line-through"
                        : "bg-[#F8F7F3] text-[#697386] border border-[#E8E5DD]"
                    }`}
                  >
                    {inv.status === "paid" && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />}
                    {inv.status === "voided" && <Ban className="w-2.5 h-2.5 text-rose-500" />}
                    <span>{inv.status.replace("_", " ")}</span>
                  </span>
                </div>

                {/* Entity & Tax ID */}
                <div>
                  <h4 className="text-xs font-bold text-[#20242C]">{inv.billing_name}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-[#697386] font-mono mt-0.5">
                    <span>Due: {inv.due_date}</span>
                    <span>•</span>
                    <span>{inv.payment_terms}</span>
                  </div>
                </div>

                {/* Financial Summary & Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-xs">
                  <div>
                    <span className="text-[10px] text-[#697386] uppercase block font-semibold">Balance Due</span>
                    <span className={`font-mono font-bold ${inv.balance_due > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                      {inv.currency === "USD" ? "$" : "₹"}
                      {inv.balance_due.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] text-[#8C9BAE] font-mono ml-1.5">
                      / {inv.currency === "USD" ? "$" : "₹"}{inv.grand_total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleOpenPrint(inv)}
                      className="px-2.5 py-1 rounded-lg border border-[#E8E5DD] bg-white text-[#20242C] text-[11px] font-semibold hover:bg-[#F8F7F3] inline-flex items-center gap-1"
                    >
                      <Printer className="w-3 h-3 text-[#C9A45C]" />
                      <span>Print</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectInvoice(inv)}
                      className="px-2.5 py-1 rounded-lg bg-[#20242C] text-white text-[11px] font-bold hover:bg-[#2C323D] inline-flex items-center gap-1"
                    >
                      <span>Details</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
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
                <th className="p-3.5">Issue & Due Date</th>
                <th className="p-3.5">Currency</th>
                <th className="p-3.5 text-right">Grand Total</th>
                <th className="p-3.5 text-right">Balance Due</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DD]">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-xs text-[#697386] italic">
                    No matching invoices found.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => handleSelectInvoice(inv)}
                    className="hover:bg-[#F8F7F3]/70 cursor-pointer transition-colors group"
                  >
                    {/* Invoice Number */}
                    <td className="p-3.5">
                      <span className="font-mono font-bold text-xs text-[#20242C] group-hover:text-[#2147FF] transition-colors">
                        {inv.invoice_number}
                      </span>
                      <div className="text-[10px] text-[#697386] font-mono">
                        {inv.payment_terms}
                      </div>
                    </td>

                    {/* Billed Entity */}
                    <td className="p-3.5">
                      <div className="font-bold text-[#20242C]">{inv.billing_name}</div>
                      {inv.tax_id && (
                        <div className="text-[10px] font-mono text-[#697386]">{inv.tax_id}</div>
                      )}
                    </td>

                    {/* Dates */}
                    <td className="p-3.5">
                      <div className="text-[#20242C] font-mono">{inv.issue_date}</div>
                      <div className="text-[11px] text-[#697386] font-mono">Due: {inv.due_date}</div>
                    </td>

                    {/* Currency */}
                    <td className="p-3.5">
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          inv.currency === "USD"
                            ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                            : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                        }`}
                      >
                        {inv.currency}
                      </span>
                    </td>

                    {/* Grand Total */}
                    <td className="p-3.5 font-mono font-bold text-right text-[#20242C]">
                      {inv.currency === "USD" ? "$" : "₹"}
                      {inv.grand_total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    {/* Balance Due */}
                    <td className="p-3.5 font-mono font-bold text-right">
                      <span className={inv.balance_due > 0 ? "text-rose-600" : "text-emerald-600"}>
                        {inv.currency === "USD" ? "$" : "₹"}
                        {inv.balance_due.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="p-3.5">
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase inline-flex items-center gap-1 ${
                          inv.status === "paid"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : inv.status === "issued"
                            ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                            : inv.status === "partially_paid"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : inv.status === "voided"
                            ? "bg-rose-50 text-rose-700 border border-rose-200 line-through"
                            : "bg-[#F8F7F3] text-[#697386] border border-[#E8E5DD]"
                        }`}
                      >
                        {inv.status === "paid" && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                        {inv.status === "voided" && <Ban className="w-3 h-3 text-rose-500" />}
                        <span>{inv.status.replace("_", " ")}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenPrint(inv);
                          }}
                          className="p-1.5 rounded-lg text-[#697386] hover:text-[#20242C] hover:bg-[#F8F7F3] transition-colors"
                          title="Print / Save PDF"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#C9A45C]" />
                        </button>
                        <button
                          type="button"
                          className="p-1.5 rounded-lg text-[#697386] hover:text-[#20242C] hover:bg-[#F8F7F3] transition-colors"
                          title="View Invoice Detail"
                        >
                          <ChevronRight className="w-4 h-4 text-[#697386] group-hover:text-[#2147FF] transition-colors" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Drawer */}
      <InvoiceDetailDrawer
        invoice={selectedInvoice}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdateStatus={handleUpdateStatus}
        onOpenPrint={(inv) => {
          setIsDetailOpen(false);
          handleOpenPrint(inv);
        }}
      />

      {/* Printable Invoice PDF Modal */}
      <InvoicePrintModal
        invoice={printInvoice}
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
      />

      {/* Create Invoice Modal */}
      <CreateInvoiceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        clients={clients}
        invoices={invoices}
        onCreateInvoice={handleCreateInvoice}
      />
    </div>
  );
}
