# 📁 ERP Finance Module - Complete Project Structure

## 🎯 Project Overview

This is a full-stack **ERP Finance Application** that manages accounting operations including Chart of Accounts, Journal Entries, Trial Balance reporting, and Bank Reconciliation. The system implements double-entry bookkeeping principles with real-time balance calculations and user-based access control.

---

## 🛠️ Technologies Used

### **Backend Stack**
| Technology | Version | Purpose |
|------------|---------|---------|
| **Java** | 24.0.1 | Programming language |
| **Spring Boot** | 3.2.1 | Application framework |
| **Spring Data JPA** | 3.2.1 | Database ORM & repository pattern |
| **Spring Security** | 6.2.1 | Authentication & authorization | 
| **Hibernate** | 6.4.1 | JPA implementation |
| **H2 Database** | Runtime | In-memory database for development |
| **PostgreSQL Driver** | Runtime | Production database support |
| **Maven** | 3.9.11 | Build tool & dependency management |
| **BCrypt** | - | Password encryption (strength 10) |

### **Frontend Stack**
| Technology | Version | Purpose |
|------------|---------|---------|
| **Angular** | 17 | Frontend framework |
| **TypeScript** | 5.x | Programming language |
| **RxJS** | 7.x | Reactive programming |
| **Font Awesome** | 6.4.0 | Icons library |
| **Chart.js** | Latest | Data visualization |
| **xlsx (SheetJS)** | Latest | Excel export functionality |

### **Development Tools**
- **VS Code** - IDE
- **Postman/Insomnia** - API testing
- **Git** - Version control
- **PowerShell** - Terminal commands

---

## 📂 Complete Folder Structure

