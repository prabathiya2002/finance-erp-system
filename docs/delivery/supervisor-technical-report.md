# ERP Finance Module - Supervisor Technical Report

## 1. Executive Technical Summary
ERP Finance Module is a desktop-first finance system with Angular frontend, Spring Boot backend, MongoDB persistence, and Electron packaging. It supports role-based security and core accounting workflows across AP, AR, GL, fixed assets, budgeting, and reporting.

## 2. Technology Stack

### Frontend
- Angular 17 (standalone components)
- PrimeNG and PrimeIcons
- Font Awesome (local bundled assets)
- Chart.js and ng2-charts

### Backend
- Java 17
- Spring Boot 3.2.1
- Spring Web, Validation, Security, MongoDB Data
- BCrypt password hashing

### Database
- MongoDB (default database: erp_finance)

### Desktop Packaging
- Electron 31
- electron-builder 24
- NSIS setup target and portable target

## 3. High-Level Architecture
- Presentation layer: Angular SPA
- API layer: Spring Boot REST controllers
- Domain layer: accounting/business services
- Data layer: Mongo repositories
- Desktop host: Electron process starts backend and serves frontend

## 4. Security Model
- HTTP Basic authentication
- Role-based authorization in SecurityConfig
- Roles include ADMIN, SYSTEM_ADMIN, ACCOUNTANT, ASSISTANT_ACCOUNTANT, ACCOUNT_EXECUTIVE
- Session auth header managed in frontend interceptors

## 5. Module Coverage
- Accounts and Journal posting
- General Ledger and Trial Balance
- Accounts Payable and Accounts Receivable
- Fixed Assets
- Budget Management
- Financial Reports
- Reconciliation
- Company Settings
- Invoice Templates
- User Management

## 6. Backend API Surface (Top-Level)
- /api/auth
- /api/accounts
- /api/journals
- /api/gl
- /api/ap
- /api/ar
- /api/fixed-assets
- /api/budgets
- /api/reports
- /api/recon
- /api/company-settings
- /api/invoice-templates
- /api/users

## 7. Data and Accounting Behavior
- Double-entry principles enforced through journal and posting logic.
- AP/AR invoice create and payment flows generate accounting entries.
- Reverse workflows supported for AP and AR invoices.
- Posted entries update account balances.

## 8. Build and Delivery Pipeline

### Frontend
```powershell
npm run build
```

### Backend
```powershell
mvn clean package -DskipTests
```

### Desktop
```powershell
npm run build:frontend
npm run build:backend
npm run prepare:app:bundle-all
npx electron-builder --win nsis
```

## 9. Key Engineering Fixes Delivered
- AR reverse error handling and clearer failure messages
- Auth improvements: username/email login support and normalization
- UI alignment and small-window responsiveness for desktop mode
- Offline icon reliability through local bundling
- Company settings save validation and message propagation
- Portable/setup packaging reliability improvements

## 10. Risks and Limitations
- Cross-platform packaging for macOS requires mac-native build pipeline.
- Current budget warnings indicate oversized bundles.
- Security hardening can be extended with HTTPS termination and token-based auth if moving to hosted mode.

## 11. Recommendations
1. Add automated integration tests for AP/AR posting and reversal consistency.
2. Add central error catalog for API responses.
3. Add CI pipeline with build matrix and artifact retention.
4. Prepare web deployment profile for cross-platform browser access.
