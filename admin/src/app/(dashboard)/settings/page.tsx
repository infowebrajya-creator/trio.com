'use client';

import React, { useState } from 'react';
import {
  Building2,
  Landmark,
  FileSpreadsheet,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  Database,
  ExternalLink,
  Download,
  Key,
  Globe,
  DollarSign,
  Percent,
} from 'lucide-react';
import { INITIAL_INVOICES } from '@/lib/mock-data/invoices';
import { INITIAL_PAYMENTS } from '@/lib/mock-data/payments';
import { INITIAL_CLIENTS } from '@/lib/mock-data/clients';
import { INITIAL_LEADS, INITIAL_ENQUIRIES } from '@/lib/mock-data/crm';
import { INITIAL_TEAM_MEMBERS, INITIAL_AUDIT_LOGS } from '@/lib/mock-data/team';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'entity' | 'banking' | 'invoicing' | 'supabase' | 'backup'>('entity');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form State
  const [entityState, setEntityState] = useState({
    firmName: 'Trust Trio & Associates LLP',
    regNumber: 'ARN-278052',
    gstin: '07AAAAA0000A1Z5',
    pan: 'AAACT0000A',
    address: 'Level 14, DLF Cyber City, Tower C, Gurugram, Haryana 122002, India',
    billingEmail: 'billing@trusttrio.com',
    supportPhone: '+91 11 4050 0000',
    websiteUrl: 'https://trusttrio.com',
  });

  const [bankingState, setBankingState] = useState({
    // Domestic INR
    inrBankName: 'HDFC Bank Ltd',
    inrAccountName: 'Trust Trio & Associates LLP',
    inrAccountNumber: '50200012345678',
    inrIfsc: 'HDFC0000123',
    inrBranch: 'Connaught Place, New Delhi',
    // International USD
    usdBankName: 'HDFC Bank Ltd, Mumbai Treasury Branch',
    usdSwift: 'HDFCINBBXXX',
    usdAccountName: 'Trust Trio & Associates LLP',
    usdAccountNumber: '50200087654321',
    usdCorrespondent: 'Citibank N.A., New York (SWIFT: CITIUS33)',
  });

  const [invoicingState, setInvoicingState] = useState({
    usdPrefix: 'INV-USD-2026-',
    inrPrefix: 'INV-INR-2026-',
    clientPrefix: 'TT-2026-',
    defaultPaymentTerms: 'Net 15 Days',
    sacCode: '998231',
    gstRate: '18',
    lateFeePercentage: '0.0',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  const handleDownloadBackup = () => {
    const backupPayload = {
      firm: entityState,
      banking: bankingState,
      invoicing: invoicingState,
      clients: INITIAL_CLIENTS,
      invoices: INITIAL_INVOICES,
      payments: INITIAL_PAYMENTS,
      leads: INITIAL_LEADS,
      enquiries: INITIAL_ENQUIRIES,
      team: INITIAL_TEAM_MEMBERS,
      audit_logs: INITIAL_AUDIT_LOGS,
      exported_at: new Date().toISOString(),
      version: '1.0.0-phase7',
    };

    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trust_trio_admin_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#20242C] tracking-tight">Firm Settings & System Setup</h1>
            <span className="px-2 py-0.5 rounded-full bg-[#2147FF]/10 text-[#2147FF] text-[10px] font-bold border border-[#2147FF]/20">
              Admin Configuration
            </span>
          </div>
          <p className="text-xs text-[#697386] mt-0.5">
            Legal corporate identity, multi-currency wire coordinates, tax schedules, and Supabase security infrastructure.
          </p>
        </div>

        {saveSuccess && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Firm parameters successfully updated!</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-[#E8E5DD] flex items-center gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('entity')}
          className={`pb-3 text-xs font-bold transition-colors whitespace-nowrap relative flex items-center gap-1.5 ${
            activeTab === 'entity' ? 'text-[#2147FF]' : 'text-[#697386] hover:text-[#20242C]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Legal Entity</span>
          {activeTab === 'entity' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2147FF]" />}
        </button>

        <button
          onClick={() => setActiveTab('banking')}
          className={`pb-3 text-xs font-bold transition-colors whitespace-nowrap relative flex items-center gap-1.5 ${
            activeTab === 'banking' ? 'text-[#2147FF]' : 'text-[#697386] hover:text-[#20242C]'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          <span>Wire Coordinates (USD & INR)</span>
          {activeTab === 'banking' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2147FF]" />}
        </button>

        <button
          onClick={() => setActiveTab('invoicing')}
          className={`pb-3 text-xs font-bold transition-colors whitespace-nowrap relative flex items-center gap-1.5 ${
            activeTab === 'invoicing' ? 'text-[#2147FF]' : 'text-[#697386] hover:text-[#20242C]'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Invoicing & Taxes</span>
          {activeTab === 'invoicing' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2147FF]" />}
        </button>

        <button
          onClick={() => setActiveTab('supabase')}
          className={`pb-3 text-xs font-bold transition-colors whitespace-nowrap relative flex items-center gap-1.5 ${
            activeTab === 'supabase' ? 'text-[#2147FF]' : 'text-[#697386] hover:text-[#20242C]'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Supabase Infrastructure</span>
          {activeTab === 'supabase' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2147FF]" />}
        </button>

        <button
          onClick={() => setActiveTab('backup')}
          className={`pb-3 text-xs font-bold transition-colors whitespace-nowrap relative flex items-center gap-1.5 ${
            activeTab === 'backup' ? 'text-[#2147FF]' : 'text-[#697386] hover:text-[#20242C]'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Firm Data Snapshot</span>
          {activeTab === 'backup' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2147FF]" />}
        </button>
      </div>

      {/* TAB 1: LEGAL ENTITY */}
      {activeTab === 'entity' && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white rounded-xl p-6 border border-[#E8E5DD] shadow-xs space-y-5">
            <h3 className="text-sm font-bold text-[#20242C] border-b border-[#E8E5DD] pb-3">
              Statutory Corporate Entity
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Legal Firm Name</label>
                <input
                  type="text"
                  value={entityState.firmName}
                  onChange={(e) => setEntityState({ ...entityState, firmName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">AMFI ARN Registration Code</label>
                <input
                  type="text"
                  value={entityState.regNumber}
                  onChange={(e) => setEntityState({ ...entityState, regNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Goods & Services Tax (GSTIN)</label>
                <input
                  type="text"
                  value={entityState.gstin}
                  onChange={(e) => setEntityState({ ...entityState, gstin: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Permanent Account Number (PAN)</label>
                <input
                  type="text"
                  value={entityState.pan}
                  onChange={(e) => setEntityState({ ...entityState, pan: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#20242C] block mb-1">Registered Statutory Office</label>
              <textarea
                rows={2}
                value={entityState.address}
                onChange={(e) => setEntityState({ ...entityState, address: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Billing Dispatch Email</label>
                <input
                  type="email"
                  value={entityState.billingEmail}
                  onChange={(e) => setEntityState({ ...entityState, billingEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Principal Telephone</label>
                <input
                  type="text"
                  value={entityState.supportPhone}
                  onChange={(e) => setEntityState({ ...entityState, supportPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Public Website Endpoint</label>
                <input
                  type="text"
                  value={entityState.websiteUrl}
                  onChange={(e) => setEntityState({ ...entityState, websiteUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1835CC] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Firm Identity</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: BANKING & WIRE INSTRUCTIONS */}
      {activeTab === 'banking' && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Domestic INR */}
            <div className="bg-white rounded-xl p-6 border border-[#E8E5DD] shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
                <div className="flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#00875A]" />
                  <h3 className="text-sm font-bold text-[#20242C]">Domestic INR Settlement Account</h3>
                </div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ₹ INR
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#20242C] block mb-1">Beneficiary Bank</label>
                  <input
                    type="text"
                    value={bankingState.inrBankName}
                    onChange={(e) => setBankingState({ ...bankingState, inrBankName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#20242C] block mb-1">Account Holder Name</label>
                  <input
                    type="text"
                    value={bankingState.inrAccountName}
                    onChange={(e) => setBankingState({ ...bankingState, inrAccountName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#20242C] block mb-1">Current Account Number</label>
                  <input
                    type="text"
                    value={bankingState.inrAccountNumber}
                    onChange={(e) => setBankingState({ ...bankingState, inrAccountNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#20242C] block mb-1">IFSC Code</label>
                    <input
                      type="text"
                      value={bankingState.inrIfsc}
                      onChange={(e) => setBankingState({ ...bankingState, inrIfsc: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#20242C] block mb-1">Bank Branch</label>
                    <input
                      type="text"
                      value={bankingState.inrBranch}
                      onChange={(e) => setBankingState({ ...bankingState, inrBranch: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* International USD */}
            <div className="bg-white rounded-xl p-6 border border-[#E8E5DD] shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#2147FF]" />
                  <h3 className="text-sm font-bold text-[#20242C]">International USD Wire Coordinates</h3>
                </div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  $ USD
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#20242C] block mb-1">Beneficiary Bank & Treasury</label>
                  <input
                    type="text"
                    value={bankingState.usdBankName}
                    onChange={(e) => setBankingState({ ...bankingState, usdBankName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#20242C] block mb-1">SWIFT / BIC Code</label>
                    <input
                      type="text"
                      value={bankingState.usdSwift}
                      onChange={(e) => setBankingState({ ...bankingState, usdSwift: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#20242C] block mb-1">USD Account Number</label>
                    <input
                      type="text"
                      value={bankingState.usdAccountNumber}
                      onChange={(e) => setBankingState({ ...bankingState, usdAccountNumber: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#20242C] block mb-1">Beneficiary Name</label>
                  <input
                    type="text"
                    value={bankingState.usdAccountName}
                    onChange={(e) => setBankingState({ ...bankingState, usdAccountName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#20242C] block mb-1">US Intermediary / Correspondent Bank</label>
                  <input
                    type="text"
                    value={bankingState.usdCorrespondent}
                    onChange={(e) => setBankingState({ ...bankingState, usdCorrespondent: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1835CC] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Update Wire Coordinates</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: INVOICING & TAXES */}
      {activeTab === 'invoicing' && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white rounded-xl p-6 border border-[#E8E5DD] shadow-xs space-y-5">
            <h3 className="text-sm font-bold text-[#20242C] border-b border-[#E8E5DD] pb-3">
              Invoice Prefixes & Statutory Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">USD Invoice Number Sequence</label>
                <input
                  type="text"
                  value={invoicingState.usdPrefix}
                  onChange={(e) => setInvoicingState({ ...invoicingState, usdPrefix: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
                <span className="text-[10px] text-[#697386] mt-1 block">Yields INV-USD-2026-001</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">INR Invoice Number Sequence</label>
                <input
                  type="text"
                  value={invoicingState.inrPrefix}
                  onChange={(e) => setInvoicingState({ ...invoicingState, inrPrefix: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
                <span className="text-[10px] text-[#697386] mt-1 block">Yields INV-INR-2026-001</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Client Identification Code</label>
                <input
                  type="text"
                  value={invoicingState.clientPrefix}
                  onChange={(e) => setInvoicingState({ ...invoicingState, clientPrefix: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
                <span className="text-[10px] text-[#697386] mt-1 block">Yields TT-2026-001</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Service Accounting Code (SAC)</label>
                <input
                  type="text"
                  value={invoicingState.sacCode}
                  onChange={(e) => setInvoicingState({ ...invoicingState, sacCode: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-mono font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
                <span className="text-[10px] text-[#697386] mt-1 block">SAC 998231: Consulting & Advisory</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Applicable GST Rate (%)</label>
                <input
                  type="number"
                  value={invoicingState.gstRate}
                  onChange={(e) => setInvoicingState({ ...invoicingState, gstRate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
                <span className="text-[10px] text-[#697386] mt-1 block">18% (9% CGST + 9% SGST or 18% IGST)</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#20242C] block mb-1">Default Payment Terms</label>
                <select
                  value={invoicingState.defaultPaymentTerms}
                  onChange={(e) => setInvoicingState({ ...invoicingState, defaultPaymentTerms: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden bg-white"
                >
                  <option value="Net 15 Days">Net 15 Days</option>
                  <option value="Net 30 Days">Net 30 Days</option>
                  <option value="Due Upon Receipt">Due Upon Receipt</option>
                  <option value="Net 45 Days">Net 45 Days</option>
                </select>
                <span className="text-[10px] text-[#697386] mt-1 block">Applied to newly created invoices</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1835CC] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Invoicing Defaults</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: SUPABASE INFRASTRUCTURE */}
      {activeTab === 'supabase' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 border border-[#E8E5DD] shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[#E8E5DD] pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#2147FF]" />
                <h3 className="text-sm font-bold text-[#20242C]">Supabase Architecture & Connectivity</h3>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Dual-Mode Active (Local Preview + Supabase SSR Ready)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-[#E8E5DD] bg-[#F8F7F3] space-y-2">
                <span className="text-[11px] font-bold text-[#20242C] block">Environment Variable Status</span>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#697386]">NEXT_PUBLIC_SUPABASE_URL</span>
                    <span className="font-mono text-[11px] text-[#20242C] font-semibold bg-white px-2 py-0.5 rounded border border-[#E8E5DD]">
                      Configured in .env.local
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#697386]">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>
                    <span className="font-mono text-[11px] text-[#20242C] font-semibold bg-white px-2 py-0.5 rounded border border-[#E8E5DD]">
                      Configured in .env.local
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#697386]">SUPABASE_SERVICE_ROLE_KEY</span>
                    <span className="font-mono text-[11px] text-[#697386] italic bg-white px-2 py-0.5 rounded border border-[#E8E5DD]">
                      Optional (Server-side bypass)
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#E8E5DD] bg-[#F8F7F3] space-y-2">
                <span className="text-[11px] font-bold text-[#20242C] block">Public Ingestion Endpoint Health</span>
                <p className="text-xs text-[#697386] leading-relaxed">
                  The blind ingestion endpoint for public website enquiries is active at:
                </p>
                <div className="p-2 rounded bg-white border border-[#E8E5DD] font-mono text-[11px] text-[#2147FF] font-semibold">
                  POST /api/public/enquiry
                </div>
                <div className="flex items-center gap-2 text-[10px] text-[#00875A] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Honeypot protection (`_hp`), CORS validation, and zero-leak RLS verified.</span>
                </div>
              </div>
            </div>

            {/* Migration Manifest */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-[#20242C] uppercase tracking-wider">
                SQL Migration Manifest (admin/supabase/migrations/)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg border border-[#E8E5DD] bg-white">
                  <div className="font-mono text-[11px] font-bold text-[#20242C]">01_leads_crm.sql</div>
                  <div className="text-[10px] text-[#697386] mt-0.5">Enquiries, leads, pipeline stages, RLS</div>
                </div>
                <div className="p-3 rounded-lg border border-[#E8E5DD] bg-white">
                  <div className="font-mono text-[11px] font-bold text-[#20242C]">02_clients.sql</div>
                  <div className="text-[10px] text-[#697386] mt-0.5">Clients, legal contacts, zero-anon access</div>
                </div>
                <div className="p-3 rounded-lg border border-[#E8E5DD] bg-white">
                  <div className="font-mono text-[11px] font-bold text-[#20242C]">03_invoices.sql</div>
                  <div className="text-[10px] text-[#697386] mt-0.5">USD & INR invoices, GST breakdown, void audit</div>
                </div>
                <div className="p-3 rounded-lg border border-[#E8E5DD] bg-white">
                  <div className="font-mono text-[11px] font-bold text-[#20242C]">04_payments_aging.sql</div>
                  <div className="text-[10px] text-[#697386] mt-0.5">Payment receipts, FIFO allocation matrix</div>
                </div>
                <div className="p-3 rounded-lg border border-[#E8E5DD] bg-white">
                  <div className="font-mono text-[11px] font-bold text-[#20242C]">05_team_audit.sql</div>
                  <div className="text-[10px] text-[#697386] mt-0.5">Team RBAC profiles, append-only audit trail</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BACKUP & DATA SNAPSHOT */}
      {activeTab === 'backup' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 border border-[#E8E5DD] shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2147FF]/10 text-[#2147FF] flex items-center justify-center border border-[#2147FF]/20">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#20242C]">Firm Snapshot & Regulatory Archive</h3>
                <p className="text-xs text-[#697386]">
                  Download complete JSON snapshot of all invoices, payments, client master records, CRM deals, and immutable audit logs.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#697386]">
                <span>Invoices in Snapshot:</span>
                <span className="font-mono font-bold text-[#20242C]">{INITIAL_INVOICES.length}</span>
              </div>
              <div className="flex items-center justify-between text-[#697386]">
                <span>Payment Receipts in Snapshot:</span>
                <span className="font-mono font-bold text-[#20242C]">{INITIAL_PAYMENTS.length}</span>
              </div>
              <div className="flex items-center justify-between text-[#697386]">
                <span>Client Master Accounts:</span>
                <span className="font-mono font-bold text-[#20242C]">{INITIAL_CLIENTS.length}</span>
              </div>
              <div className="flex items-center justify-between text-[#697386]">
                <span>Immutable Audit Logs:</span>
                <span className="font-mono font-bold text-[#20242C]">{INITIAL_AUDIT_LOGS.length}</span>
              </div>
            </div>

            <button
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#20242C] hover:bg-[#15171C] text-white text-xs font-bold transition-all shadow-xs"
            >
              <Download className="w-4 h-4 text-[#C9A45C]" />
              <span>Download Complete Firm JSON Snapshot</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
