"use client";

import { useState } from "react";
import {
  X,
  CreditCard,
  Building2,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Payment } from "@/lib/types/payment";

interface PaymentDetailDrawerProps {
  payment: Payment | null;
  isOpen: boolean;
  onClose: () => void;
  onReversePayment: (paymentId: string, reason: string) => void;
}

export function PaymentDetailDrawer({
  payment,
  isOpen,
  onClose,
  onReversePayment,
}: PaymentDetailDrawerProps) {
  const [showReverseDialog, setShowReverseDialog] = useState(false);
  const [reversalReason, setReversalReason] = useState("");

  if (!isOpen || !payment) return null;

  const handleConfirmReversal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reversalReason.trim()) return;
    onReversePayment(payment.id, reversalReason.trim());
    setShowReverseDialog(false);
    setReversalReason("");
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
                <span className="text-xs font-mono font-bold text-[#C9A45C]">
                  {payment.payment_reference}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    payment.currency === "USD"
                      ? "bg-[#2147FF]/20 text-[#9BB1FF] border border-[#2147FF]/40"
                      : "bg-[#C9A45C]/20 text-[#E0C07E] border border-[#C9A45C]/40"
                  }`}
                >
                  {payment.currency}
                </span>
                <span
                  className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    payment.status === "completed"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : payment.status === "unallocated"
                      ? "bg-[#2147FF]/20 text-white"
                      : payment.status === "reversed"
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {payment.status.replace("_", " ")}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white truncate">
                {payment.client_name || "Client Account"}
              </h2>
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
            {/* Amount Summary */}
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                  Total Payment Received
                </span>
                <div className="text-2xl font-bold font-mono text-emerald-600 mt-0.5">
                  {payment.currency === "USD" ? "$" : "₹"}
                  {payment.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                  Unallocated Retainer Credit
                </span>
                <div className="text-2xl font-bold font-mono text-[#2147FF] mt-0.5">
                  {payment.currency === "USD" ? "$" : "₹"}
                  {payment.unallocated_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {/* Reversal Warning if Reversed */}
            {payment.status === "reversed" && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Payment Formally Reversed</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Reason: <em>"{payment.reversal_reason || "Correction recorded"}"</em>
                </p>
              </div>
            )}

            {/* Payment Details */}
            <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-[#697386] text-[10px] uppercase font-bold block">Method</span>
                <span className="font-semibold text-[#20242C] capitalize">
                  {payment.payment_method.replace("_", " ")}
                </span>
              </div>
              <div>
                <span className="text-[#697386] text-[10px] uppercase font-bold block">Date</span>
                <span className="font-mono font-bold text-[#20242C]">{payment.payment_date}</span>
              </div>
              <div>
                <span className="text-[#697386] text-[10px] uppercase font-bold block">Bank Ref / UTR</span>
                <span className="font-mono text-[#20242C] truncate block">
                  {payment.bank_reference || "—"}
                </span>
              </div>
            </div>

            {/* Invoice Allocations Breakdown */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                Settled Invoice Allocations ({payment.allocations?.length || 0})
              </h4>
              {payment.allocations && payment.allocations.length > 0 ? (
                <div className="border border-[#E8E5DD] rounded-xl overflow-hidden divide-y divide-[#E8E5DD] text-xs">
                  {payment.allocations.map((alloc) => (
                    <div key={alloc.id} className="p-3 bg-white flex items-center justify-between">
                      <div>
                        <div className="font-mono font-bold text-xs text-[#20242C]">
                          {alloc.invoice_number || `Invoice #${alloc.invoice_id.slice(-6)}`}
                        </div>
                        <div className="text-[11px] text-[#697386]">
                          Allocated: {new Date(alloc.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right font-mono font-bold text-[#20242C]">
                        {payment.currency === "USD" ? "$" : "₹"}
                        {alloc.amount_allocated.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] text-xs text-[#697386] italic text-center">
                  This payment has not yet been applied to any specific invoice. It is held on the client account as unallocated credit.
                </div>
              )}
            </div>

            {/* Reversal Confirmation Dialog */}
            {showReverseDialog && (
              <form onSubmit={handleConfirmReversal} className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3 animate-in fade-in">
                <div className="flex items-center gap-1.5 text-rose-800 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Payment Reversal Audit Justification</span>
                </div>
                <textarea
                  required
                  rows={2}
                  value={reversalReason}
                  onChange={(e) => setReversalReason(e.target.value)}
                  placeholder="State the audit reason for reversing this payment (e.g. cheque bounced, ACH return, chargeback)..."
                  className="w-full p-2.5 text-xs rounded-lg border border-rose-300 bg-white outline-none resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReverseDialog(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#697386]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold shadow-xs hover:bg-rose-700"
                  >
                    Confirm Reversal
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Drawer Actions */}
          <div className="p-4 bg-[#F8F7F3] border-t border-[#E8E5DD] flex items-center justify-between">
            <span className="text-[11px] text-[#697386]">
              All settlements are logged permanently in the financial audit trail.
            </span>

            {payment.status !== "reversed" && (
              <button
                type="button"
                onClick={() => setShowReverseDialog(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reverse Payment</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
