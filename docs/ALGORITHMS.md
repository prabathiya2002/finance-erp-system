# ERP Finance Module — Core Algorithms & Logic

## Journal Posting Algorithm
```pseudo
input: journal(id, lines[], period, status)
preconditions:
  - period.status != LOCKED
  - sum(lines.debit) == sum(lines.credit)
  - all accounts active; dates valid
steps:
  1) validate balances (Debit = Credit)
  2) validate period open; date in period range
  3) change status: DRAFT -> REVIEW -> APPROVAL -> POSTED
  4) persist journal and lines; write audit log (who/when/what)
  5) trigger GL update for affected accounts
output: journal.status = POSTED
```
Constraint: $\sum Debit = \sum Credit$.

## GL Balance Update Logic
```pseudo
input: posted_journal(lines[])
for each line in lines:
  let acct = accounts[line.account_id]
  if acct.type in {ASSET, EXPENSE}:
    acct.balance = acct.balance + line.debit - line.credit
  else:  // LIABILITY, EQUITY, REVENUE
    acct.balance = acct.balance - line.debit + line.credit
  persist acct.balance; write audit trail
recompute trial_balance for period
```

## Trial Balance Calculation
```pseudo
input: period
assets_total   = sum(balance of ASSET accounts in period)
liabilities_total = sum(balance of LIABILITY accounts in period)
equity_total   = sum(balance of EQUITY accounts in period)
revenue_total  = sum(balance of REVENUE accounts in period)
expense_total  = sum(balance of EXPENSE accounts in period)
check:
  assets_total == liabilities_total + equity_total
  revenue_total - expense_total ties to retained earnings
output: trial_balance report rows
```
Equation: $Assets = Liabilities + Equity$.

## Period Locking Algorithm
```pseudo
input: period
preconditions: all required tasks complete (accruals, reconciliation, adjustments)
steps:
  1) verify open items == 0
  2) verify approvals complete
  3) mark period.status = LOCKED; record timestamp and approver
  4) prevent further postings to this period (hard validation)
  5) emit audit event
```

## Bank Reconciliation Matching Logic
```pseudo
input: bank_statement_items[], ledger_cash_entries[]
for each bank_item in bank_statement_items:
  match = find ledger entry by amount, date window, reference
  if match:
    mark both as reconciled; store link and variance
  else if potential matches:
    flag for review; suggest best match score
  else:
    create recon_item with status = UNMATCHED
produce reconciliation summary: matched %, variances, outstanding items
```

## Validation Rules (Selected)
- No posting to locked periods.
- Strict validation of dates, amounts, account status.
- Role-based workflow transitions with comments.
