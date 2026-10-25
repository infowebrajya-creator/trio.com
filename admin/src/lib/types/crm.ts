export type PipelineStage =
  | "new"
  | "contacted"
  | "evaluating"
  | "proposal_sent"
  | "qualified"
  | "lost";

export type LeadPriority = "low" | "medium" | "high" | "urgent";

export type EnquiryStatus = "unread" | "reviewed" | "promoted" | "archived";

export interface Enquiry {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  company_name?: string | null;
  service_requested: string;
  message?: string | null;
  source: string;
  status: EnquiryStatus;
  created_at: string;
}

export interface Lead {
  id: string;
  enquiry_id?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  company_name?: string | null;
  service_interest: string;
  pipeline_stage: PipelineStage;
  estimated_value: number;
  currency: "USD" | "INR";
  assigned_to: string;
  priority: LeadPriority;
  notes_summary?: string | null;
  converted_to_client_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  actor_name: string;
  activity_type: "stage_change" | "note_added" | "call_logged" | "email_sent" | "assigned" | "promoted";
  description: string;
  created_at: string;
}

export interface LeadNote {
  id: string;
  lead_id: string;
  author_name: string;
  content: string;
  created_at: string;
}