```
Erp_Finance/
│
├── backend/                                 # Spring Boot Backend Application
│   ├── src/
│   │   └── main/
│   │       ├── java/com/erp/finance/
│   │       │   ├── config/                  # Configuration classes
│   │       │   │   ├── SecurityConfig.java  # Spring Security setup (HTTP Basic Auth, roles)
│   │       │   │   └── WebConfig.java       # CORS configuration for frontend
│   │       │   │
│   │       │   ├── domain/                  # Entity models (JPA entities)
│   │       │   │   ├── Account.java         # Account entity (COA)
│   │       │   │   ├── AccountType.java     # Enum: ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
│   │       │   │   ├── APInvoice.java       # Accounts Payable invoice entity
│   │       │   │   ├── APPayment.java       # AP payment entity
│   │       │   │   ├── ARInvoice.java       # Accounts Receivable invoice entity
│   │       │   │   ├── ARPayment.java       # AR payment entity
│   │       │   │   ├── Budget.java          # Budget entity
│   │       │   │   ├── BudgetLine.java      # Budget line items
│   │       │   │   ├── Customer.java        # Customer entity
│   │       │   │   ├── FixedAsset.java      # Fixed asset entity
│   │       │   │   ├── JournalEntry.java    # Journal entry entity
│   │       │   │   ├── JournalLine.java     # Journal line items (debit/credit)
│   │       │   │   ├── JournalStatus.java   # Enum: DRAFT, REVIEW, APPROVAL, POSTED
│   │       │   │   ├── ReconItem.java       # Bank reconciliation items
│   │       │   │   ├── ReconStatus.java     # Enum: UNMATCHED, MATCHED, REVIEW
│   │       │   │   ├── User.java            # User entity for authentication
│   │       │   │   └── Vendor.java          # Vendor entity
│   │       │   │
│   │       │   ├── repository/              # Spring Data JPA repositories
│   │       │   │   ├── AccountRepository.java        # Account CRUD operations
│   │       │   │   ├── APInvoiceRepository.java      # AP invoice queries
│   │       │   │   ├── APPaymentRepository.java      # AP payment queries
│   │       │   │   ├── ARInvoiceRepository.java      # AR invoice queries
│   │       │   │   ├── ARPaymentRepository.java      # AR payment queries
│   │       │   │   ├── BudgetRepository.java         # Budget queries
│   │       │   │   ├── BudgetLineRepository.java     # Budget line queries
│   │       │   │   ├── CustomerRepository.java       # Customer CRUD operations
│   │       │   │   ├── FixedAssetRepository.java     # Fixed asset queries
│   │       │   │   ├── JournalRepository.java        # Journal queries (by period, status)
│   │       │   │   ├── ReconItemRepository.java      # Reconciliation queries
│   │       │   │   ├── UserRepository.java           # User authentication queries
│   │       │   │   └── VendorRepository.java         # Vendor CRUD operations
│   │       │   │
│   │       │   ├── service/                 # Business logic layer
│   │       │   │   ├── GLService.java       # General Ledger service (Trial Balance calculation)
│   │       │   │   ├── PostingService.java  # Journal posting & balance updates
│   │       │   │   └── UserService.java     # User management service
│   │       │   │
│   │       │   ├── web/                     # REST Controllers
│   │       │   │   ├── AccountController.java    # /api/accounts endpoints
│   │       │   │   ├── AuthController.java       # /api/auth/me endpoint
│   │       │   │   ├── GLController.java         # /api/gl/trial-balance endpoint
│   │       │   │   ├── JournalController.java    # /api/journals endpoints
│   │       │   │   ├── ReconController.java      # /api/recon endpoints
│   │       │   │   └── UserController.java       # /api/users endpoints (user management)
│   │       │   │
│   │       │   └── ErpFinanceApplication.java   # Spring Boot main class
│   │       │
│   │       └── resources/
│   │           └── application.properties   # Database & server configuration
│   │
│   ├── target/                              # Compiled classes & JAR file
│   └── pom.xml                              # Maven dependencies & build config
│
├── frontend/                                # Angular Frontend Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── accounts.component.ts        # Chart of Accounts page (create, edit, view accounts)
│   │   │   ├── accounts-payable.component.ts # Accounts Payable page (vendors, invoices, payments)
│   │   │   ├── accounts-receivable.component.ts # Accounts Receivable page (customers, invoices, payments)
│   │   │   ├── app.component.ts             # Root component (sidebar, topbar, user dropdown)
│   │   │   ├── app.config.ts                # App configuration & providers
│   │   │   ├── app.routes.ts                # Routing configuration
│   │   │   ├── auth.service.ts              # Authentication service (user info, permissions)
│   │   │   ├── budget.component.ts          # Budget planning & tracking page
│   │   │   ├── dashboard.component.ts       # Dashboard page (stats, accounting equation)
│   │   │   ├── financial-reports.component.ts # Financial reports (P&L, Balance Sheet, Cash Flow)
│   │   │   ├── fixed-assets.component.ts    # Fixed Assets management page
│   │   │   ├── general-ledger.component.ts  # General Ledger page
│   │   │   ├── journals.component.ts        # Journal entries page (create, approve, post)
│   │   │   ├── recon.component.ts           # Bank reconciliation page
│   │   │   ├── services.ts                  # HTTP services (AccountsService, JournalsService, etc.)
│   │   │   ├── trial-balance.component.ts   # Trial balance report page
│   │   │   └── user-management.component.ts # User management page (SYSTEM_ADMIN only)
│   │   │
│   │   ├── main.ts                          # Bootstrap file (HTTP interceptor for auth)
│   │   ├── index.html                       # HTML entry point
│   │   └── styles.css                       # Global styles
│   │
│   ├── angular.json                         # Angular CLI configuration
│   ├── package.json                         # npm dependencies
│   ├── tsconfig.json                        # TypeScript compiler config
│   └── STYLING.md                           # Styling documentation
│
├── Erp_Finance_module.html                  # Legacy standalone HTML version
│
├── PROJECT_STRUCTURE.md                     # This file
├── FIX_SUMMARY.md                           # Complete fix documentation
├── TESTING_GUIDE.md                         # Testing instructions
└── CHART_OF_ACCOUNTS_GUIDE.md              # User guide for COA module
```

---

## 🔍 Detailed File Descriptions

### **Backend Files**

#### **Configuration Layer**

**`SecurityConfig.java`**
- Configures Spring Security with HTTP Basic Authentication
- Defines three user roles: `SYSTEM_ADMIN`, `ACCOUNTANT`, and `ACCOUNT_EXECUTIVE`
- Default users created:
  - `sysadmin/admin123` - SYSTEM_ADMIN (full system access including user management)
  - `admin/admin123` - ACCOUNTANT (full access to financial modules)
  - `viewer/viewer123` - ACCOUNT_EXECUTIVE (read-only access)
- Role-based endpoint protection:
  - GET requests: All authenticated users
  - POST/PUT/DELETE: SYSTEM_ADMIN and ACCOUNTANT roles
  - User management endpoints: SYSTEM_ADMIN only
- BCrypt password encryption (strength 10)
- In-memory user storage

**`WebConfig.java`**
- CORS configuration to allow frontend (localhost:4200)
- Permits credentials for authentication headers
- Allows all HTTP methods (GET, POST, PUT, DELETE)

---

#### **Domain Layer (Entities)**

**`Account.java`**
- Represents Chart of Accounts entries
- Fields: `id`, `code`, `name`, `type`, `subType`, `parentId`, `balance`, `status`
- JPA annotations for database mapping
- Balance stored as `BigDecimal` for precision

