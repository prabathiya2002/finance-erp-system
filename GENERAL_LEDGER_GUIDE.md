# General Ledger Guide

## Overview
The General Ledger is the central hub for all accounting activities in the ERP Finance system. It implements double-entry bookkeeping principles and provides comprehensive tools for journal entry management, trial balance verification, account ledger analysis, and period closing procedures.

## Accounting Principles Implemented

### 1. **Double-Entry Bookkeeping**
Every transaction must have equal debits and credits:
- **Debit = Credit** for each journal entry
- No unbalanced entries are allowed
- System validates totals before posting

### 2. **Accounting Equation**
The fundamental accounting equation is maintained:
```
Assets = Liabilities + Equity
```

Extended to include temporary accounts:
```
Assets = Liabilities + (Equity + Revenue - Expenses)
```

### 3. **Account Types and Normal Balances**
- **Assets**: Debit increases, Credit decreases
- **Liabilities**: Credit increases, Debit decreases
- **Equity**: Credit increases, Debit decreases
- **Revenue**: Credit increases (income)
- **Expenses**: Debit increases (costs)

## General Ledger Features

### Tab 1: Journal Entries

#### Purpose
Manage all journal entries with full CRUD operations and workflow management.

#### Features
- **Create Journal Entry**: Add new entries with multiple line items
- **Search & Filter**: Find entries by status, date, or text
- **Workflow Stages**:
  1. **DRAFT**: Initial creation, can be edited
  2. **PENDING_APPROVAL**: Submitted for review
  3. **POSTED**: Final, locked entry in the general ledger

#### Workflow Process
```
Create Entry → Review → Approve → Post to GL
```

#### Statistics
- **Total Journal Entries**: Count of all entries
- **Unposted Entries**: Entries not yet in GL (DRAFT + PENDING_APPROVAL)
- **This Month**: Entries created in current period
- **Debit/Credit Balance**: Overall balance check

#### Validation Rules
1. **Period Format**: Must be YYYYMM (e.g., 202401 for January 2024)
2. **Date**: Must be valid transaction date
3. **Line Items**: Minimum 2 lines required
4. **Balance**: Total Debits must equal Total Credits
5. **Accounts**: Must select valid chart of accounts entries

#### Example Entry
```
Date: 2024-01-15
Period: 202401
Description: Receive cash from customer

Lines:
- Cash (1001)         Debit: $5,000.00  Credit: $0.00
- Accounts Receivable Debit: $0.00      Credit: $5,000.00
Total:               $5,000.00         $5,000.00  ✓ Balanced
```

### Tab 2: Trial Balance

#### Purpose
Verify that all debits equal all credits and the accounting equation balances.

#### Features
- **Period Selection**: Choose specific accounting period (YYYYMM)
- **6 Summary Cards**:
  1. **Total Assets**: Sum of all asset accounts
  2. **Total Liabilities**: Sum of all liability accounts
  3. **Total Equity**: Equity + (Revenue - Expenses)
  4. **Total Revenue**: Income from operations
  5. **Total Expenses**: Costs of operations
  6. **Equation Status**: Balanced/Unbalanced indicator

#### Accounting Equation Verification
The system displays:
```
Assets ($X) = Liabilities ($Y) + Total Equity ($Z)
✓ Books are BALANCED
```

Or if unbalanced:
```
Assets ($X) ≠ Liabilities ($Y) + Total Equity ($Z)
⚠ Books are UNBALANCED - Difference: $XX
```

#### Account Type Breakdown
Table showing each account with:
- Account Code
- Account Name
- Account Type (with colored badges)
- Debit Balance
- Credit Balance
- Net Balance

#### How to Use
1. Enter period in YYYYMM format (e.g., 202401)
2. Click "Generate Report"
3. Review summary statistics
4. Verify accounting equation
5. Examine individual account balances
6. Investigate any imbalances

### Tab 3: Ledger Details

#### Purpose
View complete transaction history for any account with running balance calculation.

#### Features
- **Account Selection**: Dropdown of all chart of accounts
- **Transaction History**: Chronological list of all transactions
- **Running Balance**: Calculate balance after each transaction
- **Summary Statistics**:
  - Total Debits
  - Total Credits
  - Net Change

#### Running Balance Calculation

**For Asset & Expense Accounts:**
```
Running Balance = Previous Balance + Debit - Credit
```

**For Liability, Equity & Revenue Accounts:**
```
Running Balance = Previous Balance - Debit + Credit
```

#### Transaction Table Columns
- **Date**: Transaction date
- **Journal ID**: Reference to source entry
- **Description**: Transaction description
- **Debit**: Debit amount
- **Credit**: Credit amount
- **Running Balance**: Balance after this transaction

