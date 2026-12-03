"use client";

import { useState } from "react";
import {
  Building2,
  Plus,
  Search,
  Filter,
  DollarSign,
  ShieldCheck,
  Mail,
  MapPin,
  ExternalLink,
  Sparkles,
  Users,
  ChevronRight,
} from "lucide-react";
import { Client, ClientType, ClientContact } from "@/lib/types/client";
import { CreateClientModal } from "@/components/clients/create-client-modal";
import { ClientDetailDrawer } from "@/components/clients/client-detail-drawer";
import { useAppStore } from "@/lib/store";

export default function ClientsPage() {
  const { state, dispatch } = useAppStore();
  const { clients } = state;

  const [searchQuery, setSearchQuery] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState<"ALL" | "USD" | "INR">("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | ClientType>("ALL");

  // Drawer & Modal state
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const selectedClient = selectedClientId ? clients.find((c) => c.id === selectedClientId) || null : null;

  // Filter clients
  const filteredClients = clients.filter((client) => {
    const matchesCurrency =
      currencyFilter === "ALL" || client.billing_currency === currencyFilter;
    const matchesType = typeFilter === "ALL" || client.client_type === typeFilter;
    const matchesSearch =
      !searchQuery ||
      client.legal_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.client_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.primary_contact_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client.tax_id && client.tax_id.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCurrency && matchesType && matchesSearch;
  });

  // Calculate Metrics
  const activeClientsCount = clients.filter((c) => c.status === "active").length;
  const usdClientsCount = clients.filter((c) => c.billing_currency === "USD").length;
  const inrClientsCount = clients.filter((c) => c.billing_currency === "INR").length;
  const corporateCount = clients.filter(
    (c) => c.client_type === "corporate" || c.client_type === "cpa_firm"
  ).length;

  // Handler: Select client to inspect
  const handleSelectClient = (client: Client) => {
    setSelectedClientId(client.id);
    setIsDetailOpen(true);
  };

  // Handler: Add new client
  const handleCreateClient = (
    clientData: Omit<Client, "id" | "client_code" | "created_at" | "updated_at">
  ) => {
    dispatch({
      type: "CLIENT_ADD",
      payload: clientData,
    });
    setIsCreateModalOpen(false);
  };

  // Handler: Add contact to client
  const handleAddContact = (
    clientId: string,
    contactData: Omit<ClientContact, "id" | "client_id" | "created_at">
  ) => {
    dispatch({
      type: "CLIENT_ADD_CONTACT",
      payload: { clientId, contact: contactData },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Active Clients */}
        <div className="bg-white rounded-xl p-4 border border-[#E8E5DD] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#697386]">
              Active Clients
            </span>
            <div className="text-2xl font-bold text-[#20242C]">{activeClientsCount}</div>
            <div className="text-[11px] text-[#697386]">Retained corporate & private</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex items-center justify-center text-[#20242C]">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        {/* Corporate & CPA Firm Accounts */}
        <div className="bg-white rounded-xl p-4 border border-[#E8E5DD] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#697386]">
              Institutional Entities
            </span>
            <div className="text-2xl font-bold text-[#20242C]">{corporateCount}</div>
            <div className="text-[11px] text-[#697386]">Corporates & CPA Partners</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] flex items-center justify-center text-[#20242C]">
            <Users className="w-5 h-5 text-[#2147FF]" />
          </div>
        </div>

        {/* USD Accounts */}
        <div className="bg-white rounded-xl p-4 border border-[#E8E5DD] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2147FF] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2147FF]" />
              USD Accounts
            </span>
            <div className="text-2xl font-bold font-mono text-[#20242C]">
              {usdClientsCount} Clients
            </div>
            <div className="text-[11px] text-[#697386]">US & Int'l tax ledgers</div>
          </div>
          <div className="text-[10px] font-mono px-2 py-1 rounded bg-[#EEF2FF] text-[#2147FF] font-bold">
            USD ($)
          </div>
        </div>

        {/* INR Accounts */}
        <div className="bg-white rounded-xl p-4 border border-[#E8E5DD] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9A45C] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C9A45C]" />
              INR Accounts
            </span>
            <div className="text-2xl font-bold font-mono text-[#20242C]">
              {inrClientsCount} Clients
            </div>
            <div className="text-[11px] text-[#697386]">GSTIN & ARN-278052</div>
          </div>
          <div className="text-[10px] font-mono px-2 py-1 rounded bg-[#FBF7EE] text-[#C9A45C] font-bold border border-[#C9A45C]/30">
            INR (₹)
          </div>
        </div>
      </div>

      {/* Main Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Title & Scope */}
        <div>
          <h2 className="text-xl font-bold text-[#20242C]">Client Directory</h2>
          <p className="text-xs text-[#697386]">
            Profiles, tax registrations, contact rosters, and financial accounts.
          </p>
        </div>

        {/* Filters & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Currency Filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E8E5DD] text-xs shadow-xs">
            {(["ALL", "USD", "INR"] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrencyFilter(curr)}
                className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                  currencyFilter === curr
                    ? curr === "USD"
                      ? "bg-[#2147FF] text-white shadow-xs"
                      : curr === "INR"
                      ? "bg-[#C9A45C] text-white shadow-xs"
                      : "bg-[#20242C] text-white shadow-xs"
                    : "text-[#697386] hover:text-[#20242C]"
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          {/* Account Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "ALL" | ClientType)}
            className="px-3 py-1.5 text-xs rounded-xl border border-[#E8E5DD] bg-white outline-none text-[#20242C] shadow-xs"
          >
            <option value="ALL">All Account Types</option>
            <option value="corporate">Corporates</option>
            <option value="cpa_firm">CPA Firms</option>
            <option value="family_office">Family Offices</option>
            <option value="individual">Individuals</option>
          </select>

          {/* Search Box */}
          <div className="relative flex-1 sm:flex-initial min-w-[140px]">
            <Search className="w-3.5 h-3.5 text-[#697386] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clients, tax IDs..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#E8E5DD] bg-white focus:border-[#2147FF] outline-none sm:w-56 shadow-xs"
            />
          </div>

          {/* "+ Add Client" Button */}
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client</span>
          </button>
        </div>
      </div>

      {/* Clients Table Registry & Mobile Card View */}
      <div className="bg-white rounded-2xl border border-[#E8E5DD] shadow-xs overflow-hidden">
        {/* Mobile View: High-Density Interactive Cards */}
        <div className="md:hidden divide-y divide-[#E8E5DD]">
          {filteredClients.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#697386] italic">
              No matching clients found.
            </div>
          ) : (
            filteredClients.map((client) => (
              <div
                key={client.id}
                onClick={() => handleSelectClient(client)}
                className="p-4 space-y-3 bg-white hover:bg-[#F8F7F3] active:bg-[#F2EFE9] transition-colors cursor-pointer"
              >
                {/* Header: Code + Status + Currency */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#F8F7F3] border border-[#E8E5DD] text-[#20242C]">
                      {client.client_code}
                    </span>
                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                        client.billing_currency === "USD"
                          ? "bg-[#EEF2FF] text-[#2147FF]"
                          : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                      }`}
                    >
                      {client.billing_currency === "USD" ? "USD ($)" : "INR (₹)"}
                    </span>
                  </div>

                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      client.status === "active"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {client.status}
                  </span>
                </div>

                {/* Entity & Location */}
                <div>
                  <h4 className="text-xs font-bold text-[#20242C]">{client.legal_name}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-[#697386] capitalize mt-0.5">
                    <span>{client.client_type.replace("_", " ")}</span>
                    {client.billing_city && (
                      <>
                        <span>•</span>
                        <span>{client.billing_city}, {client.billing_country}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Contact & Partner */}
                <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-xs">
                  <div>
                    <span className="text-[10px] text-[#697386] block font-semibold">Primary Contact</span>
                    <span className="font-bold text-[#20242C]">{client.primary_contact_name}</span>
                    <span className="text-[10px] text-[#697386] block">{client.email}</span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-[#697386] block font-semibold">Partner</span>
                    <span className="font-medium text-[#20242C] text-[11px]">{client.assigned_partner}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectClient(client);
                      }}
                      className="mt-1 px-2.5 py-1 rounded-lg bg-[#20242C] text-white text-[10px] font-bold inline-flex items-center gap-1"
                    >
                      <span>Profile</span>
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
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F7F3] border-b border-[#E8E5DD] text-[#697386] font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5">Code & Entity</th>
                <th className="p-3.5">Account Type</th>
                <th className="p-3.5">Primary Contact</th>
                <th className="p-3.5">Billing Currency</th>
                <th className="p-3.5">Tax Registration</th>
                <th className="p-3.5">Partner</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DD]">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-xs text-[#697386] italic">
                    No matching clients found.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    onClick={() => handleSelectClient(client)}
                    className="hover:bg-[#F8F7F3]/60 cursor-pointer transition-colors"
                  >
                    {/* Code & Entity */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F8F7F3] border border-[#E8E5DD] text-[#20242C]">
                          {client.client_code}
                        </span>
                        <span className="font-bold text-xs text-[#20242C]">
                          {client.legal_name}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#697386] pl-0.5 mt-0.5">
                        {client.billing_city ? `${client.billing_city}, ` : ""}
                        {client.billing_country}
                      </div>
                    </td>

                    {/* Account Type */}
                    <td className="p-3.5 text-[#20242C] capitalize">
                      {client.client_type.replace("_", " ")}
                    </td>

                    {/* Primary Contact */}
                    <td className="p-3.5">
                      <div className="font-semibold text-[#20242C]">{client.primary_contact_name}</div>
                      <div className="text-[11px] text-[#697386]">{client.email}</div>
                    </td>

                    {/* Billing Currency */}
                    <td className="p-3.5">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          client.billing_currency === "USD"
                            ? "bg-[#EEF2FF] text-[#2147FF]"
                            : "bg-[#FBF7EE] text-[#C9A45C] border border-[#C9A45C]/30"
                        }`}
                      >
                        {client.billing_currency === "USD" ? "USD ($)" : "INR (₹)"}
                      </span>
                    </td>

                    {/* Tax ID */}
                    <td className="p-3.5 font-mono text-[11px] text-[#20242C]">
                      {client.tax_id || "—"}
                    </td>

                    {/* Assigned Partner */}
                    <td className="p-3.5 text-[#697386]">{client.assigned_partner}</td>

                    {/* Status */}
                    <td className="p-3.5">
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          client.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {client.status}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectClient(client);
                        }}
                        className="px-2.5 py-1 rounded text-xs font-semibold text-[#2147FF] hover:bg-[#EEF2FF] transition-colors"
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

      {/* Client Detail Drawer */}
      <ClientDetailDrawer
        client={selectedClient}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onAddContact={handleAddContact}
      />

      {/* Create Client Modal */}
      <CreateClientModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateClient={handleCreateClient}
      />
    </div>
  );
}