**`AccountType.java`**
- Enum defining 5 account types:
  - `ASSET` - Resources owned (Cash, Inventory)
  - `LIABILITY` - Obligations owed (Accounts Payable)
  - `EQUITY` - Owner's investment
  - `REVENUE` - Income earned
  - `EXPENSE` - Costs incurred

**`JournalEntry.java`**
- Represents accounting journal entries
- Fields: `id`, `date`, `period`, `status`, `lines` (OneToMany relationship)
- Cascade operations to journal lines
- Lazy loading for performance

**`JournalLine.java`**
- Individual debit/credit lines in a journal
- Fields: `id`, `accountId`, `debit`, `credit`, `description`, `journalId`
- ManyToOne relationship with JournalEntry

**`JournalStatus.java`**
- Enum for journal workflow:
  - `DRAFT` - Initial creation
  - `REVIEW` - Under review
  - `APPROVAL` - Approved for posting
  - `POSTED` - Posted to General Ledger (affects account balances)

**`ReconItem.java`**
- Bank reconciliation line items
- Fields: `id`, `date`, `reference`, `amount`, `status`, `matchedJournalId`, `variance`
- Tracks bank statement vs. book records

**`ReconStatus.java`**
- Enum: `UNMATCHED`, `MATCHED`, `REVIEW`

**`User.java`**
- User authentication and authorization entity
- Fields: `id`, `username` (unique), `password` (BCrypt encrypted), `fullName`, `email` (unique), `phone`, `role`, `status`, `avatar`, `department`, `notes`, `createdDate`, `lastLogin`
- Role enum: `SYSTEM_ADMIN`, `ACCOUNTANT`, `ACCOUNT_EXECUTIVE`
- Status enum: `ACTIVE`, `INACTIVE`, `LOCKED`
- Password stored with BCrypt encryption (never returned in API responses)

**`Vendor.java`**
- Vendor/supplier master data
- Fields: `id`, `name`, `contactPerson`, `email`, `phone`, `address`, `status`, `accountId`
- Links to Chart of Accounts for AP transactions

**`Customer.java`**
- Customer master data
- Fields: `id`, `name`, `contactPerson`, `email`, `phone`, `address`, `status`, `accountId`
- Links to Chart of Accounts for AR transactions

**`APInvoice.java` & **`APPayment.java`**
- Accounts Payable invoice and payment entities
- Track vendor bills and payments
- Status tracking: PENDING, OVERDUE, PAID

**`ARInvoice.java` & **`ARPayment.java`**
- Accounts Receivable invoice and payment entities
- Track customer invoices and collections
- Status tracking: PENDING, OVERDUE, PAID, PARTIALLY_PAID

**`FixedAsset.java`**
- Fixed assets register
- Fields: `assetCode`, `assetName`, `category`, `purchaseCost`, `purchaseDate`, `depreciationMethod`, `usefulLifeYears`, `accumulatedDepreciation`, `salvageValue`, `location`, `status`
- Category enum: BUILDING, EQUIPMENT, FURNITURE, VEHICLE, COMPUTER, LAND, MACHINERY, OTHER
- Depreciation methods: STRAIGHT_LINE, DECLINING_BALANCE, UNITS_OF_PRODUCTION

**`Budget.java` & **`BudgetLine.java`**
- Budget planning and tracking
- Budget fields: `name`, `fiscalYear`, `period` (MONTHLY/QUARTERLY/ANNUALLY), `startDate`, `endDate`, `type` (OPERATING/CAPITAL/CASH_FLOW/MASTER), `status` (DRAFT/SUBMITTED/APPROVED/REJECTED/ACTIVE/CLOSED)
- Budget lines link to Chart of Accounts with planned amounts

---

#### **Repository Layer**

**`AccountRepository.java`**
- Extends `JpaRepository<Account, Long>`
- Provides CRUD operations for accounts
- Custom query methods:
  - `findByCode(String code)`
  - `findByType(AccountType type)`

**`JournalRepository.java`**
- Extends `JpaRepository<JournalEntry, Long>`
- Custom queries:
  - `findByPeriod(String period)`
  - `findByStatus(JournalStatus status)`
  - `findByPeriodAndStatus(String period, JournalStatus status)`

**`ReconItemRepository.java`**
- Extends `JpaRepository<ReconItem, Long>`
- Query methods for reconciliation matching

**`UserRepository.java`**
- Extends `JpaRepository<User, Long>`
- Custom queries:
  - `findByUsername(String username)`
  - `existsByUsername(String username)`
  - `existsByEmail(String email)`
  - `findByRole(User.UserRole role)`
