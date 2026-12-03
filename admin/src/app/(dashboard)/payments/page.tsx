"use client";

import { useState } from "react";
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  DollarSign,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Clock,
  Layers,
  Download,
  Building2,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { Payment, PaymentStatus } from "@/lib/types/payment";
import { RecordPaymentModal } from "@/components/payments/record-payment-modal";
import { PaymentDetailDrawer } from "@/components/payments/payment-detail-drawer";
import { exportPaymentsCSV } from "@/lib/export/csv";
import { useAppStore } from "@/lib/store";

export default function PaymentsPage() {
  const { state, dispatch } = useAppStore();
  const { payments, clients, invoices } = state;

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState<"ALL" | "USD" | "INR">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PaymentStatus>("ALL");

  // Modals & Drawers
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  const selectedPayment = selectedPaymentId
    ? payments.find((p) => p.id === selectedPaymentId) || null
    : null;

  // Filtered Payments
  const filteredPayments = payments.filter((pay) => {
    const matchesCurrency =
      currencyFilter === "ALL" || pay.currency === currencyFilter;
    const matchesStatus = statusFilter === "ALL" || pay.status === statusFilter;
    const matchesSearch =
      !searchQuery ||
      pay.payment_reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (pay.client_name && pay.client_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (pay.bank_reference && pay.bank_reference.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCurrency && matchesStatus && matchesSearch;
  });

  // Calculate Metrics (strictly isolated)
  const usdCollected = payments
    .filter((p) => p.currency === "USD" && p.status !== "reversed")
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const inrCollected = payments
    .filter((p) => p.currency === "INR" && p.status !== "reversed")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const usdUnallocated = payments
    .filter((p) => p.currency === "USD" && p.status !== "reversed")
    .reduce((sum, p) => sum + Number(p.unallocated_amount), 0);
  const inrUnallocated = payments
    .filter((p) => p.currency === "INR" && p.status !== "reversed")
    .reduce((sum, p) => sum + Number(p.unallocated_amount), 0);

  // Handlers
  const handleSelectPayment = (pay: Payment) => {
    setSelectedPaymentId(pay.id);
    setIsDetailOpen(true);
  };

  const handleRecordPayment = (
    payData: Omit<Payment, "id" | "created_at" | "updated_at">,
    allocationsList: Array<{ invoice_id: string; amount: number }>
  ) => {
    dispatch({
      type: "PAYMENT_RECORD",
      payload: { payment: payData, allocations: allocationsList },
    });
    setIsRecordModalOpen(false);
  };

  const handleReversePayment = (paymentId: string, reason: string) => {
    dispatch({
      type: "PAYMENT_REVERSE",
      payload: { paymentId, reason },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Parallel Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* USD Collections */}
        <div className="bg-white rounded-2xl p-5 border border-[#E8E5DD] shadow-xs flex items-center justify-between hover:shadow-executive transition-shadow">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2147FF] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#2147FF]" />
              USD Collected
            </span>
            <div className="text-2xl font-bold font-mono text-[#20242C] tracking-tight mt-1">
              ${usdCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-[#697386] mt-0.5">Wire & ACH Settlements</div>
          </div>
          <div className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-[#EEF2FF] text-[#2147FF] font-bold border border-[#2147FF]/20">
            USD ($)
          </div>
        </div>

        {/* INR Collections */}
        <div className="bg-white rounded-2xl p-5 border border-[#E8E5DD] shadow-xs flex items-center justify-between hover:shadow-executive transition-shadow">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9A45C] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C9A45C]" />
              INR Collected
            </span>
            <div className="text-2xl font-bold font-mono text-[#20242C] tracking-tight mt-1">
              ₹{inrCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-[#697386] mt-0.5">NEFT, RTGS & Transfers</div>
          </div>
          <div className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-[#FBF7EE] text-[#C9A45C] font-bold border border-[#C9A45C]/30">
            INR (₹)
          </div>
        </div>

        {/* USD Unallocated Retainers */}
        <div className="bg-white rounded-2xl p-5 border border-[#E8E5DD] shadow-xs flex items-center justify-between hover:shadow-executive transition-shadow">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#697386]">
              USD Retainers (Credit)
            </span>
            <div className="text-2xl font-bold font-mono text-[#2147FF] tracking-tight mt-1">
              ${usdUnallocated.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-[#697386] mt-0.5">Available for Invoices</div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex items-center justify-center text-[#2147FF]">
            <Sparkles className="w-4 h-4 text-[#C9A45C]" />
          </div>
        </div>

        {/* INR Unallocated Retainers */}
        <div className="bg-white rounded-2xl p-5 border border-[#E8E5DD] shadow-xs flex items-center justify-between hover:shadow-executive transition-shadow">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#697386]">
              INR Retainers (Credit)
            </span>
            <div className="text-2xl font-bold font-mono text-[#C9A45C] tracking-tight mt-1">
              ₹{inrUnallocated.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-[#697386] mt-0.5">Available for Invoices</div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex items-center justify-center text-[#C9A45C]">
            <Sparkles className="w-4 h-4 text-[#C9A45C]" />
          </div>
        </div>
      </div>

      {/* Main Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#20242C] tracking-tight">Payment Allocation Console</h1>
            <span className="px-2 py-0.5 rounded-full bg-[#00875A]/10 text-[#00875A] text-[10px] font-bold border border-[#00875A]/20">
              FIFO Allocation Matrix
            </span>
          </div>
          <p className="text-xs text-[#697386] mt-0.5">
            Record bank wire settlements, allocate across open invoices, and maintain immutable reversal trails.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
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

          {/* Search */}
          <div className="relative flex-1 sm:flex-initial min-w-[140px]">
            <Search className="w-3.5 h-3.5 text-[#697386] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference, client, UTR..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#E8E5DD] bg-white focus:border-[#2147FF] focus:outline-hidden sm:w-56 shadow-xs"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Export CSV */}
            <button
              type="button"
              onClick={() => exportPaymentsCSV(filteredPayments)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8E5DD] bg-white hover:bg-[#F8F7F3] text-xs font-semibold text-[#20242C] shadow-xs btn-tactile transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#697386]" />
              <span>Export CSV</span>
            </button>

            {/* Record Payment Button */}
            <button
              type="button"
              onClick={() => setIsRecordModalOpen(true)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2147FF] hover:bg-[#1835CC] text-white text-xs font-bold shadow-blue-subtle btn-tactile transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Record Settlement</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Filter Chips Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: "ALL", label: "All Settlements", count: payments.length },
            { id: "completed", label: "Fully Allocated", count: payments.filter((p) => p.status === "completed").length },
            { id: "unallocated", label: "Retainer (Unallocated)", count: payments.filter((p) => p.status === "unallocated").length },
            { id: "partially_allocated", label: "Partially Allocated", count: payments.filter((p) => p.status === "partially_allocated").length },
            { id: "reversed", label: "Reversed / Voided", count: payments.filter((p) => p.status === "reversed").length },
          ] as const
        ).map((chip) => (
          <button
            key={chip.id}
            onClick={() => setStatusFilter(chip.id as "ALL" | PaymentStatus)}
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

      {/* Payments Table Registry & Mobile Card View */}
      <div className="bg-white rounded-2xl border border-[#E8E5DD] shadow-xs overflow-hidden">
        {/* Mobile View: High-Density Interactive Cards */}
        <div className="md:hidden divide-y divide-[#E8E5DD]">
          {filteredPayments.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#697386] italic">
              No matching payment receipts found.
            </div>
          ) : (
            filteredPayments.map((pay) => (
              <div
                key={pay.id}
                onClick={() => handleSelectPayment(pay)}
                className="p-4 space-y-3 bg-white hover:bg-[#F8F7F3] active:bg-[#F2EFE9] transition-colors cursor-pointer"
              >
                {/* Header: Ref + Status + Currency */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-[#20242C]">
                      {pay.payment_reference}
                    </span>
                    <span
                      className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                        pay.currency === "USD"
                          ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                          : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                      }`}
                    >
                      {pay.currency}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase inline-flex items-center gap-1 ${
                      pay.status === "completed"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : pay.status === "unallocated"
                        ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                        : pay.status === "reversed"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {pay.status === "completed" && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />}
                    {pay.status === "reversed" && <RotateCcw className="w-2.5 h-2.5 text-rose-500" />}
                    <span>{pay.status.replace("_", " ")}</span>
                  </span>
                </div>

                {/* Remitter & Method */}
                <div>
                  <h4 className="text-xs font-bold text-[#20242C]">{pay.client_name || "—"}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-[#697386] font-mono mt-0.5">
                    <span>{pay.payment_date}</span>
                    <span>•</span>
                    <span className="capitalize">{pay.payment_method.replace("_", " ")}</span>
                    {pay.bank_reference && (
                      <>
                        <span>•</span>
                        <span>UTR: {pay.bank_reference}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Amounts & Action */}
                <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-xs">
                  <div>
                    <span className="text-[10px] text-[#697386] uppercase block font-semibold">Amount Received</span>
                    <span className="font-mono font-bold text-[#20242C]">
                      {pay.currency === "USD" ? "$" : "₹"}
                      {pay.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                    {pay.unallocated_amount > 0 && (
                      <span className="text-[10px] text-[#2147FF] font-mono block">
                        Credit Retainer: {pay.currency === "USD" ? "$" : "₹"}{pay.unallocated_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPayment(pay);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#20242C] text-white text-[11px] font-bold hover:bg-[#2C323D] inline-flex items-center gap-1"
                  >
                    <span>Inspect</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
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
                <th className="p-3.5">Payment Ref & UTR</th>
                <th className="p-3.5">Client / Remitter</th>
                <th className="p-3.5">Method & Date</th>
                <th className="p-3.5">Currency</th>
                <th className="p-3.5 text-right">Amount Received</th>
                <th className="p-3.5 text-right">Allocated</th>
                <th className="p-3.5 text-right">Unallocated Retainer</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DD]">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-xs text-[#697386] italic">
                    No matching payment receipts found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((pay) => (
                  <tr
                    key={pay.id}
                    onClick={() => handleSelectPayment(pay)}
                    className="hover:bg-[#F8F7F3]/70 cursor-pointer transition-colors group"
                  >
                    {/* Reference */}
                    <td className="p-3.5">
                      <span className="font-mono font-bold text-xs text-[#20242C] group-hover:text-[#2147FF] transition-colors">
                        {pay.payment_reference}
                      </span>
                      {pay.bank_reference && (
                        <div className="text-[10px] text-[#697386] font-mono truncate max-w-[140px]">
                          UTR: {pay.bank_reference}
                        </div>
                      )}
                    </td>

                    {/* Client */}
                    <td className="p-3.5">
                      <div className="font-bold text-[#20242C]">{pay.client_name || "—"}</div>
                    </td>

                    {/* Method & Date */}
                    <td className="p-3.5">
                      <div className="text-[#20242C] font-semibold capitalize">
                        {pay.payment_method.replace("_", " ")}
                      </div>
                      <div className="text-[11px] text-[#697386] font-mono">{pay.payment_date}</div>
                    </td>

                    {/* Currency */}
                    <td className="p-3.5">
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          pay.currency === "USD"
                            ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                            : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                        }`}
                      >
                        {pay.currency}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="p-3.5 font-mono font-bold text-right text-[#20242C]">
                      {pay.currency === "USD" ? "$" : "₹"}
                      {pay.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    {/* Allocated */}
                    <td className="p-3.5 font-mono text-right text-emerald-600 font-semibold">
                      {pay.currency === "USD" ? "$" : "₹"}
                      {pay.allocated_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    {/* Unallocated */}
                    <td className="p-3.5 font-mono font-bold text-right">
                      <span className={pay.unallocated_amount > 0 ? "text-[#2147FF]" : "text-[#697386]"}>
                        {pay.currency === "USD" ? "$" : "₹"}
                        {pay.unallocated_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="p-3.5">
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase inline-flex items-center gap-1 ${
                          pay.status === "completed"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : pay.status === "unallocated"
                            ? "bg-[#EEF2FF] text-[#2147FF] border border-[#2147FF]/20"
                            : pay.status === "reversed"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {pay.status === "completed" && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                        {pay.status === "reversed" && <RotateCcw className="w-3 h-3 text-rose-500" />}
                        <span>{pay.status.replace("_", " ")}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPayment(pay);
                        }}
                        className="px-3 py-1 rounded-lg text-xs font-bold text-[#2147FF] bg-[#2147FF]/5 hover:bg-[#2147FF]/10 transition-colors btn-tactile"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Detail Drawer */}
      <PaymentDetailDrawer
        payment={selectedPayment}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onReversePayment={handleReversePayment}
      />

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        clients={clients}
        invoices={invoices}
        payments={payments}
        onRecordPayment={handleRecordPayment}
      />
    </div>
  );
}
