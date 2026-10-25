"use client";

import { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Building2,
  UserCheck,
  CreditCard,
  FileText,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Lead } from "@/lib/types/crm";
import { ClientType } from "@/lib/types/client";

interface ConvertLeadModalProps {
  lead: Lead | null;
  isOpen: boolean;
  nextClientCode?: string;
  onClose: () => void;
  onConfirmConvert: (leadId: string, clientData: {
    legal_name: string;
    client_type: ClientType;
    primary_contact_name: string;
    email: string;
    phone?: string | null;
    billing_currency: "USD" | "INR";
    tax_id?: string | null;
    pan_number?: string | null;
    billing_address_line1?: string | null;
    billing_city?: string | null;
    billing_state?: string | null;
    billing_country?: string | null;
    assigned_partner?: string;
    opening_balance?: number;
    notes?: string | null;
  }) => void;
}

export function ConvertLeadModal({
  lead,
  isOpen,
  nextClientCode = "TT-2026-004",
  onClose,
  onConfirmConvert,
}: ConvertLeadModalProps) {
  const [legalName, setLegalName] = useState("");
  const [clientType, setClientType] = useState<ClientType>("corporate");
  const [primaryContact, setPrimaryContact] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [billingCurrency, setBillingCurrency] = useState<"USD" | "INR">("USD");
  const [taxId, setTaxId] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [country, setCountry] = useState("United States");
  const [assignedPartner, setAssignedPartner] = useState("Partner Vance");
  const [openingBalance, setOpeningBalance] = useState<number>(0);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (lead) {
      setLegalName(lead.company_name || lead.full_name);
      setPrimaryContact(lead.full_name);
      setEmail(lead.email);
      setPhone(lead.phone || "");
      setBillingCurrency(lead.currency);
      setAssignedPartner(lead.assigned_to || "Partner Vance");
      setCountry(lead.currency === "USD" ? "United States" : "India");
      setNotes(`Converted from CRM Lead #${lead.id.slice(-6)} (${lead.service_interest}).`);

      if (lead.currency === "INR") {
        setClientType("corporate");
        setCity("Bengaluru");
        setStateName("Karnataka");
      } else {
        setClientType("cpa_firm");
        setCity("New York");
        setStateName("NY");
      }
    }
  }, [lead]);

  if (!isOpen || !lead) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmConvert(lead.id, {
      legal_name: legalName,
      client_type: clientType,
      primary_contact_name: primaryContact,
      email,
      phone: phone || null,
      billing_currency: billingCurrency,
      tax_id: taxId || null,
      pan_number: panNumber || null,
      billing_address_line1: addressLine1 || null,
      billing_city: city || null,
      billing_state: stateName || null,
      billing_country: country || null,
      assigned_partner: assignedPartner,
      opening_balance: Number(openingBalance) || 0,
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#E8E5DD] overflow-hidden z-10 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 bg-[#20242C] text-white border-b border-[#2C323D] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Convert Lead to Retained Client</h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                  {nextClientCode}
                </span>
              </div>
              <p className="text-[11px] text-[#D5D1C7]">
                Transition won deal into active billing account with dual-ledger ledger support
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

        {/* Lead Valuation Banner */}
        <div className="p-4 bg-[#F8F7F3] border-b border-[#E8E5DD] text-xs flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider">
              Engagement Origin
            </span>
            <div className="font-bold text-[#20242C] text-xs mt-0.5">
              {lead.full_name} {lead.company_name ? `(${lead.company_name})` : ""}
            </div>
            <div className="text-[11px] text-[#2147FF] font-medium">{lead.service_interest}</div>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider">
              Won Deal Value
            </span>
            <div className="text-sm font-bold font-mono text-[#20242C]">
              {lead.currency === "USD" ? "$" : "₹"}
              {lead.estimated_value.toLocaleString()}
            </div>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
              Stage: Qualified
            </span>
          </div>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Legal Entity & Client Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Legal Registered Entity Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                placeholder="e.g. Acme Capital Partners LLC"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] font-semibold focus:border-[#2147FF] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Account Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={clientType}
                onChange={(e) => setClientType(e.target.value as ClientType)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none bg-white font-medium"
              >
                <option value="corporate">Corporate</option>
                <option value="cpa_firm">CPA Firm</option>
                <option value="family_office">Family Office</option>
                <option value="individual">Individual</option>
              </select>
            </div>
          </div>

          {/* Primary Contact & Communication */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Primary Contact Signatory <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={primaryContact}
                onChange={(e) => setPrimaryContact(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Direct Billing Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none"
              />
            </div>
          </div>

          {/* Currency & Tax Identifier */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Billing Currency <span className="text-rose-500">*</span>
              </label>
              <select
                value={billingCurrency}
                onChange={(e) => setBillingCurrency(e.target.value as "USD" | "INR")}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] font-bold text-[#20242C] focus:border-[#2147FF] outline-none bg-white"
              >
                <option value="USD">USD ($) — International</option>
                <option value="INR">INR (₹) — Domestic (GST)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Tax Registration ID
              </label>
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder={billingCurrency === "USD" ? "EIN-XX-XXXXXXX" : "29AABCI1234F1Z5"}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] font-mono text-[#20242C] focus:border-[#2147FF] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">
                Assigned Partner
              </label>
              <select
                value={assignedPartner}
                onChange={(e) => setAssignedPartner(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none bg-white text-xs"
              >
                <option value="Partner Vance">Partner Vance</option>
                <option value="Partner Rajput">Partner Rajput</option>
                <option value="Partner Mehta">Partner Mehta</option>
                <option value="Senior Associate Chen">Senior Associate Chen</option>
              </select>
            </div>
          </div>

          {/* Location & Domicile */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">State / Province</label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20242C] mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none"
              />
            </div>
          </div>

          {/* Opening Notes */}
          <div>
            <label className="block text-xs font-bold text-[#20242C] mb-1">
              Internal Client Engagement Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 text-xs rounded-lg border border-[#D5D1C7] text-[#20242C] focus:border-[#2147FF] outline-none resize-none"
            />
          </div>

          {/* Footer Action */}
          <div className="pt-3 border-t border-[#E8E5DD] flex items-center justify-between shrink-0">
            <span className="text-[11px] text-[#697386]">
              Instantly activates billing & invoicing eligibility.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#697386] hover:bg-[#F8F7F3] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm & Activate Client Profile</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
