# Trust Trio & Associates — Private Admin Panel

A secure, multi-currency executive administration panel and CRM engineered from scratch for **Trust Trio & Associates** (`trusttrio.com`).

---

## 🏛️ Executive Summary & Architecture

The **Trust Trio Admin Panel** is built in complete physical and architectural isolation from the public-facing marketing website.

| Component | Public Website (`trusttrio.com`) | Admin Panel (`admin/`) |
| :--- | :--- | :--- |
| **Codebase Location** | Root directory `/` | Sub-directory `/admin` |
| **Port (Local Dev)** | `http://localhost:3000` | `http://localhost:3001` |
| **User Audience** | High-Net-Worth Individuals & Corporate Visitors | Internal Partners, Wealth Advisors, Finance, & Compliance |
| **Supabase Permissions** | Blind `INSERT`-only to `/api/public/enquiry` | Authenticated Role-Based Access Control (RBAC) & Row-Level Security (RLS) |
| **State & Mutability** | Read-only static pages + enquiry form | Full transactional CRUD, formal void/reversal controls, immutable audit trail |

---

## 🎨 Visual Identity & Brand Palette

The user interface implements the Trust Trio design tokens:

- **Deep Charcoal** (`#20242C`): Dominant executive surface and sidebar navigation.
- **Royal Blue** (`#2147FF`): Primary interactive calls-to-action and focused selections.
- **Warm Gold** (`#C9A45C`): Restrained advisory accent, AMFI badges, and financial highlights.
- **Warm Ivory** (`#F8F7F3`): Clean, elevated canvas background and subtle card borders.
- **Pure White** (`#FFFFFF`): High-contrast card containers and printable PDF artifacts.
- **Slate Grey** (`#697386`): High-legibility statutory metadata and secondary labels.

---

## 🚀 Key Functional Modules (Phases 1 – 7)

### 1. Inbound Enquiries & CRM Pipeline (`/leads`)
- **Blind Public Ingestion**: `POST /api/public/enquiry` with anti-bot honeypots (`_hp`) and CORS protection.
- **5-Stage Kanban Board**: *New Enquiries*, *Contacted*, *Proposal Sent*, *Under Review*, *Won / Converted*.
- **Direct Account Conversion**: Convert qualified leads directly into active client profiles.

### 2. Client Master Directory & Lifecycle (`/clients`)
- **Account Identification**: Automatic sequential account codes (`TT-2026-001`).
- **Statutory Identifiers**: Indian GSTIN/PAN and US Tax IDs (EIN/SSN).
- **Contact Roster**: Direct telephone and email dispatch channels for legal signers.

### 3. Dual-Currency Invoicing Engine (`/invoices`)
- **Strict Currency Isolation**: USD (`$`) and INR (`₹`) balances are never mixed.
  - Domestic Invoices: `INV-INR-2026-00X` with SAC Code `998231` and 18% GST (CGST/SGST/IGST breakdown).
  - Cross-Border Invoices: `INV-USD-2026-00X` with wire instructions and intermediary bank details.
- **Printable Executive Invoices**: Browser-print and PDF ready with AMFI ARN-278052 disclosure and dual banking coordinates.
- **Audit-Controlled Void State Machine**: Prohibits silent deletions; requires written audit rationale.

### 4. Wire Payments, Allocations & AR Aging (`/payments` & `/aging`)
- **Multi-Invoice Settlement Matrix**: Allocate wire transfers across multiple open invoices with auto-FIFO.
- **Unallocated Retainers**: Automatically track advance retainer credits on client balance sheets.
- **5-Tier Aging Schedule**: Real-time delinquency breakdown (*Current, 1–30 D, 31–60 D, 61–90 D, 90+ D*).
- **Formal Payment Reversals**: Revert bounced or erroneous wire receipts with mandatory forensic reasons.

### 5. Business Intelligence & Executive Reports (`/reports`)
- **Collection Efficiency Metric**: Tracking cash collected vs invoiced receivables.
- **Practice Revenue Share**: Distribution across Family Office, Wealth Advisory, and NRI Taxation.
- **One-Click CSV Exports**: Invoices Register, Payments Ledger, and Client Master CSVs.
- **Printable Executive Brief**: Formal board-ready summary with practice commentary.

### 6. Team Governance (RBAC) & Forensic Audit Trail (`/team`)
- **4-Tier RBAC Architecture**:
  1. `super_admin`: Full unconstrained authority, team provisioning, firm settings.
  2. `finance_manager`: Invoice creation, formal voids, wire allocations, CSV exports.
  3. `operations_staff`: CRM pipeline, lead conversion, client contact management.
  4. `auditor_viewer`: Statutory read-only access to immutable audit trail and tax schedules.
- **Immutable Append-Only Audit Trail**: Write-once logging with zero UPDATE/DELETE policies.

### 7. Firm Settings & System Administration (`/settings`)
- **Entity Identity**: LLP registration, AMFI ARN-278052, PAN, and GSTIN settings.
- **Dual Wire Coordinates**: Domestic HDFC Connaught Place INR coordinates & International SWIFT/Citibank USD coordinates.
- **Regulatory JSON Backup**: Instant one-click download of full database snapshot.

---

## 🗄️ Supabase Migrations (`admin/supabase/migrations/`)

Run the following SQL migrations in your Supabase SQL Editor in numerical order:

```bash
admin/supabase/migrations/
├── 01_leads_crm.sql          # Enquiries, leads, lead_activities, strict RLS
├── 02_clients.sql            # Clients master, contacts, zero-trust anon access
├── 03_invoices.sql           # USD/INR dual-currency invoices, line items, void audits
├── 04_payments_aging.sql     # Payments, invoice allocations matrix, aging indexes
└── 05_team_audit.sql         # RBAC team profiles, tamper-proof append-only audit trail
```

---

## ⚙️ Setup & Local Development

### 1. Install Dependencies
```bash
cd admin
npm install
```

### 2. Configure Environment (`admin/.env.local`)
Create `.env.local` inside the `admin/` directory:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key # Optional for backend administration
```
*(Note: If left empty, the Admin Panel automatically runs in **Local Preview Mode** with comprehensive seed data).*

### 3. Run Development Server
```bash
npm run dev
```
The Admin Panel will launch on **`http://localhost:3001`**.

---

## 🛡️ Production Verification
- Production Build Verification: `npm run build` exits with code `0`.
- All 10 routes (`/`, `/leads`, `/clients`, `/invoices`, `/payments`, `/aging`, `/reports`, `/team`, `/settings`, `/login`) and API routes tested and verified.
