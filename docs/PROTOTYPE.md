# ERP Finance Module — HTML Prototype Walkthrough

File: `Erp_Finance_module.html` (3,975 lines) — a comprehensive UI prototype using Font Awesome, Chart.js, and Luxon, styled with a sidebar layout and theme variables.

## Screens & Components (Typical)
- **Dashboard:** KPI cards, line/bar charts, time filters, pending actions.
- **Chart of Accounts:** Tree/flat list views, create/edit account, classification filters.
- **Journal Entries:** Create form (date, period, source), line items table (debit/credit), validation messages, lifecycle actions (draft, review, approve, post).
- **General Ledger:** Trial balance view, period status, batch posting controls.
- **Bank Reconciliation:** Statement import UI, match suggestions, variance resolution.
- **Reports:** Financial statements, exports (CSV/PDF), filters.
- **Access Controls:** Role-based visibility for approval and posting buttons.

## UI → Backend Logic Mapping (Example)
- **Create Journal**
  - POST `/api/journals` (header + lines)
  - Validation: sum(debit) == sum(credit), dates in period
- **Approve & Post Journal**
  - POST `/api/journals/{id}/approve`
  - POST `/api/journals/{id}/post` → triggers GL update
- **COA Management**
  - GET `/api/accounts` (hierarchy)
  - POST `/api/accounts` (create), PUT `/api/accounts/{id}` (update)
- **Trial Balance**
  - GET `/api/gl/trial-balance?period=YYYY-MM`
- **Period Lock**
  - POST `/api/periods/{id}/lock`
- **Bank Reconciliation**
  - POST `/api/recon/import` (statement upload)
  - GET `/api/recon/matches?period=YYYY-MM`
  - POST `/api/recon/{id}/resolve`

## Workflow Transitions (Visual)
- Draft → Review → Approval → Posted; each transition requires role permissions and records comments.
- Month-end close: tasks checklist, gating validations before lock.

## Validations & Controls
- Debit = Credit enforcement.
- No posting to locked periods.
- Strict date/amount/account status checks.
- Audit log entries on create/update/approve/post.

## Demo Script Alignment
- Use this prototype to narrate one transaction from entry to reporting, aligning with docs/PRESENTATION.md.
