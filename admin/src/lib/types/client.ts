export type ClientType = "corporate" | "individual" | "cpa_firm" | "family_office";

export type ClientStatus = "active" | "onboarding" | "inactive" | "archived";

export interface ClientContact {
  id: string;
  client_id: string;
  full_name: string;
  title_role?: string | null;
  email: string;
  phone?: string | null;
  is_primary: boolean;
  created_at: string;
}

export interface Client {
  id: string;
  lead_id?: string | null;
  client_code: string; // e.g. TT-2026-001
  legal_name: string;
  client_type: ClientType;
  primary_contact_name: string;
  email: string;
  phone?: string | null;
  billing_currency: "USD" | "INR";
  tax_id?: string | null; // EIN / GSTIN
  pan_number?: string | null;
  billing_address_line1?: string | null;
  billing_address_line2?: string | null;
  billing_city?: string | null;
  billing_state?: string | null;
  billing_postal_code?: string | null;
  billing_country?: string | null;
  assigned_partner: string;
  status: ClientStatus;
  opening_balance: number;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  contacts?: ClientContact[];
}