- Used for authentication and user management

**`VendorRepository.java` & **`CustomerRepository.java`**
- Master data repositories for vendors and customers
- Standard CRUD operations
- Used in AP and AR modules

**`APInvoiceRepository.java`, **`APPaymentRepository.java`**, **`ARInvoiceRepository.java`**, **`ARPaymentRepository.java`**
- Repositories for AP/AR invoice and payment tracking
- Query methods for status filtering and vendor/customer lookups

**`FixedAssetRepository.java`**
- Repository for fixed assets management
- Query methods for asset category and status filtering

**`BudgetRepository.java` & **`BudgetLineRepository.java`**
- Budget planning and tracking repositories
- Query methods for fiscal year and status filtering

---

#### **Service Layer**

**`GLService.java`**
- **General Ledger business logic**
- `computeTrialBalance(String period)` method:
  - Fetches all POSTED journals for the period
  - Calculates totals by account type (assets, liabilities, equity, revenue, expenses)
  - Applies debit/credit rules based on account type
  - Computes total equity = equity + revenue - expenses
  - Validates accounting equation: `Assets = Liabilities + Total Equity`
  - Returns `TrialBalance` object with all totals and validation status

**`PostingService.java`**
- **Journal posting engine**
- `postToGL(JournalEntry journal)` method:
  - Validates journal is in APPROVAL status
  - Validates total debits = total credits
  - For each journal line:
    - Fetches the account
    - Calculates new balance based on account type:
      - **Assets/Expenses**: balance += debit - credit
      - **Liabilities/Equity/Revenue**: balance += credit - debit
    - Updates account balance
  - Changes journal status to POSTED
  - Returns success/error response

**`UserService.java`**
- **User management business logic**
- Methods:
  - `createUser(User user)` - Create new user with BCrypt password encryption
  - `updateUser(Long id, User userDetails)` - Update user details (preserves existing password)
  - `deleteUser(Long id)` - Delete user
  - `getUserById(Long id)` - Fetch user by ID
  - `getUserByUsername(String username)` - Fetch by username
  - `getAllUsers()` - List all users
  - `getUsersByRole(UserRole role)` - Filter by role
  - `changePassword(Long id, String newPassword)` - Update password with BCrypt
- Password handling:
  - New passwords encrypted with BCrypt (strength 10)
  - Existing passwords preserved during updates
  - Passwords never exposed in API responses

---

#### **Web Layer (Controllers)**

**`AccountController.java`**
- REST API for Chart of Accounts
- Endpoints:
  - `GET /api/accounts` - List all accounts
  - `GET /api/accounts/{id}` - Get account by ID
  - `POST /api/accounts` - Create new account (ACCOUNTANT only)
  - `PUT /api/accounts/{id}` - Update account (ACCOUNTANT only)
  - `DELETE /api/accounts/{id}` - Delete account (ACCOUNTANT only)

**`AuthController.java`**
- Authentication API
- Endpoint:
  - `GET /api/auth/me` - Get current user info
    - Returns: `username`, `roles[]`, `canEdit` (boolean)
    - Used by frontend to show/hide edit buttons

**`GLController.java`**
- General Ledger API
- Endpoint:
  - `GET /api/gl/trial-balance?period=202601` - Get trial balance
    - Returns: assets, liabilities, equity, revenue, expenses, equationOk

**`JournalController.java`**
- Journal Entries API
- Endpoints:
  - `GET /api/journals` - List all journals
  - `GET /api/journals/{id}` - Get journal with lines
  - `POST /api/journals` - Create journal (ACCOUNTANT only)
  - `POST /api/journals/{id}/approve` - Approve journal (ACCOUNTANT only)
  - `POST /api/journals/{id}/post` - Post to GL (ACCOUNTANT only)
  - `DELETE /api/journals/{id}` - Delete journal (ACCOUNTANT only)

**`ReconController.java`**
- Bank Reconciliation API
- Endpoints:
  - `GET /api/recon/items` - List recon items
  - `POST /api/recon/items` - Create recon item
  - `POST /api/recon/match` - Match item with journal

**`UserController.java`**
- User Management API (SYSTEM_ADMIN only)
- Endpoints:
  - `GET /api/users` - List all users (passwords excluded)
  - `GET /api/users/{id}` - Get user by ID
  - `GET /api/users/username/{username}` - Get user by username
  - `POST /api/users` - Create new user (with password encryption)
  - `PUT /api/users/{id}` - Update user (preserves existing password)
  - `DELETE /api/users/{id}` - Delete user
  - `POST /api/users/{id}/change-password` - Change user password
  - `GET /api/users/role/{role}` - Filter users by role
