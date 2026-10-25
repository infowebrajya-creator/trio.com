"use client";

import React, { createContext, useContext, useReducer, useEffect, useState } from "react";
import { Enquiry, Lead, LeadActivity, LeadNote, PipelineStage, LeadPriority } from "@/lib/types/crm";
import { Client, ClientType, ClientContact } from "@/lib/types/client";
import { Invoice, InvoiceStatus } from "@/lib/types/invoice";
import { Payment, PaymentStatus } from "@/lib/types/payment";
import { TimelineEvent } from "@/lib/types/timeline";

import { INITIAL_ENQUIRIES, INITIAL_LEADS, INITIAL_ACTIVITIES, INITIAL_NOTES } from "@/lib/mock-data/crm";
import { INITIAL_CLIENTS } from "@/lib/mock-data/clients";
import { INITIAL_INVOICES } from "@/lib/mock-data/invoices";
import { INITIAL_PAYMENTS } from "@/lib/mock-data/payments";
import { INITIAL_TIMELINE_EVENTS } from "@/lib/mock-data/timeline";

// Storage Key
const STORAGE_KEY = "trust_trio_console_state_v2";

export interface AppState {
  enquiries: Enquiry[];
  leads: Lead[];
  activities: LeadActivity[];
  notes: LeadNote[];
  clients: Client[];
  invoices: Invoice[];
  payments: Payment[];
  timeline: TimelineEvent[];
}

export type AppAction =
  | { type: "HYDRATE_STATE"; payload: AppState }
  | { type: "RESET_ALL" }
  // Enquiry Actions
  | { type: "ENQUIRY_ADD"; payload: Enquiry }
  | { type: "ENQUIRY_MARK_REVIEWED"; payload: { id: string } }
  | {
      type: "ENQUIRY_PROMOTE_TO_LEAD";
      payload: {
        enquiryId: string;
        currency: "USD" | "INR";
        estimated_value: number;
        assigned_to: string;
        priority: LeadPriority;
        notes_summary?: string;
      };
    }
  // Lead Actions
  | { type: "LEAD_ADD"; payload: Omit<Lead, "id" | "created_at" | "updated_at"> }
  | { type: "LEAD_UPDATE_STAGE"; payload: { id: string; stage: PipelineStage } }
  | { type: "LEAD_UPDATE_PRIORITY"; payload: { id: string; priority: LeadPriority } }
  | { type: "LEAD_UPDATE_ASSIGNEE"; payload: { id: string; assigned_to: string } }
  | { type: "LEAD_ADD_NOTE"; payload: { leadId: string; content: string; author_name?: string } }
  | {
      type: "LEAD_CONVERT_TO_CLIENT";
      payload: {
        leadId: string;
        clientData: {
          legal_name: string;
          client_type: ClientType;
          primary_contact_name: string;
          email: string;
          phone?: string | null;
          billing_currency: "USD" | "INR";
          tax_id?: string | null;
          pan_number?: string | null;
          billing_address_line1?: string | null;
          billing_city?: string | null;
          billing_state?: string | null;
          billing_country?: string | null;
          assigned_partner?: string;
          opening_balance?: number;
          notes?: string | null;
        };
      };
    }
  // Client Actions
  | { type: "CLIENT_ADD"; payload: Omit<Client, "id" | "client_code" | "created_at" | "updated_at"> }
  | { type: "CLIENT_UPDATE"; payload: Partial<Client> & { id: string } }
  | { type: "CLIENT_ADD_CONTACT"; payload: { clientId: string; contact: Omit<ClientContact, "id" | "client_id" | "created_at"> } }
  // Invoice Actions
  | { type: "INVOICE_ADD"; payload: Omit<Invoice, "id" | "created_at" | "updated_at"> }
  | { type: "INVOICE_UPDATE_STATUS"; payload: { invoiceId: string; status: InvoiceStatus; voidReason?: string } }
  // Payment Actions
  | {
      type: "PAYMENT_RECORD";
      payload: {
        payment: Omit<Payment, "id" | "created_at" | "updated_at">;
        allocations: Array<{ invoice_id: string; amount: number }>;
      };
    }
  | { type: "PAYMENT_REVERSE"; payload: { paymentId: string; reason: string } };

