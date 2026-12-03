"use client";

import { useState } from "react";
import {
  X,
  FileText,
  Printer,
  Ban,
  CheckCircle2,
  Calendar,
  Building2,
  Clock,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { Invoice, InvoiceStatus } from "@/lib/types/invoice";

interface InvoiceDetailDrawerProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (invoiceId: string, status: InvoiceStatus, voidReason?: string) => void;
  onOpenPrint: (invoice: Invoice) => void;
}

export function InvoiceDetailDrawer({
  invoice,
  isOpen,
  onClose,
  onUpdateStatus,
  onOpenPrint,
}: InvoiceDetailDrawerProps) {
  const [showVoidDialog, setShowVoidDialog] = useState(false);
  const [voidReason, setVoidReason] = useState("");

  if (!isOpen || !invoice) return null;

  const handleConfirmVoid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!voidReason.trim()) return;
    onUpdateStatus(invoice.id, "voided", voidReason.trim());
    setShowVoidDialog(false);
    setVoidReason("");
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
                  {invoice.invoice_number}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    invoice.currency === "USD"
                      ? "bg-[#2147FF]/20 text-[#9BB1FF] border border-[#2147FF]/40"
                      : "bg-[#C9A45C]/20 text-[#E0C07E] border border-[#C9A45C]/40"
                  }`}
                >
                  {invoice.currency}
                </span>
                <span
                  className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    invoice.status === "paid"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : invoice.status === "issued"
                      ? "bg-[#2147FF]/20 text-white"
                      : invoice.status === "partially_paid"
                      ? "bg-amber-500/20 text-amber-300"
                      : invoice.status === "voided"
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-white/10 text-white/70"
                  }`}
                >
                  {invoice.status.replace("_", " ")}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white truncate">{invoice.billing_name}</h2>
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
            {/* Quick Financial Snapshot */}
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                  Grand Total ({invoice.currency})
                </span>
                <div className="text-2xl font-bold font-mono text-[#20242C] mt-0.5">
                  {invoice.currency === "USD" ? "$" : "₹"}
                  {invoice.grand_total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                  Balance Remaining
                </span>
                <div
                  className={`text-2xl font-bold font-mono mt-0.5 ${
                    invoice.balance_due > 0 ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {invoice.currency === "USD" ? "$" : "₹"}
                  {invoice.balance_due.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {/* Void Warning if Voided */}
            {invoice.status === "voided" && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Invoice Voided in Audit Ledger</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Reason: <em>"{invoice.void_reason || "Administrative cancellation"}"</em>
                </p>
              </div>
            )}

            {/* Client Billing Metadata */}
            <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] space-y-2 text-xs">
              <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                Billing Recipient
              </span>
              <div className="font-bold text-[#20242C]">{invoice.billing_name}</div>
              <div className="text-[#697386]">{invoice.billing_address}</div>
              {invoice.tax_id && (
                <div className="font-mono text-[#20242C] pt-1">
                  Tax Registration: <strong>{invoice.tax_id}</strong>
                </div>
              )}
            </div>

            {/* Schedule Details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] text-xs">
              <div>
                <span className="text-[#697386] text-[10px] uppercase font-bold block">Issue Date</span>
                <span className="font-mono font-bold text-[#20242C]">{invoice.issue_date}</span>
              </div>
              <div>
                <span className="text-[#697386] text-[10px] uppercase font-bold block">Due Date</span>
                <span className="font-mono font-bold text-[#20242C]">{invoice.due_date}</span>
              </div>
              <div>
                <span className="text-[#697386] text-[10px] uppercase font-bold block">Payment Terms</span>
                <span className="font-semibold text-[#20242C]">{invoice.payment_terms}</span>
              </div>
            </div>

            {/* Itemized Lines */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                Services Rendered ({invoice.items?.length || 0})
              </h4>
              <div className="border border-[#E8E5DD] rounded-xl overflow-hidden divide-y divide-[#E8E5DD] text-xs">
                {invoice.items?.map((it) => (
                  <div key={it.id} className="p-3 flex items-center justify-between bg-white">
                    <div className="space-y-0.5">
                      <div className="font-bold text-[#20242C]">{it.description}</div>
                      {it.sac_code && (
                        <div className="text-[10px] font-mono text-[#697386]">
                          SAC Code: {it.sac_code}
                        </div>
                      )}
                    </div>
                    <div className="text-right font-mono font-bold text-[#20242C]">
                      {invoice.currency === "USD" ? "$" : "₹"}
                      {it.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mathematical Totals */}
            <div className="space-y-1.5 p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] font-mono text-xs text-right">
              <div className="flex justify-between text-[#697386]">
                <span>Subtotal:</span>
                <span>
                  {invoice.currency === "USD" ? "$" : "₹"}
                  {invoice.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              {invoice.currency === "INR" && (
                <div className="flex justify-between text-[#C9A45C]">
                  <span>GST (18%):</span>
                  <span>₹{invoice.tax_total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="pt-1.5 border-t border-[#D5D1C7] flex justify-between font-bold text-sm text-[#20242C]">
                <span>Grand Total:</span>
                <span className="text-[#2147FF]">
                  {invoice.currency === "USD" ? "$" : "₹"}
                  {invoice.grand_total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Void Confirmation Sub-Dialog */}
            {showVoidDialog && (
              <form onSubmit={handleConfirmVoid} className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3 animate-in fade-in">
                <div className="flex items-center gap-1.5 text-rose-800 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Formal Invoice Cancellation Reason</span>
                </div>
                <textarea
                  required
                  rows={2}
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                  placeholder="State the audit justification for voiding this invoice..."
                  className="w-full p-2.5 text-xs rounded-lg border border-rose-300 bg-white outline-none resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowVoidDialog(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#697386]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold shadow-xs hover:bg-rose-700"
                  >
                    Confirm Void
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Drawer Actions Footer */}
          <div className="p-4 bg-[#F8F7F3] border-t border-[#E8E5DD] flex items-center justify-between">
            <button
              type="button"
              onClick={() => onOpenPrint(invoice)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#20242C] hover:bg-[#2C323D] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>Print / Save PDF</span>
            </button>

            <div className="flex items-center gap-2">
              {invoice.status === "draft" && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(invoice.id, "issued")}
                  className="px-3.5 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-xs"
                >
                  Issue Invoice
                </button>
              )}

              {invoice.status !== "voided" && invoice.status !== "paid" && (
                <button
                  type="button"
                  onClick={() => setShowVoidDialog(true)}
                  className="px-3 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors"
                >
                  Void Invoice
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
