'use client';

import React, { useState } from 'react';
import { X, UserPlus, Shield, Check, Mail, User, Phone, Building2 } from 'lucide-react';
import { TeamMember, TeamRole, ROLE_DEFINITIONS } from '@/lib/types/team';

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (member: TeamMember) => void;
}

export function InviteMemberModal({ isOpen, onClose, onInvite }: InviteMemberModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Private Wealth Advisory');
  const [role, setRole] = useState<TeamRole>('operations_staff');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setError('Please provide full legal name and official email address.');
      return;
    }

    if (!email.includes('@')) {
      setError('Please provide a valid email format.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const newMember: TeamMember = {
      id: `team-${Date.now()}`,
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || null,
      department,
      role,
      status: 'invited',
      last_sign_in_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setTimeout(() => {
      onInvite(newMember);
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  const selectedRoleDef = ROLE_DEFINITIONS[role];

  return (
    <div className="fixed inset-0 z-50 bg-[#20242C]/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-xl rounded-2xl border border-[#E8E5DD] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 bg-[#20242C] text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-[#C9A45C] border border-white/10">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Invite Team Member</h3>
              <p className="text-xs text-white/60">Provision RBAC role and dispatch activation credentials</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-[#20242C] block mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-2.5 text-[#697386]" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Singhal"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF] focus:ring-1 focus:ring-[#2147FF]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#20242C] block mb-1">
                Work Email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-[#697386]" />
                <input
                  type="email"
                  required
                  placeholder="v.singhal@trusttrio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF] focus:ring-1 focus:ring-[#2147FF]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-[#20242C] block mb-1">
                Department
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3 top-2.5 text-[#697386]" />
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF] bg-white"
                >
                  <option value="Executive Leadership">Executive Leadership</option>
                  <option value="Finance & Treasury">Finance & Treasury</option>
                  <option value="Private Wealth Advisory">Private Wealth Advisory</option>
                  <option value="Global Cross-Border Practice">Global Cross-Border Practice</option>
                  <option value="Corporate Advisory">Corporate Advisory</option>
                  <option value="Statutory & Regulatory Audit">Statutory & Regulatory Audit</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#20242C] block mb-1">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-2.5 text-[#697386]" />
                <input
                  type="tel"
                  placeholder="+91 98000 00000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
                />
              </div>
            </div>
          </div>

          {/* RBAC Role Selector */}
          <div>
            <label className="text-xs font-semibold text-[#20242C] block mb-2">
              Assign System Role (RBAC) <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(ROLE_DEFINITIONS) as TeamRole[]).map((r) => {
                const def = ROLE_DEFINITIONS[r];
                const isSelected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-[#2147FF] bg-[#2147FF]/5 ring-1 ring-[#2147FF]'
                        : 'border-[#E8E5DD] hover:border-[#D0CCC3] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#20242C]">{def.label}</span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-[#2147FF] text-white flex items-center justify-center text-[10px]">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>
                    <p className="text-[11px] text-[#697386] mt-1 line-clamp-2 leading-relaxed">
                      {def.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Permissions Matrix Preview */}
          <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-2.5">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#2147FF]" />
              <span className="text-xs font-bold text-[#20242C]">
                Security Privileges for {selectedRoleDef.label}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
              <div className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${selectedRoleDef.permissions.canManageTeam ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {selectedRoleDef.permissions.canManageTeam ? '✓' : '✕'}
                </div>
                <span className="text-[#697386]">Manage Team</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${selectedRoleDef.permissions.canCreateInvoice ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {selectedRoleDef.permissions.canCreateInvoice ? '✓' : '✕'}
                </div>
                <span className="text-[#697386]">Create Invoices</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${selectedRoleDef.permissions.canVoidInvoice ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {selectedRoleDef.permissions.canVoidInvoice ? '✓' : '✕'}
                </div>
                <span className="text-[#697386]">Void Invoices</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${selectedRoleDef.permissions.canRecordPayment ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {selectedRoleDef.permissions.canRecordPayment ? '✓' : '✕'}
                </div>
                <span className="text-[#697386]">Record Payments</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${selectedRoleDef.permissions.canReversePayment ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {selectedRoleDef.permissions.canReversePayment ? '✓' : '✕'}
                </div>
                <span className="text-[#697386]">Reverse Payments</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${selectedRoleDef.permissions.canManageClients ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {selectedRoleDef.permissions.canManageClients ? '✓' : '✕'}
                </div>
                <span className="text-[#697386]">Manage Clients</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${selectedRoleDef.permissions.canExportReports ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {selectedRoleDef.permissions.canExportReports ? '✓' : '✕'}
                </div>
                <span className="text-[#697386]">CSV Exports</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${selectedRoleDef.permissions.canEditFirmSettings ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {selectedRoleDef.permissions.canEditFirmSettings ? '✓' : '✕'}
                </div>
                <span className="text-[#697386]">Firm Settings</span>
              </div>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-3 border-t border-[#E8E5DD] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-[#E8E5DD] text-xs font-semibold text-[#697386] hover:bg-[#F8F7F3] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1835CC] text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Dispatching Invitation...' : 'Send Invitation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