#### Example: Cash Account (Asset)
```
Opening Balance: $0.00

Date       | Description        | Debit    | Credit   | Balance
-----------|-------------------|----------|----------|----------
2024-01-01 | Initial Capital   | $10,000  | $0       | $10,000
2024-01-05 | Purchase Supplies | $0       | $500     | $9,500
2024-01-10 | Customer Payment  | $2,000   | $0       | $11,500
2024-01-15 | Pay Rent          | $0       | $1,200   | $10,300

Summary:
- Total Debits: $12,000
- Total Credits: $1,700
- Net Change: $10,300
```

#### How to Use
1. Select account from dropdown
2. System automatically loads transaction history
3. Review transactions chronologically
4. Verify running balance progression
5. Check summary totals

### Tab 4: Period Closing

#### Purpose
Perform end-of-period procedures following accounting best practices.

#### Pre-Closing Checklist
Before closing a period, the system verifies:

1. **✓ All Journal Entries Posted**
   - No DRAFT or PENDING_APPROVAL entries remain
   - Shows count of unposted entries if any exist

2. **✓ Trial Balance Verified**
   - Accounting equation must balance
   - Assets = Liabilities + Equity

3. **✓ Bank Reconciliations Complete**
   - All bank accounts reconciled
   - No outstanding discrepancies

4. **✓ Adjusting Entries Made**
   - Accruals recorded
   - Deferrals adjusted
   - Depreciation calculated

5. **✓ Financial Statements Reviewed**
   - Income Statement prepared
   - Balance Sheet verified
   - Cash Flow Statement completed

#### Period Closing Process
When you close a period, the system:

1. **Locks Transactions**: Prevents modifications to closed period
2. **Closes Revenue Accounts**: Transfers balances to Retained Earnings
3. **Closes Expense Accounts**: Transfers balances to Retained Earnings
4. **Calculates Net Income**: Revenue - Expenses
5. **Updates Retained Earnings**: Adds/subtracts net income
6. **Creates Opening Balances**: Sets up next period balances
7. **Generates Financial Statements**: Creates final reports

#### Closing Entries Example
```
Period Close: January 2024 (202401)

Step 1: Close Revenue Accounts
Sales Revenue (4000)          Debit: $50,000
    Income Summary                      Credit: $50,000

Step 2: Close Expense Accounts
Income Summary               Debit: $30,000
    Salaries Expense (5000)             Credit: $20,000
    Rent Expense (5100)                 Credit: $10,000

Step 3: Transfer Net Income to Retained Earnings
Income Summary               Debit: $20,000
    Retained Earnings (3100)            Credit: $20,000

Result: Net Income of $20,000 added to equity
```

#### How to Use
1. Enter period to close (YYYYMM format)
2. Click "Run Pre-Closing Checks"
3. Review checklist results
4. Address any incomplete items
5. When all checks pass, click "Close Period"
6. Confirm closure (irreversible action)
7. System creates closing entries automatically

## Best Practices

### Journal Entry Creation
1. **Always add description**: Explain the business transaction
2. **Use correct period**: Match transaction date to accounting period
3. **Verify account codes**: Select appropriate accounts from chart
4. **Double-check amounts**: Ensure debits equal credits
5. **Review before posting**: POSTED entries cannot be edited

### Trial Balance Review
1. **Run monthly**: Generate trial balance at month-end
2. **Investigate differences**: Research any equation imbalances immediately
3. **Compare periods**: Look for unusual changes month-over-month
4. **Document adjustments**: Keep notes on any corrections made

### Ledger Analysis
1. **Regular review**: Check high-activity accounts weekly
2. **Spot anomalies**: Look for unexpected transactions
3. **Reconcile regularly**: Match to external statements (bank, AR, AP)
4. **Track trends**: Monitor account balances over time

### Period Closing
1. **Follow checklist**: Complete all items before closing
2. **Backup data**: Ensure database backup before period close
3. **Review reports**: Generate and review all financial statements
4. **Document procedures**: Keep notes on closing process steps
5. **Plan ahead**: Start closing procedures early in next period

## Common Accounting Transactions

### 1. Cash Sale
```
Cash (1000)           Debit: $1,000
    Sales Revenue (4000)    Credit: $1,000
```

### 2. Credit Purchase
```
Inventory (1200)      Debit: $500
    Accounts Payable (2000) Credit: $500
```

### 3. Payment of Expense
```
Rent Expense (5100)   Debit: $1,200
    Cash (1000)             Credit: $1,200
```

### 4. Receive Payment from Customer
```
Cash (1000)           Debit: $2,000
    Accounts Receivable     Credit: $2,000
```

### 5. Owner Investment
```
Cash (1000)           Debit: $10,000
    Owner's Capital (3000)  Credit: $10,000
```

### 6. Accrued Expense
```
Utilities Expense     Debit: $300
    Utilities Payable       Credit: $300
```

