export type EntityType = "enquiry" | "lead" | "client" | "invoice" | "payment";

export interface TimelineEvent {
  id: string;
  entity_type: EntityType;
  entity_id: string;
  entity_label: string; // e.g. "Alexander Vance", "Sovereign Wealth Partners", "INV-USD-2026-001"
  linked_entity_type?: EntityType;
  linked_entity_id?: string;
  linked_entity_label?: string;
  action:
    | "enquiry_received"
    | "enquiry_reviewed"
    | "enquiry_promoted"
    | "lead_created"
    | "stage_changed"
    | "converted_to_client"
    | "client_created"
    | "invoice_issued"
    | "invoice_paid"
    | "invoice_voided"
    | "payment_recorded"
    | "payment_reversed";
  title: string;
  description: string;
  actor: string;
  created_at: string;
  amount?: number;
  currency?: "USD" | "INR";
}
