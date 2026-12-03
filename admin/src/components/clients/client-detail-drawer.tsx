"use client";

import { useState } from "react";
import Link from "next/link";
import {
  X,
  Building2,
  Mail,
  Phone,
  MapPin,
  Shield,
  FileText,
  CreditCard,
  Plus,
  UserCheck,
  Globe,
  ExternalLink,
  Sparkles,
  Calendar,
} from "lucide-react";
import { Client, ClientContact } from "@/lib/types/client";

interface ClientDetailDrawerProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
  onAddContact: (clientId: string, contact: Omit<ClientContact, "id" | "client_id" | "created_at">) => void;
}

export function ClientDetailDrawer({
  client,
  isOpen,
  onClose,
  onAddContact,
}: ClientDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "finance" | "contacts">("overview");

  // New Contact Sub-form
  const [showAddContact, setShowAddContact] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  if (!isOpen || !client) return null;

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail) return;

    onAddContact(client.id, {
      full_name: contactName,
      title_role: contactRole || null,
      email: contactEmail,
      phone: contactPhone || null,
      is_primary: false,
    });

    setContactName("");
    setContactRole("");
    setContactEmail("");
    setContactPhone("");
    setShowAddContact(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-2xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-full sm:w-screen max-w-full sm:max-w-2xl bg-white shadow-2xl border-l border-[#E8E5DD] flex flex-col">
          {/* Header */}
          <div className="p-6 bg-[#20242C] text-white border-b border-[#2C323D] flex items-start justify-between">
            <div className="space-y-1.5 min-w-0 pr-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2C323D] text-[#C9A45C] border border-[#C9A45C]/30 font-bold">
                  {client.client_code}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    client.billing_currency === "USD"
                      ? "bg-[#2147FF]/20 text-[#9BB1FF] border border-[#2147FF]/40"
                      : "bg-[#C9A45C]/20 text-[#E0C07E] border border-[#C9A45C]/40"
                  }`}
                >
                  {client.billing_currency} Ledger
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold uppercase">
                  {client.status}
                </span>
              </div>

              <h2 className="text-xl font-bold text-white truncate">{client.legal_name}</h2>
              <div className="flex items-center gap-2 text-xs text-[#D5D1C7]">
                <span className="capitalize">{client.client_type.replace("_", " ")}</span>
                <span>•</span>
                <span>Assigned: {client.assigned_partner}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-2 px-6 border-b border-[#E8E5DD] bg-[#F8F7F3]">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`py-3 px-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === "overview"
                  ? "border-[#2147FF] text-[#2147FF]"
                  : "border-transparent text-[#697386] hover:text-[#20242C]"
              }`}
            >
              Entity & Tax Profile
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("finance")}
              className={`py-3 px-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === "finance"
                  ? "border-[#2147FF] text-[#2147FF]"
                  : "border-transparent text-[#697386] hover:text-[#20242C]"
              }`}
            >
              Financial Ledger
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("contacts")}
              className={`py-3 px-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === "contacts"
                  ? "border-[#2147FF] text-[#2147FF]"
                  : "border-transparent text-[#697386] hover:text-[#20242C]"
              }`}
            >
              Contacts Directory ({client.contacts?.length || 0})
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* TAB 1: OVERVIEW & ENTITY DETAILS */}
            {activeTab === "overview" && (
              <div className="space-y-5">
                {/* Tax ID & Registrations */}
                <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-3">
                  <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-[#2147FF]" />
                    <span>Statutory & Tax Identification</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#697386] text-[11px] block">
                        {client.billing_currency === "USD" ? "US Tax ID (EIN)" : "GSTIN (India)"}
                      </span>
                      <span className="font-mono font-bold text-[#20242C]">
                        {client.tax_id || "Unspecified"}
                      </span>
                    </div>

                    {client.pan_number && (
                      <div>
                        <span className="text-[#697386] text-[11px] block">PAN Number</span>
                        <span className="font-mono font-bold text-[#20242C]">
                          {client.pan_number}
                        </span>
                      </div>
                    )}

                    <div>
                      <span className="text-[#697386] text-[11px] block">Primary Currency</span>
                      <span className="font-bold text-[#20242C]">
                        {client.billing_currency === "USD" ? "USD — US Dollar ($)" : "INR — Indian Rupee (₹)"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[#697386] text-[11px] block">Registration Date</span>
                      <span className="text-[#20242C]">
                        {new Date(client.created_at).toLocaleDateString([], {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Registered Address */}
                <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] space-y-2 text-xs">
                  <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#C9A45C]" />
                    <span>Official Billing Address</span>
                  </h3>
                  <div className="text-[#20242C] space-y-0.5">
                    {client.billing_address_line1 && <div>{client.billing_address_line1}</div>}
                    <div>
                      {[client.billing_city, client.billing_state, client.billing_postal_code]
                        .filter(Boolean)
                        .join(", ")}
                    </div>
                    <div className="font-semibold text-[#697386]">{client.billing_country}</div>
                  </div>
                </div>

                {/* Scope Notes */}
                {client.notes && (
                  <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] space-y-1.5 text-xs">
                    <span className="text-[11px] font-bold text-[#697386] uppercase tracking-wider block">
                      Account Notes & Scope
                    </span>
                    <p className="text-[#20242C] leading-relaxed">{client.notes}</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: FINANCIAL SNAPSHOT */}
            {activeTab === "finance" && (
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD]">
                    <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                      Invoiced Total
                    </span>
                    <div className="text-xl font-bold font-mono text-[#20242C] mt-1">
                      {client.billing_currency === "USD" ? "$" : "₹"}0.00
                    </div>
                    <span className="text-[10px] text-[#697386]">0 Invoices</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD]">
                    <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                      Payments Recorded
                    </span>
                    <div className="text-xl font-bold font-mono text-emerald-600 mt-1">
                      {client.billing_currency === "USD" ? "$" : "₹"}0.00
                    </div>
                    <span className="text-[10px] text-[#697386]">0 Settlements</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD]">
                    <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
                      Balance Due
                    </span>
                    <div className="text-xl font-bold font-mono text-[#20242C] mt-1">
                      {client.billing_currency === "USD" ? "$" : "₹"}0.00
                    </div>
                    <span className="text-[10px] text-emerald-600 font-semibold">Account Current</span>
                  </div>
                </div>

                {/* Ledger Integration Guard */}
                <div className="p-4 rounded-xl bg-[#EEF2FF] border border-[#2147FF]/20 text-xs text-[#2147FF] space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
                    <span>Dual-Currency Isolation Enforced</span>
                  </div>
                  <p className="text-[11px] text-[#2147FF]/80 leading-relaxed">
                    This account is registered for <strong>{client.billing_currency}</strong> billing.
                    Invoices and payment allocations generated in Phase 4 and Phase 5 will be strictly locked to {client.billing_currency}.
                  </p>
                </div>

                {/* Quick Link to Invoicing in Phase 4 */}
                <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-[#20242C]">Issue New Invoice</h4>
                    <p className="text-[11px] text-[#697386]">
                      Ready for Phase 4 Dual-Currency Invoicing Engine
                    </p>
                  </div>
                  <Link
                    href="/invoices"
                    className="px-3 py-1.5 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Go to Invoices</span>
                  </Link>
                </div>
              </div>
            )}

            {/* TAB 3: CONTACTS DIRECTORY */}
            {activeTab === "contacts" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                    Associated Stakeholders
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAddContact(!showAddContact)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#20242C] text-white text-xs font-semibold hover:bg-[#2C323D] transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{showAddContact ? "Cancel" : "Add Contact"}</span>
                  </button>
                </div>

                {/* Add Contact Sub-Form */}
                {showAddContact && (
                  <form onSubmit={handleCreateContact} className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-3">
                    <h4 className="text-xs font-bold text-[#20242C]">New Stakeholder Details</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Full Name *"
                        className="px-3 py-1.5 rounded-lg border border-[#D5D1C7] bg-white outline-none"
                      />
                      <input
                        type="text"
                        value={contactRole}
                        onChange={(e) => setContactRole(e.target.value)}
                        placeholder="Title / Role (e.g. CFO)"
                        className="px-3 py-1.5 rounded-lg border border-[#D5D1C7] bg-white outline-none"
                      />
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="Email Address *"
                        className="px-3 py-1.5 rounded-lg border border-[#D5D1C7] bg-white outline-none"
                      />
                      <input
                        type="text"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="Phone Number"
                        className="px-3 py-1.5 rounded-lg border border-[#D5D1C7] bg-white outline-none"
                      />
                    </div>
                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-[#2147FF] text-white text-xs font-semibold shadow-xs"
                      >
                        Save Contact
                      </button>
                    </div>
                  </form>
                )}

                {/* Contacts List */}
                <div className="space-y-2.5">
                  {client.contacts?.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-white border border-[#E8E5DD] flex items-center justify-between"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#20242C]">{c.full_name}</span>
                          {c.is_primary && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#2147FF] font-bold uppercase">
                              Primary Contact
                            </span>
                          )}
                        </div>
                        {c.title_role && (
                          <div className="text-[11px] text-[#697386] font-medium">{c.title_role}</div>
                        )}
                        <div className="flex items-center gap-3 text-xs text-[#697386] pt-1">
                          <a href={`mailto:${c.email}`} className="text-[#2147FF] hover:underline flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            <span>{c.email}</span>
                          </a>
                          {c.phone && (
                            <span className="flex items-center gap-1 text-[#20242C]">
                              <Phone className="w-3 h-3 text-[#697386]" />
                              <span>{c.phone}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
