export type InvoiceStatus =
  | "draft"
  | "issued"
  | "partially_paid"
  | "paid"
  | "overdue"
  | "voided";

export interface InvoiceItem {
  id: string;
  invoice_id?: string;
  description: string;
  sac_code?: string | null;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  client_id: string;
  invoice_number: string; // e.g. INV-USD-2026-001 or INV-INR-2026-001
  currency: "USD" | "INR";
  issue_date: string;
  due_date: string;
  subtotal: number;
  tax_rate: number;
  tax_total: number;
  grand_total: number;
  paid_amount: number;
  balance_due: number;
  status: InvoiceStatus;
  billing_name: string;
  billing_address?: string | null;
  tax_id?: string | null;
  pan_number?: string | null;
  notes?: string | null;
  payment_terms: string;
  pdf_url?: string | null;
  void_reason?: string | null;
  voided_at?: string | null;
  created_at: string;
  updated_at: string;
  items?: InvoiceItem[];
}
