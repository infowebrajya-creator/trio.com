"use client";

import { X, Printer, Download, Sparkles, Building2 } from "lucide-react";
import { Invoice } from "@/lib/types/invoice";

interface InvoicePrintModalProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
}

export function InvoicePrintModal({
  invoice,
  isOpen,
  onClose,
}: InvoicePrintModalProps) {
  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const isINR = invoice.currency === "INR";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity print:hidden"
        onClick={onClose}
      />

      {/* Modal / Printable Container */}
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#E8E5DD] overflow-hidden z-10 print:border-none print:shadow-none print:w-full print:max-w-none print:rounded-none max-h-[92vh] flex flex-col">
        {/* Modal Top Actions (Hidden in Print) */}
        <div className="p-4 bg-[#20242C] text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#C9A45C]">
              {invoice.invoice_number}
            </span>
            <span className="text-xs text-[#D5D1C7]">• Printable Document Preview</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print or Save to PDF</span>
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

        {/* Printable Invoice Page Canvas */}
        <div className="flex-1 overflow-y-auto p-8 sm:p-12 space-y-8 bg-white print:p-8 print:overflow-visible">
          {/* Header Row: Trust Trio Identity & Invoice Stamp */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 border-b border-[#E8E5DD] pb-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#20242C] text-white flex items-center justify-center font-bold text-sm border border-[#C9A45C]/40">
                  TT
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-[#20242C]">
                    Trust Trio & Associates
                  </h1>
                  <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                    Chartered Tax & Wealth Advisory Group
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-[#697386] leading-relaxed">
                <div>United States & India Cross-Border Practices</div>
                <div>arn@trusttrio.com • www.trusttrio.com</div>
                {isINR && <div>AMFI ARN-278052 • GSTIN: 29AABCI1234F1Z5</div>}
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <div className="inline-block px-3 py-1 rounded bg-[#F8F7F3] border border-[#E8E5DD] text-xs font-mono font-bold text-[#20242C] uppercase tracking-wider">
                {isINR ? "TAX INVOICE" : "INVOICE"}
              </div>
              <div className="text-xl font-mono font-bold text-[#20242C]">
                {invoice.invoice_number}
              </div>
              <div className="text-xs text-[#697386]">
                Status: <span className="font-bold text-[#20242C] uppercase">{invoice.status}</span>
              </div>
            </div>
          </div>

          {/* Metadata Grid: Bill To & Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                Billed To:
              </span>
              <div className="font-bold text-sm text-[#20242C]">{invoice.billing_name}</div>
              {invoice.billing_address && (
                <div className="text-[#697386] whitespace-pre-line leading-relaxed">
                  {invoice.billing_address}
                </div>
              )}
              {invoice.tax_id && (
                <div className="font-mono text-[11px] text-[#20242C] pt-1">
                  Tax Registration: <strong>{invoice.tax_id}</strong>
                </div>
              )}
              {invoice.pan_number && (
                <div className="font-mono text-[11px] text-[#20242C]">
                  PAN: <strong>{invoice.pan_number}</strong>
                </div>
              )}
            </div>

            <div className="sm:text-right space-y-1.5">
              <div>
                <span className="text-[#697386] block text-[10px] uppercase font-bold">Issue Date:</span>
                <span className="font-mono font-bold text-[#20242C]">{invoice.issue_date}</span>
              </div>
              <div>
                <span className="text-[#697386] block text-[10px] uppercase font-bold">Due Date:</span>
                <span className="font-mono font-bold text-[#20242C]">{invoice.due_date}</span>
              </div>
              <div>
                <span className="text-[#697386] block text-[10px] uppercase font-bold">Payment Terms:</span>
                <span className="font-semibold text-[#20242C]">{invoice.payment_terms}</span>
              </div>
            </div>
          </div>

          {/* Itemized Line Table */}
          <div className="border border-[#E8E5DD] rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F3] border-b border-[#E8E5DD] text-[#697386] font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Service Description</th>
                  {isINR && <th className="p-3">SAC Code</th>}
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Unit Rate</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5DD]">
                {invoice.items?.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="p-3 font-mono text-[#697386]">{idx + 1}</td>
                    <td className="p-3 font-semibold text-[#20242C]">{item.description}</td>
                    {isINR && (
                      <td className="p-3 font-mono text-[#697386]">{item.sac_code || "998231"}</td>
                    )}
                    <td className="p-3 text-center font-mono">{item.quantity}</td>
                    <td className="p-3 text-right font-mono">
                      {invoice.currency === "USD" ? "$" : "₹"}
                      {item.unit_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-[#20242C]">
                      {invoice.currency === "USD" ? "$" : "₹"}
                      {item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bottom Row: Bank Details & Totals */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs pt-2">
            {/* Wire / Settlement Coordinates */}
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-2">
              <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                Direct Settlement Coordinates:
              </span>
              {isINR ? (
                <div className="space-y-0.5 text-[#20242C] font-mono text-[11px]">
                  <div>Bank: <strong>HDFC Bank Ltd</strong></div>
                  <div>Account Name: <strong>Trust Trio & Associates</strong></div>
                  <div>Account No: <strong>50200088921044</strong></div>
                  <div>IFSC Code: <strong>HDFC0000123</strong></div>
                  <div>Branch: Nariman Point, Mumbai</div>
                </div>
              ) : (
                <div className="space-y-0.5 text-[#20242C] font-mono text-[11px]">
                  <div>Bank: <strong>Citibank N.A. (New York)</strong></div>
                  <div>Account Name: <strong>Trust Trio US Advisory LLC</strong></div>
                  <div>Routing (ABA): <strong>021000089</strong></div>
                  <div>SWIFT / BIC: <strong>CITIUS33</strong></div>
                  <div>Account No: <strong>9820-1928-44</strong></div>
                </div>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-2 text-right font-mono text-xs">
              <div className="flex justify-between text-[#697386]">
                <span>Subtotal:</span>
                <span>
                  {invoice.currency === "USD" ? "$" : "₹"}
                  {invoice.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              {isINR && (
                <>
                  <div className="flex justify-between text-[#697386]">
                    <span>CGST (9%):</span>
                    <span>₹{(invoice.tax_total / 2).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-[#697386]">
                    <span>SGST (9%):</span>
                    <span>₹{(invoice.tax_total / 2).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </>
              )}

              <div className="pt-2 border-t border-[#E8E5DD] flex justify-between text-base font-bold text-[#20242C]">
                <span>Grand Total:</span>
                <span className="text-[#2147FF]">
                  {invoice.currency === "USD" ? "$" : "₹"}
                  {invoice.grand_total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-between text-xs text-[#697386]">
                <span>Paid to Date:</span>
                <span>
                  {invoice.currency === "USD" ? "$" : "₹"}
                  {invoice.paid_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-between text-xs font-bold text-[#20242C] pt-1 border-t border-[#E8E5DD]">
                <span>Balance Due:</span>
                <span className="text-rose-600">
                  {invoice.currency === "USD" ? "$" : "₹"}
                  {invoice.balance_due.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Statutory Footer Disclosures */}
          <div className="pt-6 border-t border-[#E8E5DD] text-[10px] text-[#697386] space-y-1">
            <p>
              <strong>Statutory Disclosure:</strong> Mutual fund distribution and wealth structuring conducted under AMFI Registration ARN-278052.
              This invoice is an electronically generated legal accounting document and does not require a physical signature.
            </p>
            <p>Trust Trio & Associates • All payments must reference invoice number.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
