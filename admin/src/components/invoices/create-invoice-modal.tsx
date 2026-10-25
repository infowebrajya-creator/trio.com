"use client";

import { useState } from "react";
import { X, Plus, Trash2, FileText, Sparkles, Building2, Calendar, DollarSign } from "lucide-react";
import { Client } from "@/lib/types/client";
import { Invoice, InvoiceItem, InvoiceStatus } from "@/lib/types/invoice";

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  invoices: Invoice[];
  onCreateInvoice: (invoice: Omit<Invoice, "id" | "created_at" | "updated_at">) => void;
}

export function CreateInvoiceModal({
  isOpen,
  onClose,
  clients,
  invoices,
  onCreateInvoice,
}: CreateInvoiceModalProps) {
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id || "");
  const selectedClient = clients.find((c) => c.id === selectedClientId) || clients[0];

  const currency = selectedClient?.billing_currency || "USD";
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentTerms, setPaymentTerms] = useState("Net 15");
  const [notes, setNotes] = useState("");

  // Line Items state
  const [items, setItems] = useState<Omit<InvoiceItem, "id" | "invoice_id">[]>([
    {
      description: "Professional Advisory Services",
      sac_code: currency === "INR" ? "998231" : null,
      quantity: 1,
      unit_price: currency === "USD" ? 5000 : 75000,
      tax_rate: currency === "INR" ? 18 : 0,
      amount: currency === "USD" ? 5000 : 75000,
    },
  ]);

  if (!isOpen || !selectedClient) return null;

  // Compute Due Date from Payment Terms
  const computeDueDate = (dateStr: string, terms: string) => {
    const d = new Date(dateStr);
    if (terms === "Due Upon Receipt") return dateStr;
    const days = terms === "Net 30" ? 30 : terms === "Net 60" ? 60 : 15;
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
  };

  const dueDate = computeDueDate(issueDate, paymentTerms);

  // Math Calculations
  const subtotal = items.reduce((sum, item) => sum + Number(item.amount), 0);
  const taxTotal = items.reduce(
    (sum, item) => sum + (Number(item.amount) * Number(item.tax_rate)) / 100,
    0
  );
  const grandTotal = subtotal + taxTotal;

  // Handle line item change
  const handleItemChange = (
    index: number,
    field: keyof Omit<InvoiceItem, "id" | "invoice_id">,
    value: string | number | null
  ) => {
    const updated = [...items];
    const item = { ...updated[index], [field]: value };

    // Auto-calculate amount
    const qty = field === "quantity" ? Number(value) : item.quantity;
    const price = field === "unit_price" ? Number(value) : item.unit_price;
    item.amount = qty * price;

    updated[index] = item;
    setItems(updated);
  };

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        description: "",
        sac_code: currency === "INR" ? "998231" : null,
        quantity: 1,
        unit_price: 0,
        tax_rate: currency === "INR" ? 18 : 0,
        amount: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = (status: InvoiceStatus = "issued") => {
    // Generate sequential invoice number: INV-{USD|INR}-2026-00X
    const currencyInvoices = invoices.filter((inv) => inv.currency === currency);
    const nextSeq = String(currencyInvoices.length + 1).padStart(3, "0");
    const invoiceNumber = `INV-${currency}-2026-${nextSeq}`;

    onCreateInvoice({
      client_id: selectedClient.id,
      invoice_number: invoiceNumber,
      currency,
      issue_date: issueDate,
      due_date: dueDate,
      subtotal,
      tax_rate: currency === "INR" ? 18 : 0,
      tax_total: taxTotal,
      grand_total: grandTotal,
      paid_amount: 0,
      balance_due: grandTotal,
      status,
      billing_name: selectedClient.legal_name,
      billing_address: [
        selectedClient.billing_address_line1,
        selectedClient.billing_city,
        selectedClient.billing_state,
        selectedClient.billing_postal_code,
        selectedClient.billing_country,
      ]
        .filter(Boolean)
        .join(", "),
      tax_id: selectedClient.tax_id || null,
      pan_number: selectedClient.pan_number || null,
      payment_terms: paymentTerms,
      notes: notes || null,
      items: items.map((it, idx) => ({ ...it, id: `item-new-${idx}` })),
    });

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
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[#E8E5DD] overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#20242C] text-white p-5 border-b border-[#2C323D] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2147FF] flex items-center justify-center text-white">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Create Dual-Currency Invoice</h3>
              <p className="text-[11px] text-[#D5D1C7]">
                Isolated {currency} Ledger • Automatic Sequential Numbering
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
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Client Selection & Currency Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD]">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-[#20242C] block">
                Bill To Client Entity *
              </label>
              <select
                value={selectedClientId}
                onChange={(e) => {
                  setSelectedClientId(e.target.value);
                  const cl = clients.find((c) => c.id === e.target.value);
                  if (cl) {
                    setItems([
                      {
                        description: "Professional Advisory Services",
                        sac_code: cl.billing_currency === "INR" ? "998231" : null,
                        quantity: 1,
                        unit_price: cl.billing_currency === "USD" ? 5000 : 75000,
                        tax_rate: cl.billing_currency === "INR" ? 18 : 0,
                        amount: cl.billing_currency === "USD" ? 5000 : 75000,
                      },
                    ]);
                  }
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
                Currency & Tax Scope
              </label>
              <div className="p-2 rounded-lg bg-white border border-[#D5D1C7] flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#20242C]">
                  {currency === "USD" ? "USD ($)" : "INR (₹)"}
                </span>
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                    currency === "USD"
                      ? "bg-[#EEF2FF] text-[#2147FF]"
                      : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                  }`}
                >
                  {currency === "USD" ? "Int'l Tax" : "GST 18%"}
                </span>
              </div>
            </div>
          </div>

          {/* Dates & Payment Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Issue Date *
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Payment Terms
              </label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none bg-white"
              >
                <option value="Due Upon Receipt">Due Upon Receipt</option>
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days</option>
                <option value="Net 60">Net 60 Days</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Due Date
              </label>
              <input
                type="date"
                readOnly
                value={dueDate}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#E8E5DD] bg-[#F8F7F3] text-[#697386] outline-none font-mono"
              />
            </div>
          </div>

          {/* Line Items Table Builder */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                Itemized Line Items
              </h4>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2147FF] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] grid grid-cols-12 gap-2.5 items-center text-xs"
                >
                  <div className="col-span-12 sm:col-span-5">
                    <input
                      type="text"
                      placeholder="Service Description *"
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, "description", e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#D5D1C7] bg-white text-xs outline-none"
                    />
                  </div>

                  {currency === "INR" && (
                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="text"
                        placeholder="SAC Code"
                        value={item.sac_code || ""}
                        onChange={(e) => handleItemChange(idx, "sac_code", e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-[#D5D1C7] bg-white text-xs font-mono outline-none"
                        title="Services Accounting Code (e.g. 998231)"
                      />
                    </div>
                  )}

                  <div className={currency === "INR" ? "col-span-3 sm:col-span-2" : "col-span-4 sm:col-span-2"}>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#D5D1C7] bg-white text-xs font-mono outline-none"
                    />
                  </div>

                  <div className={currency === "INR" ? "col-span-4 sm:col-span-2" : "col-span-6 sm:col-span-4"}>
                    <div className="relative">
                      <span className="absolute left-2 top-1.5 text-xs font-mono text-[#697386]">
                        {currency === "USD" ? "$" : "₹"}
                      </span>
                      <input
                        type="number"
                        placeholder="Unit Price"
                        value={item.unit_price}
                        onChange={(e) => handleItemChange(idx, "unit_price", e.target.value)}
                        className="w-full pl-5 pr-2 py-1.5 rounded-lg border border-[#D5D1C7] bg-white text-xs font-mono outline-none"
                      />
                    </div>
                  </div>

                  <div className="col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      disabled={items.length <= 1}
                      className="p-1 rounded text-[#697386] hover:text-rose-600 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mathematical Summary Card */}
          <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#697386] block">
                Invoice Notes & Bank Directives
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Please reference invoice number in wire payment details."
                className="px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] bg-white outline-none w-72 sm:w-96"
              />
            </div>

            <div className="space-y-1.5 text-right font-mono min-w-[200px]">
              <div className="flex justify-between text-xs text-[#697386]">
                <span>Subtotal:</span>
                <span>
                  {currency === "USD" ? "$" : "₹"}
                  {subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              {currency === "INR" && (
                <div className="flex justify-between text-xs text-[#C9A45C]">
                  <span>GST (18%):</span>
                  <span>₹{taxTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              )}

              <div className="pt-1.5 border-t border-[#D5D1C7] flex justify-between text-sm font-bold text-[#20242C]">
                <span>Grand Total:</span>
                <span className="text-[#2147FF]">
                  {currency === "USD" ? "$" : "₹"}
                  {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-2 border-t border-[#E8E5DD] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[#697386] hover:bg-[#F8F7F3]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSubmit("draft")}
              className="px-4 py-2 rounded-lg border border-[#D5D1C7] text-xs font-semibold text-[#20242C] hover:bg-[#F8F7F3]"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSubmit("issued")}
              className="px-4 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-md shadow-[#2147FF]/20"
            >
              Issue Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