- Security: All endpoints require SYSTEM_ADMIN role
- Note: `@PathVariable("id")` explicitly specified to avoid Spring reflection issues

---

#### **Configuration Files**

**`application.properties`**
```properties
server.port=8080
spring.application.name=erp-finance-backend
spring.datasource.url=jdbc:h2:mem:erpdb
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
spring.h2.console.enabled=true
```

**`pom.xml`**
- Maven build configuration
- Dependencies: Spring Boot starters, Security, JPA, H2, PostgreSQL
- Compiler plugin with `-parameters` flag for Spring @PathVariable support
- Java 17 source/target

---

### **Frontend Files**

#### **Core Components**

**`app.component.ts`**
- **Root component** - Layout wrapper
- Features:
  - Sidebar navigation menu
  - Top bar with user dropdown
  - Two user profiles: Accountant (full access) and Account Executive (read-only)
  - User switching with authentication header updates
  - Session storage for auth persistence
  - Auto-initialization with default user (admin)
- Methods:
  - `initializeAuth()` - Sets default credentials on first load
  - `switchUser(user)` - Changes active user and reloads page
  - `toggleUserMenu()` - Shows/hides user dropdown

**`dashboard.component.ts`**
- **Dashboard page** - Financial overview
- Real-time statistics:
  - Total Assets, Liabilities, Equity, Revenue, Expenses
  - Net Income calculation
  - Accounting equation validation
  - Chart of Accounts count
  - Journal entries count (total, pending, posted)
- Recent activity table (last 10 journals)
- Quick action buttons to other pages
- Auto-refreshes data on load

**`accounts.component.ts`**
- **Chart of Accounts page** - Account management
- Features:
  - Three-tab interface:
    1. **Accounts List** - CRUD operations
    2. **Account Hierarchy** - Tree view by type
    3. **Account Balances** - Summary cards by type
  - Create/Edit account modal with validation
  - Account type badges with color coding
  - Sub-type dropdown (Current Asset, Fixed Asset, etc.)
  - Load sample data button (14 standard accounts)
  - Search and filter functionality
  - Permission-aware UI (hide edit buttons for ACCOUNT_EXECUTIVE)
  - Excel export functionality (exports all account data to .xlsx file)
- Methods:
  - `loadAccounts()` - Fetch all accounts from API
  - `openModal(mode, account?)` - Show create/edit form
  - `saveAccount()` - POST/PUT request
  - `createJournalEntry(account)` - Quick journal creation
  - `loadSampleData()` - Insert 14 standard accounts
  - `exportAccounts()` - Export to Excel using xlsx library

**`accounts-payable.component.ts`**
- **Accounts Payable page** - Vendor management and bill tracking
- Three-tab interface:
  1. **Vendors** - Vendor master data management
  2. **Invoices** - AP invoice tracking (status: PENDING, OVERDUE, PAID)
  3. **Payments** - Payment history and recording
- Features:
  - Vendor CRUD operations
  - Invoice creation and tracking
  - Payment recording with multiple payment methods
  - Status tracking and filtering
  - Excel export with vendor name lookup
  - Permission-based UI (edit buttons for SYSTEM_ADMIN and ACCOUNTANT only)

**`accounts-receivable.component.ts`**
- **Accounts Receivable page** - Customer management and invoice tracking
- Three-tab interface:
  1. **Customers** - Customer master data management
  2. **Invoices** - AR invoice tracking (status: PENDING, OVERDUE, PAID, PARTIALLY_PAID)
  3. **Payments** - Payment receipts and recording
- Features:
  - Customer CRUD operations
  - Invoice creation and tracking
  - Payment receipt recording
  - Balance tracking for partial payments
  - Excel export with customer name lookup
  - Collections and Aging Analysis tabs (placeholder for future implementation)
  - Permission-based UI

**`fixed-assets.component.ts`**
- **Fixed Assets page** - Asset register and depreciation tracking
- Features:
  - Asset registration with detailed information
  - Asset categories: BUILDING, EQUIPMENT, FURNITURE, VEHICLE, COMPUTER, LAND, MACHINERY, OTHER
  - Depreciation methods: STRAIGHT_LINE, DECLINING_BALANCE, UNITS_OF_PRODUCTION
  - Net book value calculation (Purchase Cost - Accumulated Depreciation)
  - Asset disposal tracking
  - Location and useful life tracking
  - Excel export with net book value calculation
  - Status tracking: ACTIVE, DISPOSED, FULLY_DEPRECIATED