export const INITIAL_STATE: AppState = {
  enquiries: INITIAL_ENQUIRIES,
  leads: INITIAL_LEADS,
  activities: INITIAL_ACTIVITIES,
  notes: INITIAL_NOTES,
  clients: INITIAL_CLIENTS,
  invoices: INITIAL_INVOICES,
  payments: INITIAL_PAYMENTS,
  timeline: INITIAL_TIMELINE_EVENTS,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "HYDRATE_STATE":
      return action.payload;

    case "RESET_ALL":
      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY);
      }
      return INITIAL_STATE;

    case "ENQUIRY_ADD": {
      const enquiry = action.payload;
      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "enquiry",
        entity_id: enquiry.id,
        entity_label: enquiry.full_name,
        action: "enquiry_received",
        title: "New Website Enquiry Ingested",
        description: `Direct intake from ${enquiry.source}: ${enquiry.service_requested}`,
        actor: "Ingestion API",
        created_at: new Date().toISOString(),
      };
      return {
        ...state,
        enquiries: [enquiry, ...state.enquiries],
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    case "ENQUIRY_MARK_REVIEWED": {
      return {
        ...state,
        enquiries: state.enquiries.map((e) =>
          e.id === action.payload.id ? { ...e, status: "reviewed" } : e
        ),
      };
    }

    case "ENQUIRY_PROMOTE_TO_LEAD": {
      const { enquiryId, currency, estimated_value, assigned_to, priority, notes_summary } = action.payload;
      const enq = state.enquiries.find((e) => e.id === enquiryId);
      if (!enq) return state;

      const leadId = `lead-${Date.now()}`;
      const newLead: Lead = {
        id: leadId,
        enquiry_id: enq.id,
        full_name: enq.full_name,
        email: enq.email,
        phone: enq.phone || null,
        company_name: enq.company_name || null,
        service_interest: enq.service_requested,
        pipeline_stage: "new",
        estimated_value: Number(estimated_value) || 10000,
        currency,
        assigned_to: assigned_to || "Partner Vance",
        priority: priority || "high",
        notes_summary: notes_summary || enq.message || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const newActivity: LeadActivity = {
        id: `act-${Date.now()}`,
        lead_id: leadId,
        actor_name: assigned_to || "Managing Partner",
        activity_type: "promoted",
        description: `Promoted from website enquiry #${enq.id.slice(-6)} into CRM qualification pipeline (${currency} ${estimated_value.toLocaleString()}).`,
        created_at: new Date().toISOString(),
      };

      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "enquiry",
        entity_id: enq.id,
        entity_label: enq.full_name,
        linked_entity_type: "lead",
        linked_entity_id: leadId,
        linked_entity_label: newLead.company_name || newLead.full_name,
        action: "enquiry_promoted",
        title: "Enquiry Promoted to CRM Lead",
        description: `Promoted enquiry to ${currency} ${estimated_value.toLocaleString()} advisory lead under ${assigned_to}.`,
        actor: assigned_to || "Managing Partner",
        amount: estimated_value,
        currency,
        created_at: new Date().toISOString(),
      };

      return {
        ...state,
        enquiries: state.enquiries.map((e) =>
          e.id === enquiryId ? { ...e, status: "promoted" } : e
        ),
        leads: [newLead, ...state.leads],
        activities: [newActivity, ...state.activities],
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    case "LEAD_ADD": {
      const leadId = `lead-${Date.now()}`;
      const newLead: Lead = {
        ...action.payload,
        id: leadId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const newActivity: LeadActivity = {
        id: `act-${Date.now()}`,
        lead_id: leadId,
        actor_name: newLead.assigned_to || "Managing Partner",
        activity_type: "promoted",
        description: "Direct lead creation registered in CRM Pipeline.",
        created_at: new Date().toISOString(),
      };

      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "lead",
        entity_id: leadId,
        entity_label: newLead.company_name || newLead.full_name,
        action: "lead_created",
        title: "New Advisory Lead Created",
        description: `Added ${newLead.full_name} (${newLead.service_interest}) for ${newLead.currency} ${newLead.estimated_value.toLocaleString()}.`,
        actor: newLead.assigned_to || "Managing Partner",
        amount: newLead.estimated_value,
        currency: newLead.currency,
        created_at: new Date().toISOString(),
      };

      return {
        ...state,
        leads: [newLead, ...state.leads],
        activities: [newActivity, ...state.activities],
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    case "LEAD_UPDATE_STAGE": {
      const { id, stage } = action.payload;
      const targetLead = state.leads.find((l) => l.id === id);
      if (!targetLead) return state;

      const newActivity: LeadActivity = {
        id: `act-${Date.now()}`,
        lead_id: id,
        actor_name: targetLead.assigned_to || "Managing Partner",
        activity_type: "stage_change",
        description: `Stage advanced to ${stage.replace("_", " ").toUpperCase()}`,
        created_at: new Date().toISOString(),
      };

      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "lead",
        entity_id: id,
        entity_label: targetLead.company_name || targetLead.full_name,
        action: "stage_changed",
        title: `Lead Advanced: ${stage.replace("_", " ").toUpperCase()}`,
        description: `Advisory deal with ${targetLead.full_name} moved to stage: ${stage.replace("_", " ").toUpperCase()}.`,
        actor: targetLead.assigned_to || "Managing Partner",
        amount: targetLead.estimated_value,
        currency: targetLead.currency,
        created_at: new Date().toISOString(),
      };

      return {
        ...state,
        leads: state.leads.map((l) =>
          l.id === id ? { ...l, pipeline_stage: stage, updated_at: new Date().toISOString() } : l
        ),
        activities: [newActivity, ...state.activities],
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    case "LEAD_UPDATE_PRIORITY": {
      const { id, priority } = action.payload;
      return {
        ...state,
        leads: state.leads.map((l) =>
          l.id === id ? { ...l, priority, updated_at: new Date().toISOString() } : l
        ),
      };
    }

    case "LEAD_UPDATE_ASSIGNEE": {
      const { id, assigned_to } = action.payload;
      const targetLead = state.leads.find((l) => l.id === id);
      const newActivity: LeadActivity = {
        id: `act-${Date.now()}`,
        lead_id: id,
        actor_name: "Operations Desk",
        activity_type: "assigned",
        description: `Assigned partner reassigned to ${assigned_to}`,
        created_at: new Date().toISOString(),
      };
      return {
        ...state,
        leads: state.leads.map((l) =>
          l.id === id ? { ...l, assigned_to, updated_at: new Date().toISOString() } : l
        ),
        activities: [newActivity, ...state.activities],
      };
    }

    case "LEAD_ADD_NOTE": {
      const { leadId, content, author_name } = action.payload;
      const author = author_name || "Principal Partner";
      const newNote: LeadNote = {
        id: `note-${Date.now()}`,
        lead_id: leadId,
        author_name: author,
        content,
        created_at: new Date().toISOString(),
      };
      const newActivity: LeadActivity = {
        id: `act-${Date.now()}`,
        lead_id: leadId,
        actor_name: author,
        activity_type: "note_added",
        description: "Advisory note appended to lead record.",
        created_at: new Date().toISOString(),
      };
      return {
        ...state,
        notes: [newNote, ...state.notes],
        activities: [newActivity, ...state.activities],
      };
    }

    case "LEAD_CONVERT_TO_CLIENT": {
      const { leadId, clientData } = action.payload;
      const targetLead = state.leads.find((l) => l.id === leadId);
      if (!targetLead) return state;

      const nextSeq = String(state.clients.length + 1).padStart(3, "0");
      const clientCode = `TT-2026-${nextSeq}`;
      const newClientId = `client-${Date.now()}`;

      const newClient: Client = {
        id: newClientId,
        lead_id: leadId,
        client_code: clientCode,
        legal_name: clientData.legal_name || targetLead.company_name || targetLead.full_name,
        client_type: clientData.client_type || "corporate",
        primary_contact_name: clientData.primary_contact_name || targetLead.full_name,
        email: clientData.email || targetLead.email,
        phone: clientData.phone || targetLead.phone || null,
        billing_currency: clientData.billing_currency || targetLead.currency,
        tax_id: clientData.tax_id || null,
        pan_number: clientData.pan_number || null,
        billing_address_line1: clientData.billing_address_line1 || null,
        billing_city: clientData.billing_city || null,
        billing_state: clientData.billing_state || null,
        billing_country: clientData.billing_country || (targetLead.currency === "USD" ? "United States" : "India"),
        assigned_partner: clientData.assigned_partner || targetLead.assigned_to || "Managing Partner",
        status: "active",
        opening_balance: clientData.opening_balance || 0,
        notes: clientData.notes || `Converted from CRM Lead #${leadId.slice(-6)}.`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        contacts: [
          {
            id: `c-${Date.now()}`,
            client_id: newClientId,
            full_name: clientData.primary_contact_name || targetLead.full_name,
            title_role: "Primary Signatory",
            email: clientData.email || targetLead.email,
            phone: clientData.phone || targetLead.phone || null,
            is_primary: true,
            created_at: new Date().toISOString(),
          },
        ],
      };

      const newActivity: LeadActivity = {
        id: `act-${Date.now()}`,
        lead_id: leadId,
        actor_name: newClient.assigned_partner,
        activity_type: "promoted",
        description: `Won deal! Successfully converted lead into active Client Account ${clientCode} (${newClient.legal_name}).`,
        created_at: new Date().toISOString(),
      };

      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "lead",
        entity_id: leadId,
        entity_label: targetLead.company_name || targetLead.full_name,
        linked_entity_type: "client",
        linked_entity_id: newClientId,
        linked_entity_label: `${newClient.legal_name} (${clientCode})`,
        action: "converted_to_client",
        title: "Lead Converted to Active Client",
        description: `Converted advisory lead into active client account ${clientCode} (${newClient.billing_currency} billing). Ready for billing engagement.`,
        actor: newClient.assigned_partner,
        amount: targetLead.estimated_value,
        currency: targetLead.currency,
        created_at: new Date().toISOString(),
      };

      return {
        ...state,
        leads: state.leads.map((l) =>
          l.id === leadId
            ? {
                ...l,
                pipeline_stage: "qualified",
                converted_to_client_id: newClientId,
                updated_at: new Date().toISOString(),
              }
            : l
        ),
        clients: [newClient, ...state.clients],
        activities: [newActivity, ...state.activities],
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    case "CLIENT_ADD": {
      const nextSeq = String(state.clients.length + 1).padStart(3, "0");
      const clientCode = `TT-2026-${nextSeq}`;
      const newClientId = `client-${Date.now()}`;

      const newClient: Client = {
        ...action.payload,
        id: newClientId,
        client_code: clientCode,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        contacts: [
          {
            id: `c-${Date.now()}`,
            client_id: newClientId,
            full_name: action.payload.primary_contact_name,
            title_role: "Primary Contact",
            email: action.payload.email,
            phone: action.payload.phone || null,
            is_primary: true,
            created_at: new Date().toISOString(),
          },
        ],
      };

      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "client",
        entity_id: newClientId,
        entity_label: `${newClient.legal_name} (${clientCode})`,
        action: "client_created",
        title: "New Client Account Registered",
        description: `Created retained client profile ${clientCode} under ${newClient.assigned_partner}.`,
        actor: newClient.assigned_partner,
        currency: newClient.billing_currency,
        created_at: new Date().toISOString(),
      };

      return {
        ...state,
        clients: [newClient, ...state.clients],
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    case "CLIENT_UPDATE": {
      const { id, ...updates } = action.payload;
      return {
        ...state,
        clients: state.clients.map((c) =>
          c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c
        ),
      };
    }

    case "CLIENT_ADD_CONTACT": {
      const { clientId, contact } = action.payload;
      const newContact: ClientContact = {
        ...contact,
        id: `c-${Date.now()}`,
        client_id: clientId,
        created_at: new Date().toISOString(),
      };
      return {
        ...state,
        clients: state.clients.map((c) => {
          if (c.id === clientId) {
            return {
              ...c,
              contacts: [...(c.contacts || []), newContact],
              updated_at: new Date().toISOString(),
            };
          }
          return c;
        }),
      };
    }

    case "INVOICE_ADD": {
      const invoiceId = `inv-${Date.now()}`;
      const newInvoice: Invoice = {
        ...action.payload,
        id: invoiceId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const client = state.clients.find((c) => c.id === newInvoice.client_id);

      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "invoice",
        entity_id: invoiceId,
        entity_label: newInvoice.invoice_number,
        linked_entity_type: "client",
        linked_entity_id: newInvoice.client_id,
        linked_entity_label: client ? `${client.legal_name} (${client.client_code})` : newInvoice.billing_name,
        action: "invoice_issued",
        title: "Statutory Invoice Issued",
        description: `Issued invoice ${newInvoice.invoice_number} for ${newInvoice.currency} ${newInvoice.grand_total.toLocaleString()} to ${newInvoice.billing_name}.`,
        actor: "Billing Treasury",
        amount: newInvoice.grand_total,
        currency: newInvoice.currency,
        created_at: new Date().toISOString(),
      };

      return {
        ...state,
        invoices: [newInvoice, ...state.invoices],
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    case "INVOICE_UPDATE_STATUS": {
      const { invoiceId, status, voidReason } = action.payload;
      const targetInv = state.invoices.find((i) => i.id === invoiceId);
      if (!targetInv) return state;

      const isVoided = status === "voided";
      const isPaid = status === "paid";

      let timelineEvent: TimelineEvent | null = null;
      if (isVoided) {
        timelineEvent = {
          id: `tl-${Date.now()}`,
          entity_type: "invoice",
          entity_id: invoiceId,
          entity_label: targetInv.invoice_number,
          action: "invoice_voided",
          title: "Invoice Voided & Extinguished",
          description: `Invoice ${targetInv.invoice_number} voided. Reason: ${voidReason || "Administrative nullification"}.`,
          actor: "Managing Partner",
          amount: targetInv.grand_total,
          currency: targetInv.currency,
          created_at: new Date().toISOString(),
        };
      } else if (isPaid) {
        timelineEvent = {
          id: `tl-${Date.now()}`,
          entity_type: "invoice",
          entity_id: invoiceId,
          entity_label: targetInv.invoice_number,
          action: "invoice_paid",
          title: "Invoice Fully Settled",
          description: `Invoice ${targetInv.invoice_number} marked as fully settled (${targetInv.currency} ${targetInv.grand_total.toLocaleString()}).`,
          actor: "Treasury Desk",
          amount: targetInv.grand_total,
          currency: targetInv.currency,
          created_at: new Date().toISOString(),
        };
      }

      return {
        ...state,
        invoices: state.invoices.map((inv) => {
          if (inv.id === invoiceId) {
            return {
              ...inv,
              status,
              void_reason: voidReason || inv.void_reason,
              voided_at: isVoided ? new Date().toISOString() : inv.voided_at,
              balance_due: isVoided ? 0 : isPaid ? 0 : inv.balance_due,
              paid_amount: isPaid ? inv.grand_total : inv.paid_amount,
              updated_at: new Date().toISOString(),
            };
          }
          return inv;
        }),
        timeline: timelineEvent ? [timelineEvent, ...state.timeline] : state.timeline,
      };
    }

    case "PAYMENT_RECORD": {
      const { payment: payData, allocations } = action.payload;
      const paymentId = `pay-${Date.now()}`;

      // 1. Update invoices affected by allocations
      const updatedInvoices = state.invoices.map((inv) => {
        const alloc = allocations.find((a) => a.invoice_id === inv.id);
        if (alloc) {
          const newPaid = inv.paid_amount + alloc.amount;
          const newBalance = Math.max(0, inv.grand_total - newPaid);
          const newStatus: InvoiceStatus = newBalance === 0 ? "paid" : "partially_paid";
          return {
            ...inv,
            paid_amount: newPaid,
            balance_due: newBalance,
            status: newStatus,
            updated_at: new Date().toISOString(),
          };
        }
        return inv;
      });

      // 2. Create the payment record with allocations
      const newPayment: Payment = {
        ...payData,
        id: paymentId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        allocations: allocations.map((a, idx) => ({
          id: `alloc-${paymentId}-${idx}`,
          payment_id: paymentId,
          invoice_id: a.invoice_id,
          amount_allocated: a.amount,
          created_at: new Date().toISOString(),
        })),
      };

      const client = state.clients.find((c) => c.id === newPayment.client_id);
      const firstAlloc = allocations[0];
      const linkedInvoice = firstAlloc
        ? state.invoices.find((i) => i.id === firstAlloc.invoice_id)
        : null;

      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "payment",
        entity_id: paymentId,
        entity_label: newPayment.payment_reference,
        linked_entity_type: linkedInvoice ? "invoice" : "client",
        linked_entity_id: linkedInvoice ? linkedInvoice.id : newPayment.client_id,
        linked_entity_label: linkedInvoice
          ? linkedInvoice.invoice_number
          : client
          ? `${client.legal_name} (${client.client_code})`
          : undefined,
        action: "payment_recorded",
        title: "Settlement Payment Confirmed",
        description: `Recorded ${newPayment.currency} ${newPayment.amount.toLocaleString()} payment (${newPayment.payment_method.replace("_", " ").toUpperCase()}) from ${client?.legal_name || "Client"}. Allocated: ${newPayment.currency} ${newPayment.allocated_amount.toLocaleString()}.`,
        actor: "Operations Treasury",
        amount: newPayment.amount,
        currency: newPayment.currency,
        created_at: new Date().toISOString(),
      };

      return {
        ...state,
        invoices: updatedInvoices,
        payments: [newPayment, ...state.payments],
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    case "PAYMENT_REVERSE": {
      const { paymentId, reason } = action.payload;
      const targetPay = state.payments.find((p) => p.id === paymentId);
      if (!targetPay) return state;

      // Re-open invoices that were allocated by this payment
      const invoiceAllocations = targetPay.allocations || [];
      const updatedInvoices = state.invoices.map((inv) => {
        const alloc = invoiceAllocations.find((a) => a.invoice_id === inv.id);
        if (alloc) {
          const restoredBalance = Math.min(inv.grand_total, inv.balance_due + alloc.amount_allocated);
          const restoredPaid = Math.max(0, inv.paid_amount - alloc.amount_allocated);
          const restoredStatus: InvoiceStatus =
            restoredPaid === 0 ? "issued" : "partially_paid";
          return {
            ...inv,
            paid_amount: restoredPaid,
            balance_due: restoredBalance,
            status: restoredStatus,
            updated_at: new Date().toISOString(),
          };
        }
        return inv;
      });

      const updatedPayments = state.payments.map((p) => {
        if (p.id === paymentId) {
          return {
            ...p,
            status: "reversed" as PaymentStatus,
            reversal_reason: reason,
            reversed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
        }
        return p;
      });

      const timelineEvent: TimelineEvent = {
        id: `tl-${Date.now()}`,
        entity_type: "payment",
        entity_id: paymentId,
        entity_label: targetPay.payment_reference,
        action: "payment_reversed",
        title: "Payment Reversed / Chargeback",
        description: `Payment ${targetPay.payment_reference} reversed. Reason: ${reason}. Ledger allocations restored.`,
        actor: "Managing Partner",
        amount: targetPay.amount,
        currency: targetPay.currency,
        created_at: new Date().toISOString(),
      };

      return {
        ...state,
        invoices: updatedInvoices,
        payments: updatedPayments,
        timeline: [timelineEvent, ...state.timeline],
      };
    }

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  isHydrated: boolean;
  // Conveniences
  getClientById: (id: string) => Client | undefined;
  getLeadById: (id: string) => Lead | undefined;
  getInvoiceById: (id: string) => Invoice | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.enquiries) && Array.isArray(parsed.leads)) {
          dispatch({ type: "HYDRATE_STATE", payload: parsed });
        }
      }
    } catch (err) {
      console.warn("Failed to load state from localStorage:", err);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Save to localStorage on state changes once hydrated
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Failed to persist state to localStorage:", err);
    }
  }, [state, isHydrated]);

  const getClientById = (id: string) => state.clients.find((c) => c.id === id);
  const getLeadById = (id: string) => state.leads.find((l) => l.id === id);
  const getInvoiceById = (id: string) => state.invoices.find((i) => i.id === id);

  return (
    <AppContext.Provider value={{ state, dispatch, isHydrated, getClientById, getLeadById, getInvoiceById }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppStore must be used within an <AppProvider>");
  }
  return context;
}
