export type TeamRole = 'super_admin' | 'finance_manager' | 'operations_staff' | 'auditor_viewer';

export type TeamStatus = 'active' | 'invited' | 'suspended';

export interface TeamMember {
  id: string;
  user_id?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  department: string;
  role: TeamRole;
  status: TeamStatus;
  avatar_url?: string | null;
  last_sign_in_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type AuditResourceType = 
  | 'invoice' 
  | 'payment' 
  | 'client' 
  | 'lead' 
  | 'team' 
  | 'settings' 
  | 'auth';

export type AuditActionType =
  | 'INVOICE_CREATED'
  | 'INVOICE_SENT'
  | 'INVOICE_VOIDED'
  | 'PAYMENT_RECORDED'
  | 'PAYMENT_REVERSED'
  | 'CLIENT_CREATED'
  | 'CLIENT_UPDATED'
  | 'LEAD_CONVERTED'
  | 'LEAD_QUALIFIED'
  | 'TEAM_MEMBER_INVITED'
  | 'TEAM_ROLE_CHANGED'
  | 'TEAM_MEMBER_SUSPENDED'
  | 'FIRM_SETTINGS_UPDATED';

export interface AuditLog {
  id: string;
  actor_id?: string | null;
  actor_name: string;
  actor_email: string;
  action: AuditActionType;
  resource_type: AuditResourceType;
  resource_id: string;
  summary: string;
  details: Record<string, unknown>;
  ip_address?: string | null;
  user_agent?: string | null;
  created_at: string;
}

export interface RolePermission {
  role: TeamRole;
  label: string;
  description: string;
  badgeColor: string;
  permissions: {
    canManageTeam: boolean;
    canCreateInvoice: boolean;
    canVoidInvoice: boolean;
    canRecordPayment: boolean;
    canReversePayment: boolean;
    canManageClients: boolean;
    canExportReports: boolean;
    canEditFirmSettings: boolean;
  };
}

export const ROLE_DEFINITIONS: Record<TeamRole, RolePermission> = {
  super_admin: {
    role: 'super_admin',
    label: 'Super Admin',
    description: 'Full unconstrained system authority, team user provisioning, role assignments, firm settings, and financial management.',
    badgeColor: 'bg-[#2147FF]/10 text-[#2147FF] border-[#2147FF]/25',
    permissions: {
      canManageTeam: true,
      canCreateInvoice: true,
      canVoidInvoice: true,
      canRecordPayment: true,
      canReversePayment: true,
      canManageClients: true,
      canExportReports: true,
      canEditFirmSettings: true,
    },
  },
  finance_manager: {
    role: 'finance_manager',
    label: 'Finance Manager',
    description: 'Fiscal operations, dual-currency invoice generation, formal voids, multi-invoice payment allocation, AR collections, and CSV financial exports.',
    badgeColor: 'bg-[#C9A45C]/15 text-[#9A7B38] border-[#C9A45C]/30',
    permissions: {
      canManageTeam: false,
      canCreateInvoice: true,
      canVoidInvoice: true,
      canRecordPayment: true,
      canReversePayment: true,
      canManageClients: true,
      canExportReports: true,
      canEditFirmSettings: false,
    },
  },
  operations_staff: {
    role: 'operations_staff',
    label: 'Operations & Advisory Staff',
    description: 'Client relationship management, enquiry qualification, pipeline deal tracking, proposal drafting, and client contact management.',
    badgeColor: 'bg-[#20242C]/10 text-[#20242C] border-[#20242C]/20',
    permissions: {
      canManageTeam: false,
      canCreateInvoice: false,
      canVoidInvoice: false,
      canRecordPayment: false,
      canReversePayment: false,
      canManageClients: true,
      canExportReports: false,
      canEditFirmSettings: false,
    },
  },
  auditor_viewer: {
    role: 'auditor_viewer',
    label: 'Compliance Auditor',
    description: 'Read-only regulatory oversight, immutable audit trail inspection, tax filing verification, and client verification logs.',
    badgeColor: 'bg-[#00875A]/10 text-[#00875A] border-[#00875A]/25',
    permissions: {
      canManageTeam: false,
      canCreateInvoice: false,
      canVoidInvoice: false,
      canRecordPayment: false,
      canReversePayment: false,
      canManageClients: false,
      canExportReports: true,
      canEditFirmSettings: false,
    },
  },
};