**`budget.component.ts`**
- **Budget Planning page** - Budget creation and tracking
- Features:
  - Budget creation with fiscal year and period selection
  - Budget types: OPERATING, CAPITAL, CASH_FLOW, MASTER
  - Budget periods: MONTHLY, QUARTERLY, ANNUALLY
  - Budget line items linked to Chart of Accounts
  - Line types: REVENUE, EXPENSE, ASSET, LIABILITY, EQUITY
  - Budget workflow: DRAFT → SUBMITTED → APPROVED/REJECTED → ACTIVE → CLOSED
  - Multi-sheet Excel export (Budget Details + Line Items)
  - Budget totals and variance analysis (placeholder)
  - Approval tracking (approved by, approved date)

**`financial-reports.component.ts`**
- **Financial Reports page** - Standard financial statements
- Report Types:
  1. **Income Statement (P&L)** - Revenue and expenses summary
  2. **Balance Sheet** - Assets, liabilities, and equity snapshot
  3. **Cash Flow Statement** - Cash movements (placeholder)
  4. **Trial Balance** - Account balances verification
- Features:
  - Period selection for report generation
  - Report-specific formatting
  - Excel export with proper column headers
  - Print-friendly layout

**`general-ledger.component.ts`**
- **General Ledger page** - Complete transaction history
- Features:
  - Account-wise transaction listing
  - Date range filtering
  - Running balance calculation
  - Debit/credit details
  - Journal reference linking
  - Excel export functionality

**`journals.component.ts`**
- **Journal Entries page** - Transaction recording
- Features:
  - Create journal with multiple lines
  - Dynamic line addition (Add Line button)
  - Account selection dropdown
  - Automatic debit/credit balance validation
  - Journal approval workflow (Draft → Approval → Posted)
  - Journal list with status badges
  - View journal details modal
  - Delete draft journals
  - Permission-based button visibility
- Workflow:
  1. Create journal → Status: DRAFT
  2. Click "Approve" → Status: APPROVAL
  3. Click "Post to GL" → Status: POSTED (updates account balances)
- Validation:
  - Total debits must equal total credits
  - All fields required
  - Prevents posting unbalanced journals

**`trial-balance.component.ts`**
- **Trial Balance Report page** - Financial statements
- Features:
  - Period selection dropdown (202601, 202602, etc.)
  - Six summary cards:
    - Total Assets
    - Total Liabilities
    - Total Equity (includes revenue - expenses)
    - Total Revenue
    - Total Expenses
    - Accounting Equation validation (Valid/Invalid badge)
  - Accounting equation explanation box
  - Account-by-account breakdown table
  - Debit/Credit columns
  - Net balance column
- Formula: `Assets = Liabilities + Equity + (Revenue - Expenses)`

**`recon.component.ts`**
- **Bank Reconciliation page** - Statement matching
- Features:
  - Import bank statement items
  - Match transactions with journals
  - Variance calculation
  - Status tracking (Unmatched/Matched/Review)
  - Automatic matching suggestions
  - Manual matching interface

**`user-management.component.ts`**
- **User Management page** - System administration (SYSTEM_ADMIN only)
- Features:
  - Four summary cards: Total Users, Active Users, Admins, Accountants
  - User list table with filtering and search
  - Filter by role (SYSTEM_ADMIN, ACCOUNTANT, ACCOUNT_EXECUTIVE)
  - Filter by status (ACTIVE, INACTIVE, LOCKED)
  - Search by name or username
  - Create/Edit user modal with validation
  - Change password modal
  - Delete user confirmation
  - Role and status badges with color coding
  - Avatar display
  - Last login tracking
  - Department and notes fields
  - Responsive table design with horizontal scrolling
- User Fields:
  - Username (unique, required)
  - Password (required for new users, BCrypt encrypted)
  - Full Name (required)
  - Email (unique, required)
  - Phone, Department, Notes (optional)
  - Avatar emoji (default: 👤)
  - Role (SYSTEM_ADMIN/ACCOUNTANT/ACCOUNT_EXECUTIVE)
  - Status (ACTIVE/INACTIVE/LOCKED)
- Password Handling:
  - New users: Password encrypted before saving
  - Edit users: Password field excluded from updates
  - Change Password: Separate modal for password changes
- Validation:
  - Unique username check
  - Unique email check
  - Required field validation
  - Error message display

---

#### **Services**

**`auth.service.ts`**
- **Authentication service** - User management
- `BehaviorSubject<UserInfo>` for reactive state
- Methods:
  - `getCurrentUser()` - Fetch user from `/api/auth/me`
  - `canEdit()` - Check if user has edit permissions
  - `isAdmin()` - Check if user is ACCOUNTANT
  - `getUsername()` - Get current username