### 7. Depreciation
```
Depreciation Expense  Debit: $500
    Accumulated Depreciation Credit: $500
```

## Troubleshooting

### Trial Balance Won't Balance
**Possible Causes:**
- Unposted journal entries
- Data entry errors
- System calculation issue

**Solution:**
1. Check for DRAFT or PENDING_APPROVAL entries
2. Review recent journal entries for errors
3. Recalculate totals by period
4. Run database integrity check

### Cannot Post Journal Entry
**Possible Causes:**
- Debits don't equal credits
- Invalid account selection
- Missing required fields
- Already posted

**Solution:**
1. Verify total debits = total credits
2. Check all accounts exist in chart of accounts
3. Fill in date, period, description
4. Check entry status - if POSTED, create reversal entry

### Period Won't Close
**Possible Causes:**
- Unposted entries exist
- Trial balance unbalanced
- Reconciliations incomplete

**Solution:**
1. Run "Pre-Closing Checks" to identify issues
2. Post all DRAFT/PENDING entries
3. Fix trial balance issues
4. Complete bank reconciliations
5. Retry period close

### Running Balance Incorrect
**Possible Causes:**
- Incorrect account type classification
- Manual data changes
- System bug

**Solution:**
1. Verify account type (Asset/Liability/Equity/Revenue/Expense)
2. Recalculate from opening balance
3. Check for unposted transactions
4. Review account history chronologically

## Access Control

### ACCOUNTANT Role
- ✓ Create journal entries
- ✓ Edit draft entries
- ✓ Approve entries
- ✓ Post to general ledger
- ✓ Run trial balance
- ✓ View ledger details
- ✓ Close periods
- ✓ Delete draft entries

### ACCOUNT_EXECUTIVE Role (Read-Only)
- ✓ View journal entries
- ✓ Run trial balance
- ✓ View ledger details
- ✗ Cannot create/edit entries
- ✗ Cannot approve entries
- ✗ Cannot post entries
- ✗ Cannot close periods
- ✗ Cannot delete entries

## Technical Details

### Data Validation
- **Period Format**: Regex `/^\d{6}$/` (YYYYMM)
- **Date Format**: ISO 8601 (YYYY-MM-DD)
- **Amounts**: Decimal precision to 2 places
- **Balance Check**: Absolute difference < $0.01

### Backend APIs Used
- `POST /api/journals` - Create journal entry
- `GET /api/journals` - List all entries
- `GET /api/journals/{id}` - Get single entry
- `PUT /api/journals/{id}` - Update entry
- `DELETE /api/journals/{id}` - Delete entry
- `POST /api/journals/{id}/approve` - Approve entry
- `POST /api/journals/{id}/post` - Post to GL
- `GET /api/gl/trial-balance/{period}` - Trial balance
- `GET /api/accounts` - Chart of accounts

### Component Structure
```
GeneralLedgerComponent
├── Template (HTML)
│   ├── Header with action buttons
│   ├── Statistics cards (4)
│   ├── Workflow indicator
│   └── Tabs container
│       ├── Tab 1: Journal Entries
│       ├── Tab 2: Trial Balance
│       ├── Tab 3: Ledger Details
│       └── Tab 4: Period Closing
├── TypeScript Logic
│   ├── CRUD methods
│   ├── Workflow methods (approve, post)
│   ├── Trial balance loader
│   ├── Ledger detail calculator
│   ├── Period closing validator
│   └── Utility methods
└── Styles (CSS)
    ├── Layout styles
    ├── Card styles
    ├── Table styles
    ├── Badge styles
    └── Modal styles
```

## Future Enhancements

### Planned Features
1. **Export Capabilities**: Export trial balance to Excel/PDF
2. **Advanced Filters**: Date ranges, amount ranges, multiple statuses
3. **Batch Operations**: Approve/post multiple entries at once
4. **Audit Trail**: Track all changes to journal entries
5. **Templates**: Save common journal entry patterns
6. **Recurring Entries**: Auto-create periodic entries
7. **Attachments**: Upload supporting documents to entries
8. **Comments**: Add notes and discussions to entries
9. **Approvals Workflow**: Multi-level approval process
10. **Financial Ratios**: Calculate key accounting ratios

### Integration Opportunities
- **Bank Feeds**: Auto-import bank transactions
- **Inventory**: Link to inventory management
- **Payroll**: Auto-generate payroll entries
- **Fixed Assets**: Depreciation automation
- **Tax Reports**: Generate tax-ready reports

## Support

For questions or issues with the General Ledger module, please contact:
- **Technical Support**: Document issues in PROJECT_STRUCTURE.md
- **Accounting Questions**: Refer to accounting standards (GAAP/IFRS)
- **System Training**: Review this guide and test with sample data

---

**Last Updated**: January 21, 2024  
**Version**: 1.0  
**Module**: General Ledger  
**Status**: Production Ready
