/**
 * Trust Trio - Client-Side CSV Export Utility
 * Generates and triggers browser download of clean, structured CSV files.
 */

import { Invoice } from "../types/invoice";
import { Payment } from "../types/payment";
import { Client } from "../types/client";

export function downloadCSV(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  // Format each cell with proper escaping for commas and quotes
  const escapeCell = (cell: string | number | null | undefined): string => {
    if (cell === null || cell === undefined) return '""';
    const str = String(cell);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return `"${str}"`;
  };

  const headerLine = headers.map(escapeCell).join(",");
  const dataLines = rows.map((row) => row.map(escapeCell).join(","));
  const csvContent = [headerLine, ...dataLines].join("\r\n");

  // Create Blob and trigger browser download
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportInvoicesCSV(invoices: Invoice[]) {
  const headers = [
    "Invoice #",
    "Client ID",
    "Billed Entity",
    "Tax ID (GSTIN/EIN)",
    "Currency",
    "Subtotal",
    "Tax Rate (%)",
    "Tax Total",
    "Grand Total",
    "Paid Amount",
    "Balance Due",
    "Status",
    "Issue Date",
    "Due Date",
    "Payment Terms",
  ];

  const rows = invoices.map((inv) => [
    inv.invoice_number,
    inv.client_id,
    inv.billing_name,
    inv.tax_id || "",
    inv.currency,
    inv.subtotal,
    inv.tax_rate,
    inv.tax_total,
    inv.grand_total,
    inv.paid_amount,
    inv.balance_due,
    inv.status.toUpperCase(),
    inv.issue_date,
    inv.due_date,
    inv.payment_terms,
  ]);

  downloadCSV("trust_trio_invoices_register", headers, rows);
}

export function exportPaymentsCSV(payments: Payment[]) {
  const headers = [
    "Payment Reference",
    "Client Name",
    "Payment Date",
    "Currency",
    "Amount",
    "Allocated Amount",
    "Unallocated Retainer",
    "Method",
    "Bank Reference / UTR",
    "Status",
  ];

  const rows = payments.map((pay) => [
    pay.payment_reference,
    pay.client_name || "",
    pay.payment_date,
    pay.currency,
    pay.amount,
    pay.allocated_amount,
    pay.unallocated_amount,
    pay.payment_method.toUpperCase(),
    pay.bank_reference || "",
    pay.status.toUpperCase(),
  ]);

  downloadCSV("trust_trio_payments_ledger", headers, rows);
}

export function exportClientsCSV(clients: Client[]) {
  const headers = [
    "Client Code",
    "Legal Entity Name",
    "Country / Jurisdiction",
    "Client Type",
    "Primary Contact",
    "Official Email",
    "Telephone",
    "Tax ID (GSTIN/EIN)",
    "Status",
    "Created Date",
  ];

  const rows = clients.map((c) => [
    c.client_code,
    c.legal_name,
    c.billing_country || "India",
    c.client_type,
    c.primary_contact_name,
    c.email,
    c.phone || "",
    c.tax_id || "",
    c.status.toUpperCase(),
    c.created_at.split("T")[0],
  ]);

  downloadCSV("trust_trio_clients_directory", headers, rows);
}