- Constructor initializes default auth header if missing

**`services.ts`**
- **HTTP services** - API communication
- `AccountsService`:
  - `list()` - GET /api/accounts
  - `create(account)` - POST /api/accounts
- `JournalsService`:
  - `list()` - GET /api/journals
  - `getById(id)` - GET /api/journals/{id}
  - `create(journal)` - POST /api/journals
  - `approve(id)` - POST /api/journals/{id}/approve
  - `post(id)` - POST /api/journals/{id}/post
  - `delete(id)` - DELETE /api/journals/{id}
- `GlService`:
  - `trialBalance(period)` - GET /api/gl/trial-balance
- `ReconService`:
  - Reconciliation API methods

---

#### **Configuration Files**

**`main.ts`**
- Angular bootstrap file
- HTTP interceptor for authentication:
  - Reads `authHeader` from sessionStorage
  - Adds `Authorization` header to all requests
  - Sets `withCredentials: true` for CORS

**`app.config.ts`**
- Application configuration
- Providers: `provideRouter`, `provideHttpClient`

**`app.routes.ts`**
- Route definitions:
  - `/dashboard` - DashboardComponent
  - `/accounts` - AccountsComponent
  - `/general-ledger` - GeneralLedgerComponent
  - `/accounts-payable` - AccountsPayableComponent
  - `/accounts-receivable` - AccountsReceivableComponent
  - `/fixed-assets` - FixedAssetsComponent
  - `/budget` - BudgetComponent
  - `/journals` - JournalsComponent
  - `/financial-reports` - FinancialReportsComponent
  - `/trial-balance` - TrialBalanceComponent
  - `/recon` - ReconComponent
  - `/user-management` - UserManagementComponent (SYSTEM_ADMIN only)
  - `''` - Redirect to dashboard

**`package.json`**
```json
{
  "dependencies": {
    "@angular/core": "^17.0.0",
    "@angular/common": "^17.0.0",
    "@angular/router": "^17.0.0",
    "rxjs": "^7.8.0",
    "tslib": "^2.3.0",
    "xlsx": "latest"
  }
}
```

**`angular.json`**
- Angular CLI build configuration
- Output path, assets, styles, scripts
- Build and serve configurations

**`tsconfig.json`**
- TypeScript compiler options
- Target: ES2022
- Module: ES2020
- Strict mode enabled

---

## 🔐 Security Architecture

### **Authentication Flow**
1. Frontend stores credentials in sessionStorage: `Basic <base64(username:password)>`
2. HTTP interceptor adds `Authorization` header to all requests
3. Spring Security validates credentials with in-memory UserDetailsService
4. BCrypt verifies password hash
5. Grants access based on user role

### **Users & Roles**
| Username | Password | Role | Permissions |
|----------|----------|------|-------------|
| sysadmin | admin123 | SYSTEM_ADMIN | Full system access + user management |
| admin | admin123 | ACCOUNTANT | Full financial module access (CRUD) |
| viewer | viewer123 | ACCOUNT_EXECUTIVE | Read-only access |

### **Endpoint Protection**
```java
.requestMatchers("GET", "/api/**").hasAnyRole("SYSTEM_ADMIN", "ACCOUNTANT", "ACCOUNT_EXECUTIVE")
.requestMatchers("POST", "/api/**").hasAnyRole("SYSTEM_ADMIN", "ACCOUNTANT")
.requestMatchers("PUT", "/api/**").hasAnyRole("SYSTEM_ADMIN", "ACCOUNTANT")
.requestMatchers("DELETE", "/api/**").hasAnyRole("SYSTEM_ADMIN", "ACCOUNTANT")
.requestMatchers("/api/users/**").hasRole("SYSTEM_ADMIN")  // User management restricted
```

---

## 🧮 Accounting Logic

### **Balance Calculation**
```
Assets & Expenses:  newBalance = currentBalance + debit - credit
Liabilities, Equity, Revenue: newBalance = currentBalance - debit + credit
```

### **Trial Balance Formula**
```
Total Equity = Equity + Revenue - Expenses
Assets = Liabilities + Total Equity
```

### **Double-Entry Rule**
```
Total Debits = Total Credits (enforced in journal validation)
```

---

## 🔄 Data Flow

### **Journal Posting Workflow**
```
User creates journal (DRAFT)
    ↓
User clicks "Approve" → Status: APPROVAL
    ↓
User clicks "Post to GL"
    ↓
Backend PostingService:
    - Validates balance
    - Updates account balances
    - Sets status to POSTED
    ↓
Frontend refreshes:
    - Dashboard shows updated stats
    - Trial Balance shows new totals
    - Accounts show updated balances
```

