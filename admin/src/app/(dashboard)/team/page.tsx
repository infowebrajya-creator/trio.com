'use client';

import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  UserPlus,
  Search,
  Filter,
  Shield,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Eye,
  KeyRound,
  Lock,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';
import { TeamMember, AuditLog, TeamRole, TeamStatus, ROLE_DEFINITIONS } from '@/lib/types/team';
import { INITIAL_TEAM_MEMBERS, INITIAL_AUDIT_LOGS } from '@/lib/mock-data/team';
import { InviteMemberModal } from '@/components/team/invite-member-modal';
import { AuditDetailDrawer } from '@/components/team/audit-detail-drawer';

export default function TeamPage() {
  const [activeTab, setActiveTab] = useState<'roster' | 'audit' | 'matrix'>('roster');
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);

  // Invite Modal & Drawer State
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);

  // Roster Filters
  const [memberSearch, setMemberSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Audit Filters
  const [auditSearch, setAuditSearch] = useState('');
  const [resourceFilter, setResourceFilter] = useState<string>('all');

  // Handlers
  const handleInviteMember = (newMember: TeamMember) => {
    setTeamMembers((prev) => [newMember, ...prev]);

    // Append immutable audit log
    const newLog: AuditLog = {
      id: `aud-${Date.now().toString().slice(-4)}`,
      actor_name: 'Current Session Admin',
      actor_email: 'admin@trusttrio.com',
      action: 'TEAM_MEMBER_INVITED',
      resource_type: 'team',
      resource_id: newMember.id,
      summary: `Dispatched invitation to ${newMember.full_name} as ${ROLE_DEFINITIONS[newMember.role].label}`,
      details: {
        email: newMember.email,
        department: newMember.department,
        role: newMember.role,
      },
      ip_address: '127.0.0.1',
      user_agent: 'Local Next.js Admin Session',
      created_at: new Date().toISOString(),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const handleToggleStatus = (memberId: string) => {
    setTeamMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          const nextStatus: TeamStatus = m.status === 'active' ? 'suspended' : 'active';
          
          // Append audit log
          const newLog: AuditLog = {
            id: `aud-${Date.now().toString().slice(-4)}`,
            actor_name: 'Current Session Admin',
            actor_email: 'admin@trusttrio.com',
            action: nextStatus === 'suspended' ? 'TEAM_MEMBER_SUSPENDED' : 'TEAM_ROLE_CHANGED',
            resource_type: 'team',
            resource_id: m.id,
            summary: `Updated status for ${m.full_name} to ${nextStatus.toUpperCase()}`,
            details: { previous_status: m.status, new_status: nextStatus },
            ip_address: '127.0.0.1',
            created_at: new Date().toISOString(),
          };
          setAuditLogs((logs) => [newLog, ...logs]);

          return { ...m, status: nextStatus, updated_at: new Date().toISOString() };
        }
        return m;
      })
    );
  };

  const handleChangeRole = (memberId: string, newRole: TeamRole) => {
    setTeamMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          // Append audit log
          const newLog: AuditLog = {
            id: `aud-${Date.now().toString().slice(-4)}`,
            actor_name: 'Current Session Admin',
            actor_email: 'admin@trusttrio.com',
            action: 'TEAM_ROLE_CHANGED',
            resource_type: 'team',
            resource_id: m.id,
            summary: `Reassigned ${m.full_name} from ${ROLE_DEFINITIONS[m.role].label} to ${ROLE_DEFINITIONS[newRole].label}`,
            details: { previous_role: m.role, new_role: newRole },
            ip_address: '127.0.0.1',
            created_at: new Date().toISOString(),
          };
          setAuditLogs((logs) => [newLog, ...logs]);

          return { ...m, role: newRole, updated_at: new Date().toISOString() };
        }
        return m;
      })
    );
  };

  // Filtered Roster
  const filteredMembers = teamMembers.filter((m) => {
    const matchesSearch =
      m.full_name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.department.toLowerCase().includes(memberSearch.toLowerCase());
    const matchesRole = roleFilter === 'all' || m.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Filtered Audit Logs
  const filteredAuditLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.actor_name.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.resource_id.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.summary.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.action.toLowerCase().includes(auditSearch.toLowerCase());
    const matchesResource = resourceFilter === 'all' || log.resource_type === resourceFilter;
    return matchesSearch && matchesResource;
  });

  // KPI Calculations
  const activeMembersCount = teamMembers.filter((m) => m.status === 'active').length;
  const financeLeadersCount = teamMembers.filter((m) => m.role === 'super_admin' || m.role === 'finance_manager').length;
  const advisoryStaffCount = teamMembers.filter((m) => m.role === 'operations_staff').length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#20242C] tracking-tight">Team & Permissions</h1>
            <span className="px-2 py-0.5 rounded-full bg-[#00875A]/10 text-[#00875A] text-[10px] font-bold border border-[#00875A]/20">
              RBAC Hardened
            </span>
          </div>
          <p className="text-xs text-[#697386] mt-0.5">
            Role-Based Access Control, security role provisioning, and statutory immutable audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsInviteOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#2147FF] hover:bg-[#1835CC] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Team Member</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-1">
          <div className="flex items-center justify-between text-[#697386]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Team Roster</span>
            <Users className="w-4 h-4 text-[#2147FF]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#20242C]">{teamMembers.length}</span>
            <span className="text-xs text-[#00875A] font-semibold">{activeMembersCount} Active</span>
          </div>
          <p className="text-[10px] text-[#697386]">Staff accounts with role tokens</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-1">
          <div className="flex items-center justify-between text-[#697386]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Executive & Fiscal Authority</span>
            <Shield className="w-4 h-4 text-[#C9A45C]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#20242C]">{financeLeadersCount}</span>
            <span className="text-xs text-[#697386]">Super Admin & Finance</span>
          </div>
          <p className="text-[10px] text-[#697386]">Authorized to issue & void invoices</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-1">
          <div className="flex items-center justify-between text-[#697386]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Advisory & Operations</span>
            <KeyRound className="w-4 h-4 text-[#20242C]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#20242C]">{advisoryStaffCount}</span>
            <span className="text-xs text-[#697386]">Partners & Associates</span>
          </div>
          <p className="text-[10px] text-[#697386]">Lead qualification & client servicing</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E8E5DD] shadow-xs space-y-1">
          <div className="flex items-center justify-between text-[#697386]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Forensic Audit Events</span>
            <ShieldCheck className="w-4 h-4 text-[#00875A]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#20242C]">{auditLogs.length}</span>
            <span className="text-xs text-[#00875A] font-semibold">100% Append-Only</span>
          </div>
          <p className="text-[10px] text-[#697386]">Non-repudiable transaction trail</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-[#E8E5DD] flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setActiveTab('roster')}
            className={`pb-3 text-xs font-bold transition-colors relative ${
              activeTab === 'roster'
                ? 'text-[#2147FF]'
                : 'text-[#697386] hover:text-[#20242C]'
            }`}
          >
            <span>Team Roster & Roles ({teamMembers.length})</span>
            {activeTab === 'roster' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2147FF]" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`pb-3 text-xs font-bold transition-colors relative flex items-center gap-1.5 ${
              activeTab === 'audit'
                ? 'text-[#2147FF]'
                : 'text-[#697386] hover:text-[#20242C]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Forensic Audit Trail ({auditLogs.length})</span>
            {activeTab === 'audit' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2147FF]" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('matrix')}
            className={`pb-3 text-xs font-bold transition-colors relative ${
              activeTab === 'matrix'
                ? 'text-[#2147FF]'
                : 'text-[#697386] hover:text-[#20242C]'
            }`}
          >
            <span>RBAC Security Matrix</span>
            {activeTab === 'matrix' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2147FF]" />
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: TEAM ROSTER */}
      {activeTab === 'roster' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="p-3 bg-white rounded-xl border border-[#E8E5DD] flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#697386] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search staff by name, email, department..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] bg-white focus:outline-hidden"
              >
                <option value="all">All Roles</option>
                <option value="super_admin">Super Admin</option>
                <option value="finance_manager">Finance Manager</option>
                <option value="operations_staff">Operations Staff</option>
                <option value="auditor_viewer">Auditor Viewer</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] bg-white focus:outline-hidden"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="invited">Invited</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          {/* Members Table */}
          <div className="bg-white rounded-xl border border-[#E8E5DD] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F7F3] border-b border-[#E8E5DD] text-[10px] font-bold text-[#697386] uppercase tracking-wider">
                    <th className="py-3 px-4">Member Name & Contact</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">RBAC Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Last Activity</th>
                    <th className="py-3 px-4 text-right">Role Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5DD] text-xs">
                  {filteredMembers.map((member) => {
                    const roleDef = ROLE_DEFINITIONS[member.role];
                    const initials = member.full_name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={member.id} className="hover:bg-[#F8F7F3]/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#20242C] text-[#C9A45C] flex items-center justify-center font-bold text-xs border border-white/10 shrink-0">
                              {initials}
                            </div>
                            <div>
                              <div className="font-bold text-[#20242C]">{member.full_name}</div>
                              <div className="text-[11px] text-[#697386]">{member.email}</div>
                              {member.phone && (
                                <div className="text-[10px] text-[#697386]">{member.phone}</div>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="text-xs font-medium text-[#20242C]">
                            {member.department}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${roleDef.badgeColor}`}
                          >
                            <Shield className="w-3 h-3" />
                            <span>{roleDef.label}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          {member.status === 'active' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Active
                            </span>
                          )}
                          {member.status === 'invited' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              Pending Invite
                            </span>
                          )}
                          {member.status === 'suspended' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                              Suspended
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="text-[11px] text-[#20242C] font-mono">
                            {member.last_sign_in_at
                              ? new Date(member.last_sign_in_at).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : 'Never Signed In'}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <select
                              value={member.role}
                              onChange={(e) => handleChangeRole(member.id, e.target.value as TeamRole)}
                              disabled={member.role === 'super_admin' && teamMembers.filter((t) => t.role === 'super_admin').length === 1}
                              className="px-2 py-1 rounded border border-[#E8E5DD] text-[11px] font-medium text-[#20242C] bg-white focus:outline-hidden disabled:opacity-50"
                            >
                              <option value="super_admin">Super Admin</option>
                              <option value="finance_manager">Finance Manager</option>
                              <option value="operations_staff">Operations Staff</option>
                              <option value="auditor_viewer">Auditor Viewer</option>
                            </select>

                            <button
                              onClick={() => handleToggleStatus(member.id)}
                              disabled={member.role === 'super_admin'}
                              className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors ${
                                member.status === 'active'
                                  ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              } disabled:opacity-40 disabled:pointer-events-none`}
                            >
                              {member.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FORENSIC AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          {/* Controls */}
          <div className="p-3 bg-white rounded-xl border border-[#E8E5DD] flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#697386] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search audit trail by actor, action, reference..."
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] focus:outline-hidden focus:border-[#2147FF]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={resourceFilter}
                onChange={(e) => setResourceFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[#E8E5DD] text-xs font-medium text-[#20242C] bg-white focus:outline-hidden"
              >
                <option value="all">All Resources</option>
                <option value="invoice">Invoices</option>
                <option value="payment">Payments</option>
                <option value="client">Clients</option>
                <option value="lead">Leads & CRM</option>
                <option value="team">Team & RBAC</option>
                <option value="settings">Firm Settings</option>
              </select>
            </div>
          </div>

          {/* Audit Logs Table & Mobile Card View */}
          <div className="bg-white rounded-xl border border-[#E8E5DD] shadow-xs overflow-hidden">
            {/* Mobile View: High-Density Interactive Cards */}
            <div className="md:hidden divide-y divide-[#E8E5DD]">
              {filteredAuditLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#697386] italic">
                  No matching forensic logs found.
                </div>
              ) : (
                filteredAuditLogs.map((log) => (
                  <div key={log.id} className="p-4 space-y-2.5 bg-white">
                    <div className="flex items-center justify-between">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#20242C] text-[#C9A45C]">
                        {log.action}
                      </span>
                      <span className="font-mono text-[10px] text-[#697386] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(log.created_at).toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                      </span>
                    </div>

                    <div>
                      <div className="text-[10px] font-mono text-[#2147FF] font-semibold">
                        {log.resource_type.toUpperCase()} • {log.resource_id}
                      </div>
                      <p className="text-xs text-[#20242C] font-medium mt-1 leading-relaxed">
                        {log.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-xs">
                      <div>
                        <span className="text-[10px] text-[#697386] block">Actor</span>
                        <span className="font-bold text-[#20242C]">{log.actor_name}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedAuditLog(log)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E8E5DD] hover:bg-[#F8F7F3] text-xs font-semibold text-[#20242C] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#2147FF]" />
                        <span>Inspect</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F7F3] border-b border-[#E8E5DD] text-[10px] font-bold text-[#697386] uppercase tracking-wider">
                    <th className="py-3 px-4">Log ID & Timestamp</th>
                    <th className="py-3 px-4">Authorized Actor</th>
                    <th className="py-3 px-4">Action & Resource</th>
                    <th className="py-3 px-4">Summary Description</th>
                    <th className="py-3 px-4 text-right">Forensic Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5DD] text-xs">
                  {filteredAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8F7F3]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs font-semibold text-[#20242C]">{log.id}</div>
                        <div className="text-[10px] text-[#697386] font-mono mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(log.created_at).toLocaleString('en-US', { hour12: false })}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#20242C]">{log.actor_name}</div>
                        <div className="text-[11px] text-[#697386]">{log.actor_email}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#20242C] text-[#C9A45C]">
                            {log.action}
                          </span>
                          <div className="text-[10px] font-mono text-[#2147FF] font-semibold">
                            {log.resource_type.toUpperCase()} : {log.resource_id}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-sm">
                        <p className="text-xs text-[#20242C] font-medium leading-relaxed">
                          {log.summary}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedAuditLog(log)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E8E5DD] hover:bg-[#F8F7F3] text-xs font-semibold text-[#20242C] transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#2147FF]" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RBAC MATRIX */}
      {activeTab === 'matrix' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200/80 text-xs text-[#20242C] flex items-start gap-3">
            <Lock className="w-4 h-4 text-[#2147FF] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Role-Based Access Control Architecture</span>
              <p className="text-[#697386] mt-0.5 leading-relaxed">
                Trust Trio enforces strict separation of duties. Only Super Admins can configure firm banking details and invite new team members. Invoices and payments are restricted to Super Admins and Finance Managers to prevent unauthorized billing. Compliance Auditors have unconstrained read access to the append-only audit trail.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E8E5DD] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F7F3] border-b border-[#E8E5DD] text-[11px] font-bold text-[#697386] uppercase tracking-wider">
                    <th className="py-3.5 px-4">System Capability</th>
                    <th className="py-3.5 px-4 text-center">Super Admin</th>
                    <th className="py-3.5 px-4 text-center">Finance Manager</th>
                    <th className="py-3.5 px-4 text-center">Advisory & Ops</th>
                    <th className="py-3.5 px-4 text-center">Auditor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5DD] text-xs">
                  <tr>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#20242C]">Manage Team & Provision RBAC</div>
                      <div className="text-[11px] text-[#697386]">Invite members, assign roles, revoke access</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                  </tr>

                  <tr>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#20242C]">Create Dual-Currency Invoices</div>
                      <div className="text-[11px] text-[#697386]">Issue USD and INR invoices with tax breakdowns</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                  </tr>

                  <tr>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#20242C]">Execute Formal Invoice Void</div>
                      <div className="text-[11px] text-[#697386]">Void issued invoices with mandatory written rationale</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                  </tr>

                  <tr>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#20242C]">Record Payments & FIFO Allocations</div>
                      <div className="text-[11px] text-[#697386]">Book bank wire receipts and allocate against open invoices</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                  </tr>

                  <tr>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#20242C]">Execute Payment Reversal</div>
                      <div className="text-[11px] text-[#697386]">Revert bounced or erroneous wire receipts</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                  </tr>

                  <tr>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#20242C]">Manage CRM Pipeline & Clients</div>
                      <div className="text-[11px] text-[#697386]">Convert enquiries, manage lead stages, edit contacts</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Read Only</td>
                  </tr>

                  <tr>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#20242C]">Export Statutory Financial CSVs</div>
                      <div className="text-[11px] text-[#697386]">Generate complete invoice and payment register files</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                  </tr>

                  <tr>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#20242C]">Configure Firm Entities & Bank Details</div>
                      <div className="text-[11px] text-[#697386]">Modify tax IDs, wire routing numbers, invoice prefixes</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">✓ Granted</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                    <td className="py-3.5 px-4 text-center text-rose-500">✕ Denied</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      <InviteMemberModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onInvite={handleInviteMember}
      />

      {/* Audit Detail Drawer */}
      <AuditDetailDrawer
        log={selectedAuditLog}
        onClose={() => setSelectedAuditLog(null)}
      />
    </div>
  );
}
