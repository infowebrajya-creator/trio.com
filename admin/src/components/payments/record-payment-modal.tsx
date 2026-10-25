"use client";

import { useState } from "react";
import { X, CreditCard, Sparkles, Building2, CheckCircle2, DollarSign } from "lucide-react";
import { Client } from "@/lib/types/client";
import { Invoice } from "@/lib/types/invoice";
import { Payment, PaymentMethod, InvoiceAllocation } from "@/lib/types/payment";

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  invoices: Invoice[];
  payments: Payment[];
  onRecordPayment: (
    payment: Omit<Payment, "id" | "created_at" | "updated_at">,
    allocations: Array<{ invoice_id: string; amount: number }>
  ) => void;
}

export function RecordPaymentModal({
  isOpen,
  onClose,
  clients,
  invoices,
  payments,
  onRecordPayment,
}: RecordPaymentModalProps) {
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id || "");
  const selectedClient = clients.find((c) => c.id === selectedClientId) || clients[0];

  const currency = selectedClient?.billing_currency || "USD";
  const [amountStr, setAmountStr] = useState("5000");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    currency === "USD" ? "wire_transfer" : "neft_rtgs"
  );
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [bankReference, setBankReference] = useState("");
  const [notes, setNotes] = useState("");

  // Find all open invoices for this client of the same currency
  const openInvoices = invoices.filter(
    (inv) =>
      inv.client_id === selectedClientId &&
      inv.currency === currency &&
      inv.status !== "voided" &&
      inv.status !== "paid" &&
      inv.balance_due > 0
  );

  // Allocation state per invoice
  const [allocationsMap, setAllocationsMap] = useState<Record<string, number>>({});

  if (!isOpen || !selectedClient) return null;

  const totalAmount = parseFloat(amountStr) || 0;
  const totalAllocated = Object.values(allocationsMap).reduce((sum, val) => sum + (val || 0), 0);
  const unallocatedAmount = Math.max(0, totalAmount - totalAllocated);

  const handleAllocationChange = (invoiceId: string, val: string, maxBalance: number) => {
    const num = parseFloat(val) || 0;
    const clamped = Math.min(Math.max(0, num), maxBalance);
    setAllocationsMap((prev) => ({
      ...prev,
      [invoiceId]: clamped,
    }));
  };

  const handleAutoAllocate = () => {
    let remaining = totalAmount;
    const newMap: Record<string, number> = {};

    for (const inv of openInvoices) {
      if (remaining <= 0) break;
      const alloc = Math.min(remaining, inv.balance_due);
      newMap[inv.id] = alloc;
      remaining -= alloc;
    }

    setAllocationsMap(newMap);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalAmount <= 0) return;

    // Generate sequential reference: PAY-{USD|INR}-2026-00X
    const currencyPayments = payments.filter((p) => p.currency === currency);
    const nextSeq = String(currencyPayments.length + 1).padStart(3, "0");
    const paymentReference = `PAY-${currency}-2026-${nextSeq}`;

    const allocationsList: Array<{ invoice_id: string; amount: number }> = [];
    Object.entries(allocationsMap).forEach(([invoiceId, amount]) => {
      if (amount > 0) {
        allocationsList.push({ invoice_id: invoiceId, amount });
      }
    });

    const status =
      totalAllocated === 0
        ? "unallocated"
        : unallocatedAmount > 0
        ? "partially_allocated"
        : "completed";

    onRecordPayment(
      {
        client_id: selectedClient.id,
        client_name: selectedClient.legal_name,
        payment_reference: paymentReference,
        currency,
        amount: totalAmount,
        allocated_amount: totalAllocated,
        unallocated_amount: unallocatedAmount,
        payment_method: paymentMethod,
        payment_date: paymentDate,
        status,
        source_type: "manual_recording",
        bank_reference: bankReference || null,
        notes: notes || null,
      },
      allocationsList
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#E8E5DD] overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#20242C] text-white p-5 border-b border-[#2C323D] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2147FF] flex items-center justify-center text-white">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Record Settlement Payment</h3>
              <p className="text-[11px] text-[#D5D1C7]">
                Multi-Invoice Allocation Console • {currency} Ledger
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Client Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD]">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-[#20242C] block">
                Payer Client Account *
              </label>
              <select
                value={selectedClientId}
                onChange={(e) => {
                  setSelectedClientId(e.target.value);
                  setAllocationsMap({});
                }}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] bg-white outline-none font-semibold text-[#20242C]"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.client_code} — {c.legal_name} ({c.billing_currency})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#20242C] block">
                Currency Lock
              </label>
              <div className="p-2 rounded-lg bg-white border border-[#D5D1C7] text-xs font-mono font-bold text-[#20242C] flex items-center justify-between">
                <span>{currency === "USD" ? "USD ($)" : "INR (₹)"}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#2147FF] font-bold uppercase">
                  Isolated
                </span>
              </div>
            </div>
          </div>

          {/* Amount & Method */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#20242C] block">
                Amount Received *
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-xs font-mono font-bold text-[#697386]">
                  {currency === "USD" ? "$" : "₹"}
                </span>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  className="w-full pl-6 pr-3 py-1.5 text-xs font-mono font-bold rounded-lg border border-[#D5D1C7] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none bg-white"
              >
                <option value="wire_transfer">Wire Transfer (Fedwire / SWIFT)</option>
                <option value="ach">ACH Electronic Transfer</option>
                <option value="neft_rtgs">NEFT / RTGS (India)</option>
                <option value="cheque">Bank Cheque / Draft</option>
                <option value="credit_card">Corporate Credit Card</option>
                <option value="upi">UPI / Instant Transfer</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Settlement Date
              </label>
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none"
              />
            </div>
          </div>

          {/* Reference & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Bank Reference / UTR #
              </label>
              <input
                type="text"
                placeholder="e.g. CITI-NY-WIRE-992144 or HDFCN2602189"
                value={bankReference}
                onChange={(e) => setBankReference(e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-[#D5D1C7] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#697386] block">
                Audit Notes
              </label>
              <input
                type="text"
                placeholder="e.g. Full invoice settlement via corporate wire"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none"
              />
            </div>
          </div>

          {/* Multi-Invoice Allocation Matrix */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                  Allocate Across Open Invoices
                </h4>
                <span className="text-[11px] text-[#697386]">({openInvoices.length} Open)</span>
              </div>
              {openInvoices.length > 0 && (
                <button
                  type="button"
                  onClick={handleAutoAllocate}
                  className="text-xs font-semibold text-[#2147FF] hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-[#C9A45C]" />
                  <span>Auto-Allocate (FIFO)</span>
                </button>
              )}
            </div>

            {openInvoices.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] text-xs text-[#697386] text-center space-y-1">
                <p>No unpaid {currency} invoices found for this client.</p>
                <p className="text-[11px] text-[#2147FF] font-medium">
                  The entire {currency === "USD" ? "$" : "₹"}{totalAmount.toLocaleString()} will be maintained on the client account as unallocated credit balance (advance retainer).
                </p>
              </div>
            ) : (
              <div className="border border-[#E8E5DD] rounded-xl overflow-hidden divide-y divide-[#E8E5DD] text-xs">
                {openInvoices.map((inv) => {
                  const allocAmount = allocationsMap[inv.id] || 0;
                  const newBalance = Math.max(0, inv.balance_due - allocAmount);

                  return (
                    <div key={inv.id} className="p-3 bg-white flex items-center justify-between gap-4">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-[#20242C]">
                            {inv.invoice_number}
                          </span>
                          <span className="text-[10px] text-[#697386] font-mono">
                            Due: {inv.due_date}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#697386] truncate">
                          Total: {currency === "USD" ? "$" : "₹"}{inv.grand_total.toLocaleString()} • Balance: <strong className="text-rose-600 font-mono">{currency === "USD" ? "$" : "₹"}{inv.balance_due.toLocaleString()}</strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-[10px] text-[#697386] block">Allocate:</span>
                          <div className="relative">
                            <span className="absolute left-2 top-1 text-xs font-mono text-[#697386]">
                              {currency === "USD" ? "$" : "₹"}
                            </span>
                            <input
                              type="number"
                              min="0"
                              max={inv.balance_due}
                              step="0.01"
                              value={allocAmount || ""}
                              placeholder="0.00"
                              onChange={(e) =>
                                handleAllocationChange(inv.id, e.target.value, inv.balance_due)
                              }
                              className="w-28 pl-5 pr-2 py-1 text-xs font-mono font-bold rounded-lg border border-[#D5D1C7] text-right outline-none"
                            />
                          </div>
                        </div>

                        <div className="text-right w-20">
                          <span className="text-[10px] text-[#697386] block">New Bal:</span>
                          <span className="font-mono font-bold text-xs text-[#20242C]">
                            {currency === "USD" ? "$" : "₹"}{newBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Allocation Math Breakdown Card */}
          <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-[#697386] block text-[10px] uppercase font-bold">Allocated to Invoices</span>
              <span className="font-bold text-[#20242C] text-sm">
                {currency === "USD" ? "$" : "₹"}{totalAllocated.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[#697386] block text-[10px] uppercase font-bold">Unallocated Client Retainer</span>
              <span className="font-bold text-[#2147FF] text-sm">
                {currency === "USD" ? "$" : "₹"}{unallocatedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-2 border-t border-[#E8E5DD] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[#697386] hover:bg-[#F8F7F3]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-md shadow-[#2147FF]/20"
            >
              Record Payment & Reconcile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
