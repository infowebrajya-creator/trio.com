export type PaymentMethod =
  | "wire_transfer"
  | "ach"
  | "neft_rtgs"
  | "cheque"
  | "credit_card"
  | "upi";

export type PaymentStatus = "completed" | "unallocated" | "partially_allocated" | "reversed";

export type PaymentSourceType = "manual_recording" | "gateway_verified";

export interface InvoiceAllocation {
  id: string;
  payment_id: string;
  invoice_id: string;
  amount_allocated: number;
  created_at: string;
  invoice_number?: string;
  billing_name?: string;
}

export interface Payment {
  id: string;
  client_id: string;
  payment_reference: string; // e.g. PAY-USD-2026-001 or PAY-INR-2026-001
  currency: "USD" | "INR";
  amount: number;
  allocated_amount: number;
  unallocated_amount: number;
  payment_method: PaymentMethod;
  payment_date: string;
  status: PaymentStatus;
  source_type: PaymentSourceType;
  bank_reference?: string | null;
  reversal_reason?: string | null;
  reversed_at?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  client_name?: string;
  allocations?: InvoiceAllocation[];
}

export type AgingBucket =
  | "current"
  | "days_1_30"
  | "days_31_60"
  | "days_61_90"
  | "days_90_plus";

export interface AgingScheduleSummary {
  currency: "USD" | "INR";
  current: number;
  days_1_30: number;
  days_31_60: number;
  days_61_90: number;
  days_90_plus: number;
  total_overdue: number;
  total_outstanding: number;
}