---

## 🚀 How to Run

### **Backend**
```bash
cd backend
mvn clean compile
mvn spring-boot:run
```
Server runs on `http://localhost:8080`

### **Frontend**
```bash
cd frontend
npm install
ng serve
```
App runs on `http://localhost:4200`

### **Access**
- **Dashboard**: http://localhost:4200/dashboard
- **Login**: Use sysadmin/admin123 (System Admin), admin/admin123 (Accountant), or viewer/viewer123 (Account Executive)
- **H2 Console**: http://localhost:8080/h2-console
- **User Management**: http://localhost:4200/user-management (SYSTEM_ADMIN only)

---

## 📊 Key Features

✅ **Chart of Accounts** - Multi-type accounts with hierarchy and Excel export
✅ **General Ledger** - Complete transaction history and account balances
✅ **Journal Entries** - Multi-line transactions with debit/credit and workflow
✅ **Journal Workflow** - Draft → Approval → Posted
✅ **Trial Balance** - Real-time financial reporting
✅ **Accounts Payable** - Vendor management, invoicing, and payment tracking
✅ **Accounts Receivable** - Customer management, invoicing, and collections
✅ **Fixed Assets** - Asset register with depreciation tracking
✅ **Budget Planning** - Multi-period budgets with line-item detail
✅ **Financial Reports** - P&L, Balance Sheet, Cash Flow, Trial Balance
✅ **Bank Reconciliation** - Statement matching
✅ **Dashboard** - Live financial statistics and KPIs
✅ **User Management** - RBAC with 3 user roles (SYSTEM_ADMIN, ACCOUNTANT, ACCOUNT_EXECUTIVE)
✅ **User Authentication** - BCrypt password encryption and session management
✅ **Excel Export** - Export functionality for all major modules using xlsx library
✅ **Real-time Calculations** - Automatic balance updates and validation
✅ **Accounting Validation** - Equation checks and debit/credit balancing
✅ **Responsive UI** - Professional design with horizontal scrolling tables

---

## 📚 Documentation Files

- **PROJECT_STRUCTURE.md** - This file (architecture overview)
- **FIX_SUMMARY.md** - Complete fix history and implementation details
- **TESTING_GUIDE.md** - Step-by-step testing instructions
- **CHART_OF_ACCOUNTS_GUIDE.md** - User guide for COA module
- **STYLING.md** - Frontend styling guidelines

---

## 🎓 Learning Outcomes

This project demonstrates:
- Full-stack development (Spring Boot + Angular)
- RESTful API design with comprehensive CRUD operations
- JPA/Hibernate ORM with multiple entity relationships
- Spring Security authentication and authorization
- Role-based access control (RBAC) with 3 user levels
- BCrypt password encryption
- Angular standalone components (Angular 17+)
- Reactive programming with RxJS
- HTTP interceptors for authentication headers
- Excel export with xlsx (SheetJS) library
- Professional UI/UX with responsive tables
- Double-entry bookkeeping principles
- Financial module integration (AP, AR, Fixed Assets, Budget)
- Workflow management (journal approval, budget approval)
- Master data management (vendors, customers, assets)
- Comprehensive financial reporting

---

## 📝 Recent Updates

### **User Management Module** (Latest)
- Complete user CRUD operations with BCrypt password encryption
- Three-tier role system: SYSTEM_ADMIN, ACCOUNTANT, ACCOUNT_EXECUTIVE
- User status management: ACTIVE, INACTIVE, LOCKED
- Password change functionality with separate modal
- User filtering by role and status
- Search functionality by name or username
- Responsive table design with horizontal scrolling
- Summary cards for user statistics
- Default users created on application startup

### **Excel Export Functionality**
- Implemented xlsx library integration
- Export functionality for all major modules:
  - Chart of Accounts
  - Accounts Payable (with vendor name lookup)
  - Accounts Receivable (with customer name lookup)
  - Fixed Assets (with net book value calculation)
  - Budget (multi-sheet export with line items)
  - Financial Reports (report-type-specific formatting)
- Empty data validation before export
- Proper column headers and data formatting

### **Security Enhancements**
- Added SYSTEM_ADMIN role for system administration
- Protected user management endpoints
- Improved password handling (never exposed in API responses)
- Enhanced error handling with detailed messages
- Fixed @PathVariable annotation for Spring compatibility

### **UI/UX Improvements**
- Responsive table design with overflow handling
- Role-based button visibility
- Improved error message display
- Color-coded badges for roles and statuses
- Professional modal designs for user management

---

**🎊 Congratulations! You now have a complete understanding of the ERP Finance Module architecture!**
