"use client";

import { useState } from "react";
import { X, Building2, Mail, Phone, User, Globe, MapPin, Sparkles, ShieldCheck } from "lucide-react";
import { Client, ClientType, ClientStatus } from "@/lib/types/client";

interface CreateClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateClient: (clientData: Omit<Client, "id" | "client_code" | "created_at" | "updated_at">) => void;
  prefillData?: Partial<Client>;
}

export function CreateClientModal({
  isOpen,
  onClose,
  onCreateClient,
  prefillData,
}: CreateClientModalProps) {
  const [legalName, setLegalName] = useState(prefillData?.legal_name || "");
  const [clientType, setClientType] = useState<ClientType>(prefillData?.client_type || "corporate");
  const [primaryContactName, setPrimaryContactName] = useState(prefillData?.primary_contact_name || "");
  const [email, setEmail] = useState(prefillData?.email || "");
  const [phone, setPhone] = useState(prefillData?.phone || "");
  const [billingCurrency, setBillingCurrency] = useState<"USD" | "INR">(prefillData?.billing_currency || "USD");
  const [taxId, setTaxId] = useState(prefillData?.tax_id || "");
  const [panNumber, setPanNumber] = useState(prefillData?.pan_number || "");
  const [addressLine1, setAddressLine1] = useState(prefillData?.billing_address_line1 || "");
  const [city, setCity] = useState(prefillData?.billing_city || "");
  const [state, setState] = useState(prefillData?.billing_state || "");
  const [postalCode, setPostalCode] = useState(prefillData?.billing_postal_code || "");
  const [country, setCountry] = useState(prefillData?.billing_country || (billingCurrency === "USD" ? "United States" : "India"));
  const [assignedPartner, setAssignedPartner] = useState(prefillData?.assigned_partner || "Partner Vance");
  const [notes, setNotes] = useState(prefillData?.notes || "");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalName || !primaryContactName || !email) return;

    onCreateClient({
      legal_name: legalName,
      client_type: clientType,
      primary_contact_name: primaryContactName,
      email,
      phone: phone || null,
      billing_currency: billingCurrency,
      tax_id: taxId || null,
      pan_number: panNumber || null,
      billing_address_line1: addressLine1 || null,
      billing_address_line2: null,
      billing_city: city || null,
      billing_state: state || null,
      billing_postal_code: postalCode || null,
      billing_country: country || null,
      assigned_partner: assignedPartner,
      status: "active",
      opening_balance: 0,
      notes: notes || null,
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
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#E8E5DD] overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#20242C] text-white p-5 border-b border-[#2C323D] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2147FF] flex items-center justify-center text-white">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Register Active Client Account</h3>
              <p className="text-[11px] text-[#D5D1C7]">Establish legal entity and billing parameters</p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Legal Entity & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Legal Entity Name / Full Name *
              </label>
              <input
                type="text"
                required
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                placeholder="e.g. Apex Wealth Partners LLC"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] focus:ring-1 focus:ring-[#2147FF] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Account Type
              </label>
              <select
                value={clientType}
                onChange={(e) => setClientType(e.target.value as ClientType)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] outline-none bg-white"
              >
                <option value="corporate">Corporate Entity</option>
                <option value="cpa_firm">CPA Partner Firm</option>
                <option value="family_office">Family Office</option>
                <option value="individual">High-Net-Worth Individual</option>
              </select>
            </div>
          </div>

          {/* Primary Contact Person */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Primary Contact *
              </label>
              <input
                type="text"
                required
                value={primaryContactName}
                onChange={(e) => setPrimaryContactName(e.target.value)}
                placeholder="e.g. Alexander Vance"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Official Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@entity.com"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] outline-none"
              />
            </div>
          </div>

          {/* Billing Currency & Tax ID Section */}
          <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                Financial Ledger & Tax Parameters
              </span>
              <span className="text-[10px] text-[#697386]">Currency Locked After Invoicing</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#20242C] block">
                  Billing Currency *
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBillingCurrency("USD");
                      setCountry("United States");
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                      billingCurrency === "USD"
                        ? "bg-[#2147FF] text-white border-[#2147FF] shadow-xs"
                        : "bg-white text-[#20242C] border-[#D5D1C7]"
                    }`}
                  >
                    USD ($)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBillingCurrency("INR");
                      setCountry("India");
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                      billingCurrency === "INR"
                        ? "bg-[#C9A45C] text-white border-[#C9A45C] shadow-xs"
                        : "bg-white text-[#20242C] border-[#D5D1C7]"
                    }`}
                  >
                    INR (₹)
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#20242C] block">
                  {billingCurrency === "USD" ? "US Tax ID (EIN / SSN)" : "GSTIN (India)"}
                </label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder={billingCurrency === "USD" ? "e.g. EIN-84-2901928" : "e.g. 29AABCI1234F1Z5"}
                  className="w-full px-3 py-1.5 text-xs font-mono font-bold rounded-lg border border-[#D5D1C7] bg-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#20242C] block">
                  {billingCurrency === "USD" ? "State Registration #" : "PAN (Permanent Account #)"}
                </label>
                <input
                  type="text"
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value)}
                  placeholder={billingCurrency === "USD" ? "Optional" : "e.g. AABCI1234F"}
                  className="w-full px-3 py-1.5 text-xs font-mono font-bold rounded-lg border border-[#D5D1C7] bg-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Billing Address */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#20242C] block">
              Official Billing Address
            </label>
            <input
              type="text"
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              placeholder="Street address or Business Park / Suite #"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] outline-none"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none"
              />
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State / Province"
                className="px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none"
              />
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="ZIP / Postal"
                className="px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none"
              />
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
                className="px-3 py-1.5 text-xs rounded-lg border border-[#D5D1C7] outline-none"
              />
            </div>
          </div>

          {/* Partner Assignment & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Assigned Trust Trio Partner
              </label>
              <select
                value={assignedPartner}
                onChange={(e) => setAssignedPartner(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] outline-none bg-white"
              >
                <option value="Partner Vance">Partner Vance</option>
                <option value="Senior Advisor Mehta">Senior Advisor Mehta</option>
                <option value="Principal Rajput">Principal Rajput</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#20242C] block">
                Account Scope / Internal Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Retainer engagement for cross-border tax"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D5D1C7] outline-none"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-[#E8E5DD] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[#697386] hover:bg-[#F8F7F3]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-md shadow-[#2147FF]/20 transition-all"
            >
              Register Client & Generate Code
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
