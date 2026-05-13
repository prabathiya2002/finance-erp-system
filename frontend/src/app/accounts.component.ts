import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AccountsService, JournalsService } from './services';
import { AuthService } from './auth.service';
import { appConfirm } from './utils/app-feedback';
import * as XLSX from 'xlsx';

@Component({
  standalone: true,
  selector: 'app-accounts',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div class="header-content">
        <h1><i class="fas fa-book"></i> Chart of Accounts</h1>
        <div class="header-actions">
          <button class="btn btn-outline" (click)="exportAccounts()">
            <i class="fas fa-file-export"></i> Export
          </button>
          <label class="btn btn-outline import-label">
            <i class="fas fa-file-import"></i> Import
            <input type="file" accept=".xlsx,.xls,.csv" (change)="importAccounts($event)" style="display:none" />
          </label>
          <button class="btn btn-outline" (click)="loadSampleData()" *ngIf="canEdit">
            <i class="fas fa-database"></i> Add Sample Accounts
          </button>
          <button class="btn btn-primary" (click)="openAddModal()" *ngIf="canEdit">
            <i class="fas fa-plus"></i> Add Account
          </button>
        </div>
      </div>
    </div>

    <div *ngIf="notificationMessage" class="notification-banner" [class]="'notification-banner ' + notificationType">
      <span>{{notificationMessage}}</span>
      <button type="button" class="notification-close" (click)="clearNotification()" aria-label="Close notification">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <!-- Search and Filters -->
    <div class="filters-section">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" [(ngModel)]="searchTerm" (input)="filterAccounts()" placeholder="Search accounts..." class="form-control" />
      </div>
      <select [(ngModel)]="filterType" (change)="filterAccounts()" class="form-control filter-select">
        <option value="">All Types</option>
        <option value="ASSET">Asset</option>
        <option value="LIABILITY">Liability</option>
        <option value="EQUITY">Equity</option>
        <option value="REVENUE">Revenue</option>
        <option value="EXPENSE">Expense</option>
      </select>
      <select [(ngModel)]="filterStatus" (change)="filterAccounts()" class="form-control filter-select">
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>
    </div>

    <!-- Tabs -->
    <div class="tabs-container">
      <div class="tabs">
        <button [class.active]="activeTab === 'list'" (click)="activeTab = 'list'" class="tab">
          Accounts List
        </button>
        <button [class.active]="activeTab === 'hierarchy'" (click)="activeTab = 'hierarchy'" class="tab">
          Account Hierarchy
        </button>
        <button [class.active]="activeTab === 'balances'" (click)="activeTab = 'balances'" class="tab">
          Account Balances
        </button>
      </div>
    </div>

    <!-- Accounts List Tab -->
    <div *ngIf="activeTab === 'list'" class="tab-content">
      <div class="table-container">
        <table class="accounts-table">
          <thead>
            <tr>
              <th>Account Code</th>
              <th>Account Name</th>
              <th>Type</th>
              <th>Sub-Type</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let account of filteredAccounts">
              <td><strong>{{account.code}}</strong></td>
              <td>
                <div class="account-name-cell">
                  <i [class]="getTypeIcon(account.type) + ' account-row-icon'"></i>
                  <span class="account-name-text">{{account.name}}</span>
                </div>
              </td>
              <td>
                <span [class]="'badge badge-' + getTypeBadge(account.type)">
                  {{account.type}}
                </span>
              </td>
              <td>{{account.subType || '-'}}</td>
              <td><strong [style.color]="'#28a745'">&#36;{{account.balance | number:'1.2-2'}}</strong></td>
              <td>
                <span [class]="'status-badge ' + (account.status === 'Active' ? 'status-active' : 'status-inactive')">
                  {{account.status || 'Active'}}
                </span>
              </td>
              <td>
                <button class="action-btn edit-btn" (click)="editAccount(account)" title="Edit" *ngIf="canEdit">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn entry-btn" (click)="openEntryModal(account)" title="Add Entry" *ngIf="canEdit">
                  <i class="fas fa-plus-circle"></i>
                </button>
                <button class="action-btn delete-btn" (click)="deleteAccount(account.id)" title="Delete" *ngIf="canEdit">
                  <i class="fas fa-ban"></i>
                </button>
                <button class="action-btn view-btn" (click)="viewAccount(account)" title="View Details" *ngIf="!canEdit">
                  <i class="fas fa-eye"></i>
                </button>
              </td>
            </tr>
            <tr *ngIf="filteredAccounts.length === 0">
              <td colspan="7" style="text-align: center; padding: 40px; color: #999;">
                No accounts found. Click "Add Account" to create one.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Account Hierarchy Tab -->
    <div *ngIf="activeTab === 'hierarchy'" class="tab-content">
      <div class="hierarchy-container">
        <div *ngFor="let group of accountGroups" class="hierarchy-group">
          <h3 class="hierarchy-title">
            <i [class]="getTypeIcon(group.type)"></i>
            {{group.title}}
          </h3>
          <div class="hierarchy-items">
            <div *ngFor="let account of group.accounts" class="hierarchy-item">
              <div class="account-code">{{account.code}}</div>
              <div class="account-info">
                <div class="account-name">{{account.name}}</div>
                <div class="account-balance">&#36;{{account.balance | number:'1.2-2'}}</div>
              </div>
            </div>
            <div *ngIf="group.accounts.length === 0" class="no-accounts">
              No {{group.title.toLowerCase()}} yet
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Account Balances Tab -->
    <div *ngIf="activeTab === 'balances'" class="tab-content">
      <div class="balances-summary">
        <div class="balance-card">
          <h4>Total Assets</h4>
          <div class="balance-value">&#36;{{getTotalByType('ASSET') | number:'1.2-2'}}</div>
        </div>
        <div class="balance-card">
          <h4>Total Liabilities</h4>
          <div class="balance-value">&#36;{{getTotalByType('LIABILITY') | number:'1.2-2'}}</div>
        </div>
        <div class="balance-card">
          <h4>Total Equity</h4>
          <div class="balance-value">&#36;{{getTotalByType('EQUITY') | number:'1.2-2'}}</div>
        </div>
        <div class="balance-card">
          <h4>Total Revenue</h4>
          <div class="balance-value">&#36;{{getTotalByType('REVENUE') | number:'1.2-2'}}</div>
        </div>
        <div class="balance-card">
          <h4>Total Expenses</h4>
          <div class="balance-value">&#36;{{getTotalByType('EXPENSE') | number:'1.2-2'}}</div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div *ngIf="showModal" class="modal-overlay" (click)="onModalBackdropClick($event)">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>
            <i class="fas fa-plus-circle"></i>
            {{editingAccount ? 'Edit Account' : 'Add New Account'}}
          </h3>
          <button class="close-btn" (click)="closeModal()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <form (ngSubmit)="saveAccount()" class="modal-form">
          <div class="form-row">
            <div class="form-group">
              <label>Account Code <span class="required">*</span></label>
              <input [(ngModel)]="formData.code" name="code" class="form-control" placeholder="e.g., 1000" required />
            </div>
            <div class="form-group">
              <label>Account Name <span class="required">*</span></label>
              <input [(ngModel)]="formData.name" name="name" class="form-control" placeholder="e.g., Cash" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Account Type <span class="required">*</span></label>
              <select [(ngModel)]="formData.type" name="type" (change)="onTypeChange()" class="form-control">
                <option value="ASSET">Asset</option>
                <option value="LIABILITY">Liability</option>
                <option value="EQUITY">Equity</option>
                <option value="REVENUE">Revenue</option>
                <option value="EXPENSE">Expense</option>
              </select>
            </div>
            <div class="form-group">
              <label>Sub-Type</label>
              <select [(ngModel)]="formData.subType" name="subType" class="form-control">
                <option value="">Select sub-type</option>
                <option *ngFor="let subType of getSubTypeOptions()" [value]="subType">{{subType}}</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Status</label>
              <select [(ngModel)]="formData.status" name="status" class="form-control">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div class="form-group" *ngIf="editingAccount">
              <label>Balance</label>
              <input [(ngModel)]="formData.balance" name="balance" type="number" step="0.01" class="form-control" readonly />
            </div>
          </div>
          <div class="modal-actions">
            <button type="submit" class="btn btn-primary">
              <i class="fas fa-save"></i>
              {{editingAccount ? 'Update' : 'Create'}} Account
            </button>
            <button type="button" class="btn btn-secondary" (click)="closeModal()">
              <i class="fas fa-times"></i> Cancel
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Add Entry Modal -->
    <div *ngIf="showEntryModal" class="modal-overlay" (click)="onEntryBackdropClick($event)">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>
            <i class="fas fa-file-invoice-dollar"></i>
            Add Entry for Account: {{selectedAccount?.code}} - {{selectedAccount?.name}}
          </h3>
          <button class="close-btn" (click)="closeEntryModal()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <form (ngSubmit)="createJournalEntry()" class="modal-form">
          <div class="form-row">
            <div class="form-group">
              <label>Date <span class="required">*</span></label>
              <input [(ngModel)]="entryData.date" name="date" type="date" class="form-control" required />
            </div>
            <div class="form-group">
              <label>Period <span class="required">*</span></label>
              <input [(ngModel)]="entryData.period" name="period" class="form-control" placeholder="2026-01" required />
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Description</label>
              <input [(ngModel)]="entryData.description" name="description" class="form-control" placeholder="Transaction description" />
            </div>
          </div>

          <h4 style="margin: 20px 0 10px; color: #333; border-bottom: 2px solid #e0e0e0; padding-bottom: 10px;">
            <i class="fas fa-list"></i> Transaction Lines
          </h4>

          <!-- Main Account Line -->
          <div class="entry-line-card main-line">
            <div class="line-header">
              <strong>{{selectedAccount?.code}} - {{selectedAccount?.name}}</strong>
              <span class="badge badge-info">Main Account</span>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Debit Amount</label>
                <input [(ngModel)]="entryData.mainDebit" name="mainDebit" type="number" step="0.01" 
                       (input)="onMainAmountChange('debit')" class="form-control" placeholder="0.00" />
              </div>
              <div class="form-group">
                <label>Credit Amount</label>
                <input [(ngModel)]="entryData.mainCredit" name="mainCredit" type="number" step="0.01" 
                       (input)="onMainAmountChange('credit')" class="form-control" placeholder="0.00" />
              </div>
            </div>
          </div>

          <!-- Offset Account Line -->
          <div class="entry-line-card offset-line">
            <div class="line-header">
              <strong>Offset Account</strong>
              <span class="badge badge-warning">Required for Balance</span>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Select Offset Account <span class="required">*</span></label>
                <select [(ngModel)]="entryData.offsetAccountId" name="offsetAccountId" 
                        class="form-control" required>
                  <option value="">-- Select Account --</option>
                  <option *ngFor="let acc of accounts" [value]="acc.id">
                    {{acc.code}} - {{acc.name}} ({{acc.type}})
                  </option>
                </select>
                <small style="color: #666; font-size: 12px;">Choose account to balance this entry</small>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Debit Amount</label>
                <input [(ngModel)]="entryData.offsetDebit" name="offsetDebit" type="number" step="0.01" 
                       class="form-control" placeholder="0.00" readonly />
              </div>
              <div class="form-group">
                <label>Credit Amount</label>
                <input [(ngModel)]="entryData.offsetCredit" name="offsetCredit" type="number" step="0.01" 
                       class="form-control" placeholder="0.00" readonly />
              </div>
            </div>
          </div>

          <!-- Totals Display -->
          <div class="totals-display">
            <div class="total-item">
              <span>Total Debit:</span>
              <strong style="color: #28a745;">&#36;{{getTotalDebit() | number:'1.2-2'}}</strong>
            </div>
            <div class="total-item">
              <span>Total Credit:</span>
              <strong style="color: #dc3545;">&#36;{{getTotalCredit() | number:'1.2-2'}}</strong>
            </div>
            <div class="total-item balance-status" [class.balanced]="isBalanced()" [class.unbalanced]="!isBalanced()">
              <i [class]="isBalanced() ? 'fas fa-check-circle' : 'fas fa-exclamation-triangle'"></i>
              <span>{{isBalanced() ? 'Balanced' : 'Unbalanced'}}</span>
            </div>
          </div>

          <div class="modal-actions">
            <button type="submit" class="btn btn-success" [disabled]="!isBalanced()">
              <i class="fas fa-save"></i>
              Create & Post Entry
            </button>
            <button type="button" class="btn btn-secondary" (click)="closeEntryModal()">
              <i class="fas fa-times"></i> Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      background: var(--bg-card, #ffffff);
      padding: 22px 24px;
      margin: -8px -8px 18px -8px;
      border-radius: 8px;
      border: 1px solid var(--gray-100);
    }
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .page-header h1 {
      color: var(--gray-900);
      margin: 0;
      font-size: 22px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
    }
    .header-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    .header-actions .btn {
      padding: 8px 14px;
      font-weight: 600;
      border-radius: 8px;
      font-size: 14px;
    }
    .btn-outline {
      background: transparent;
      border: 1px solid var(--gray-200);
      color: var(--gray-800);
    }
    .import-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
    }
    
    .filters-section {
      display: flex;
      gap: 15px;
      margin-bottom: 25px;
      align-items: center;
    }
    .notification-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 14px;
      border: 1px solid transparent;
      font-weight: 600;
      font-size: 14px;
    }
    .notification-banner.success {
      background: rgba(16, 185, 129, 0.14);
      border-color: rgba(16, 185, 129, 0.35);
      color: #065f46;
    }
    .notification-banner.error {
      background: rgba(239, 68, 68, 0.14);
      border-color: rgba(239, 68, 68, 0.35);
      color: #991b1b;
    }
    .notification-banner.info {
      background: rgba(59, 130, 246, 0.14);
      border-color: rgba(59, 130, 246, 0.35);
      color: #1e3a8a;
    }
    .notification-close {
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      padding: 2px 6px;
      border-radius: 6px;
    }
    .notification-close:hover {
      background: rgba(0, 0, 0, 0.08);
    }
    @media (max-width: 900px) {
      .filters-section { flex-direction: column; align-items: stretch; }
      .header-content { flex-direction: column; gap: 12px; align-items: flex-start; }
      .header-actions { width: 100%; justify-content: flex-end; }
    }
    .search-box {
      flex: 1;
      position: relative;
    }
    .search-box i {
      position: absolute;
      left: 15px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--gray-500);
    }
    .search-box input {
      padding-left: 45px;
      width: 100%;
    }
    .filter-select {
      min-width: 180px;
    }
    
    .tabs-container {
      border-bottom: 2px solid var(--gray-200);
      margin-bottom: 25px;
    }
    .tabs {
      display: flex;
      gap: 0;
    }
    .tab {
      padding: 15px 30px;
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      color: var(--gray-600);
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }
    .tab:hover {
      color: var(--primary);
      background: var(--gray-50);
    }
    .tab.active {
      color: var(--primary);
      border-bottom-color: var(--primary);
    }
    
    .tab-content {
      animation: fadeIn 0.3s;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .table-container {
      background: white;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .accounts-table {
      width: 100%;
      border-collapse: collapse;
    }
    .accounts-table th {
      background: var(--gray-50);
      padding: 15px;
      text-align: left;
      font-weight: 600;
      color: var(--gray-700);
      border-bottom: 2px solid var(--gray-200);
    }
    .accounts-table td {
      padding: 15px;
      border-bottom: 1px solid var(--gray-100);
    }
    .accounts-table tr:hover {
      background: var(--gray-50);
    }
    
    .badge {
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }
    .badge-success { background: rgba(31, 122, 90, 0.12); color: var(--success); }
    .badge-warning { background: rgba(183, 121, 31, 0.12); color: var(--warning); }
    .badge-info { background: rgba(31, 75, 110, 0.12); color: var(--primary); }
    .badge-danger { background: rgba(180, 83, 9, 0.12); color: var(--danger); }
    
    .status-badge {
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }
    .status-active { background: rgba(31, 122, 90, 0.12); color: var(--success); }
    .status-inactive { background: rgba(180, 83, 9, 0.12); color: var(--danger); }
    
    .action-btn {
      width: 38px;
      height: 38px;
      padding: 0;
      border: none;
      border-radius: 10px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      margin-right: 8px;
      transition: transform .12s ease, box-shadow .12s ease;
      box-shadow: none;
    }
    .action-btn i { font-size: 14px; line-height: 1; }
    .edit-btn {
      background: var(--primary);
      color: #fff;
    }
    .edit-btn:hover { transform: translateY(-3px); box-shadow: 0 8px 18px rgba(59,130,246,0.12); }
    .entry-btn {
      background: var(--success);
      color: #fff;
    }
    .entry-btn:hover { transform: translateY(-3px); box-shadow: 0 8px 18px rgba(16,185,129,0.12); }
    .delete-btn {
      background: #6b7280;
      color: #fff;
      opacity: 0.98;
    }
    .delete-btn:hover { transform: translateY(-3px); box-shadow: 0 8px 18px rgba(100,116,139,0.12); }
    /* Lightweight icons for view-only rows (no colored background) */
    .view-btn {
      background: transparent;
      color: var(--gray-600);
      width: 36px;
      height: 36px;
      border-radius: 6px;
      margin-right: 6px;
    }
    .view-btn:hover { background: var(--gray-50); color: var(--gray-800); }
    
    .hierarchy-container {
      display: grid;
      gap: 25px;
    }
    .hierarchy-group {
      background: white;
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .hierarchy-title {
      color: #333;
      font-size: 18px;
      margin-bottom: 15px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 2px solid #e0e0e0;
    }
    .hierarchy-items {
      display: grid;
      gap: 12px;
    }
    .hierarchy-item {
      display: flex;
      align-items: center;
      padding: 12px 15px;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #667eea;
      transition: all 0.2s;
    }
    .hierarchy-item:hover {
      background: #e9ecef;
      transform: translateX(5px);
    }
    .account-code {
      font-weight: 700;
      color: #667eea;
      min-width: 80px;
      font-size: 16px;
    }
    .account-info {
      flex: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .account-name {
      font-weight: 500;
      color: #333;
    }
    .account-name-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .accounts-table .account-row-icon {
      font-size: 16px;
      color: var(--primary);
      width: 20px;
      text-align: center;
      opacity: 0.95;
    }
    .account-name-text { color: var(--gray-900); font-weight: 600; }
    .account-balance {
      font-weight: 700;
      color: #28a745;
      font-size: 16px;
    }
    .no-accounts {
      text-align: center;
      padding: 20px;
      color: #999;
      font-style: italic;
    }
    
    .balances-summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }
    .balance-card {
      background: white;
      padding: 25px;
      border-radius: 10px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      text-align: center;
    }
    .balance-card h4 {
      color: #666;
      margin: 0 0 15px 0;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .balance-value {
      font-size: 32px;
      font-weight: 700;
      color: #28a745;
    }
    
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.3s;
    }
    .modal-content {
      background: white;
      border-radius: 15px;
      width: 90%;
      max-width: 700px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
      animation: slideUp 0.3s;
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(50px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .modal-header {
      padding: 20px 25px;
      border-bottom: 2px solid #e0e0e0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 15px 15px 0 0;
    }
    .modal-header h3 {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .close-btn {
      background: rgba(255,255,255,0.2);
      border: none;
      color: white;
      padding: 8px 12px;
      border-radius: 5px;
      cursor: pointer;
      font-size: 18px;
    }
    .close-btn:hover {
      background: rgba(255,255,255,0.3);
    }
    .modal-form {
      padding: 25px;
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }
    .form-group {
      display: flex;
      flex-direction: column;
    }
    .form-group label {
      margin-bottom: 8px;
      font-weight: 600;
      color: #333;
    }
    .required {
      color: #dc3545;
    }
    .modal-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 25px;
      padding-top: 20px;
      border-top: 2px solid #e0e0e0;
    }
    
    .entry-line-card {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 15px;
      border-left: 4px solid #667eea;
    }
    .main-line {
      border-left-color: #10b981;
      background: #f0fdf4;
    }
    .offset-line {
      border-left-color: #f59e0b;
      background: #fffbeb;
    }
    .line-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 1px solid #e0e0e0;
    }
    .totals-display {
      display: flex;
      gap: 20px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
      margin: 20px 0;
      align-items: center;
    }
    .total-item {
      flex: 1;
      text-align: center;
      padding: 10px;
      background: white;
      border-radius: 5px;
    }
    .total-item span {
      display: block;
      color: #666;
      font-size: 14px;
      margin-bottom: 5px;
    }
    .total-item strong {
      font-size: 20px;
    }
    .balance-status {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-weight: 700;
      font-size: 16px;
    }
    .balance-status.balanced {
      color: #10b981;
    }
    .balance-status.unbalanced {
      color: #dc3545;
    }
  `]
})
export class AccountsComponent implements OnInit {
  activeTab = 'list';
  accounts: any[] = [];
  filteredAccounts: any[] = [];
  searchTerm = '';
  filterType = '';
  filterStatus = '';
  showModal = false;
  editingAccount: any = null;
  showEntryModal = false;
  selectedAccount: any = null;
  canEdit = false;
  currentUser = '';
  notificationMessage = '';
  notificationType: 'success' | 'error' | 'info' = 'info';
  private notificationTimer: ReturnType<typeof setTimeout> | null = null;
  
  formData: any = {
    code: '',
    name: '',
    type: 'ASSET',
    subType: '',
    balance: 0,
    status: 'Active'
  };

  entryData: any = {
    date: new Date().toISOString().split('T')[0],
    period: '2026-01',
    description: '',
    mainDebit: 0,
    mainCredit: 0,
    offsetAccountId: '',
    offsetDebit: 0,
    offsetCredit: 0
  };

  subTypeOptions: { [key: string]: string[] } = {
    'ASSET': ['Current Asset', 'Fixed Asset', 'Intangible Asset'],
    'LIABILITY': ['Current Liability', 'Long-term Liability'],
    'EQUITY': [],
    'REVENUE': [],
    'EXPENSE': []
  };

  accountGroups: any[] = [];
  
  constructor(
    private api: AccountsService, 
    private journalApi: JournalsService,
    private authService: AuthService
  ) {}
  
  ngOnInit() {
    this.loadUserInfo();
    this.load();
  }

  loadUserInfo() {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.canEdit = user.canEdit;
        this.currentUser = user.username;
      },
      error: () => {
        this.canEdit = this.authService.canEdit();
        this.currentUser = this.authService.getUsername();
      }
    });
  }
  
  load() {
    this.api.list().subscribe({
      next: (data: any) => {
        const normalized = (data || []).map((account: any) => {
          const rawId = account?.id ?? account?.accountId;
          const idStr = rawId != null ? String(rawId) : '';
          return {
            ...account,
            id: idStr || account?.id
          };
        });
        this.accounts = normalized;
        this.filteredAccounts = normalized;
        this.updateHierarchy();
      },
      error: (err) => {
        this.showNotification(`Unable to load accounts. ${this.getApiErrorMessage(err)}`, 'error');
      }
    });
  }

  importAccounts(event: any) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet]);
        let created = 0;
        rows.forEach((r: any) => {
          const account = {
            code: String(r['Account Code'] || r['code'] || r['Code'] || ''),
            name: r['Account Name'] || r['name'] || '',
            type: (r['Type'] || r['type'] || 'ASSET').toString().toUpperCase(),
            subType: r['Sub Type'] || r['subType'] || '',
            balance: parseFloat(r['Balance'] || 0) || 0,
            status: r['Status'] || 'Active'
          };
          if (!account.code || !account.name) return;
          this.api.create(account).subscribe({
            next: () => {
              created++;
              if (created === rows.length) {
                this.showNotification('Import complete.', 'success');
                this.load();
              }
            },
            error: () => { /* ignore individual errors */ }
          });
        });
      } catch (err) {
        console.error('Import error', err);
        this.showNotification('Failed to import file.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
    // clear input
    event.target.value = null;
  }

  viewAccount(account: any) {
    const balance = Number(account.balance || 0).toFixed(2);
    this.showNotification(`Account ${account.code} | ${account.name} | ${account.type} | $${balance} | ${account.status}`, 'info');
  }

  private showNotification(message: string, type: 'success' | 'error' | 'info' = 'info') {
    this.notificationMessage = message;
    this.notificationType = type;

    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
    }

    this.notificationTimer = setTimeout(() => {
      this.clearNotification();
    }, 6000);
  }

  clearNotification() {
    this.notificationMessage = '';
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
      this.notificationTimer = null;
    }
  }

  filterAccounts() {
    this.filteredAccounts = this.accounts.filter(account => {
      const matchesSearch = !this.searchTerm || 
        account.code.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        account.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesType = !this.filterType || account.type === this.filterType;
      const matchesStatus = !this.filterStatus || account.status === this.filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
  }

  updateHierarchy() {
    this.accountGroups = [
      { title: 'Asset Accounts', type: 'ASSET', accounts: this.accounts.filter(a => a.type === 'ASSET') },
      { title: 'Liability Accounts', type: 'LIABILITY', accounts: this.accounts.filter(a => a.type === 'LIABILITY') },
      { title: 'Equity Accounts', type: 'EQUITY', accounts: this.accounts.filter(a => a.type === 'EQUITY') },
      { title: 'Revenue Accounts', type: 'REVENUE', accounts: this.accounts.filter(a => a.type === 'REVENUE') },
      { title: 'Expense Accounts', type: 'EXPENSE', accounts: this.accounts.filter(a => a.type === 'EXPENSE') }
    ];
  }

  getTotalByType(type: string): number {
    return this.accounts
      .filter(a => a.type === type)
      .reduce((sum, a) => sum + (a.balance || 0), 0);
  }

  getTypeBadge(type: string): string {
    const map: any = {
      'ASSET': 'success',
      'LIABILITY': 'warning',
      'EQUITY': 'info',
      'REVENUE': 'success',
      'EXPENSE': 'danger'
    };
    return map[type] || 'info';
  }

  getTypeIcon(type: string): string {
    const map: any = {
      'ASSET': 'fas fa-coins',
      'LIABILITY': 'fas fa-file-invoice-dollar',
      'EQUITY': 'fas fa-balance-scale',
      'REVENUE': 'fas fa-chart-line',
      'EXPENSE': 'fas fa-receipt'
    };
    return map[type] || 'fas fa-folder';
  }

  openAddModal() {
    this.editingAccount = null;
    this.formData = {
      code: '',
      name: '',
      type: 'ASSET',
      subType: '',
      balance: 0,
      status: 'Active'
    };
    this.showModal = true;
    this.focusAccountCodeInput();
  }

  editAccount(account: any) {
    this.editingAccount = account;
    this.formData = { ...account };
    this.showModal = true;
    this.focusAccountCodeInput();
  }

  onModalBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  onEntryBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.closeEntryModal();
    }
  }

  private focusAccountCodeInput() {
    setTimeout(() => {
      const input = document.querySelector('input[name="code"]') as HTMLInputElement | null;
      if (input) {
        input.focus();
        input.select();
      }
    }, 0);
  }

  closeModal() {
    this.showModal = false;
    this.editingAccount = null;
  }

  onTypeChange() {
    this.formData.subType = '';
  }

  getSubTypeOptions(): string[] {
    return this.subTypeOptions[this.formData.type] || [];
  }

  saveAccount() {
    if (!this.formData.code || !this.formData.name) {
      this.showNotification('Please fill in all required fields.', 'error');
      return;
    }

    if (this.editingAccount) {
      // Update existing account
      this.api.update(this.editingAccount.id, this.formData).subscribe({
        next: () => {
          this.showNotification('Account updated successfully.', 'success');
          this.closeModal();
          this.load();
        },
        error: (err) => this.showNotification(`Error updating account. ${this.getApiErrorMessage(err)}`, 'error')
      });
    } else {
      // Create new account
      this.api.create(this.formData).subscribe({
        next: () => {
          this.showNotification('Account created successfully.', 'success');
          this.closeModal();
          this.load();
        },
        error: (err) => this.showNotification(`Error creating account. ${this.getApiErrorMessage(err)}`, 'error')
      });
    }
  }

  async deleteAccount(id: number) {
    if (!(await appConfirm('Are you sure you want to delete this account?'))) return;
    
    this.api.delete(id).subscribe({
      next: () => {
        this.showNotification('Account deleted successfully.', 'success');
        this.load();
      },
      error: () => this.showNotification('Error deleting account. It may be used in journal entries.', 'error')
    });
  }

  loadSampleData(retried = false) {
    const sampleAccounts = [
      { code: '1000', name: 'Cash', type: 'ASSET', subType: 'Current Asset', status: 'Active' },
      { code: '1100', name: 'Accounts Receivable', type: 'ASSET', subType: 'Current Asset', status: 'Active' },
      { code: '1200', name: 'Inventory', type: 'ASSET', subType: 'Current Asset', status: 'Active' },
      { code: '1500', name: 'Equipment', type: 'ASSET', subType: 'Fixed Asset', status: 'Active' },
      { code: '2000', name: 'Accounts Payable', type: 'LIABILITY', subType: 'Current Liability', status: 'Active' },
      { code: '2500', name: 'Loans Payable', type: 'LIABILITY', subType: 'Long-term Liability', status: 'Active' },
      { code: '3000', name: 'Common Stock', type: 'EQUITY', subType: '', status: 'Active' },
      { code: '3100', name: 'Retained Earnings', type: 'EQUITY', subType: '', status: 'Active' },
      { code: '4000', name: 'Sales Revenue', type: 'REVENUE', subType: '', status: 'Active' },
      { code: '4100', name: 'Service Revenue', type: 'REVENUE', subType: '', status: 'Active' },
      { code: '5000', name: 'Cost of Goods Sold', type: 'EXPENSE', subType: '', status: 'Active' },
      { code: '6000', name: 'Salaries Expense', type: 'EXPENSE', subType: '', status: 'Active' },
      { code: '6100', name: 'Rent Expense', type: 'EXPENSE', subType: '', status: 'Active' },
      { code: '6200', name: 'Utilities Expense', type: 'EXPENSE', subType: '', status: 'Active' }
    ];

    this.api.list().subscribe({
      next: (existing: any[]) => {
        const existingCodes = new Set((existing || []).map((a: any) => String(a?.code || '').trim()));
        const toCreate = sampleAccounts.filter((a) => !existingCodes.has(a.code));

        if (toCreate.length === 0) {
          this.showNotification('All 14 sample accounts already exist. Nothing new was added.', 'info');
          this.load();
          return;
        }

        let created = 0;
        let failed = 0;
        let completed = 0;

        toCreate.forEach((account) => {
          this.api.create(account).subscribe({
            next: () => {
              created++;
              completed++;
              if (completed === toCreate.length) {
                this.showNotification(`Sample accounts completed. Added: ${created}, Already existing: ${sampleAccounts.length - toCreate.length}, Failed: ${failed}.`, failed > 0 ? 'error' : 'success');
                this.load();
              }
            },
            error: () => {
              failed++;
              completed++;
              if (completed === toCreate.length) {
                this.showNotification(`Sample accounts completed. Added: ${created}, Already existing: ${sampleAccounts.length - toCreate.length}, Failed: ${failed}.`, failed > 0 ? 'error' : 'success');
                this.load();
              }
            }
          });
        });
      },
      error: (err) => {
        if (!retried && err?.status === 0) {
          this.showNotification('Backend is waking up. Retrying sample account load...', 'info');
          setTimeout(() => this.loadSampleData(true), 1500);
          return;
        }
        this.showNotification(`Unable to verify existing accounts before adding samples. ${this.getApiErrorMessage(err)}`, 'error');
      }
    });
  }

  private getApiErrorMessage(err: any): string {
    const status = err?.status;
    const serverMessage = err?.error?.message || err?.error?.error || err?.message;

    if (status === 403) {
      return 'Permission denied by backend (403). Use ACCOUNTANT user (admin/admin123) from top-right role switch, then retry.';
    }

    if (status === 400) {
      return 'Bad request (400). The account code may already exist or required fields are invalid.';
    }

    if (status === 0) {
      return 'Cannot reach backend service. Please restart the app and try again.';
    }

    return serverMessage || 'Unexpected server error.';
  }

  openEntryModal(account: any) {
    this.selectedAccount = account;
    this.entryData = {
      date: new Date().toISOString().split('T')[0],
      period: new Date().toISOString().substring(0, 7),
      description: `Entry for ${account.name}`,
      mainDebit: 0,
      mainCredit: 0,
      offsetAccountId: '',
      offsetDebit: 0,
      offsetCredit: 0
    };
    this.showEntryModal = true;
  }

  closeEntryModal() {
    this.showEntryModal = false;
    this.selectedAccount = null;
  }

  onMainAmountChange(type: 'debit' | 'credit') {
    if (type === 'debit') {
      // If entering debit on main account, offset should be credit
      this.entryData.mainCredit = 0;
      this.entryData.offsetDebit = 0;
      this.entryData.offsetCredit = this.entryData.mainDebit;
    } else {
      // If entering credit on main account, offset should be debit
      this.entryData.mainDebit = 0;
      this.entryData.offsetCredit = 0;
      this.entryData.offsetDebit = this.entryData.mainCredit;
    }
  }

  getTotalDebit(): number {
    return (parseFloat(this.entryData.mainDebit) || 0) + (parseFloat(this.entryData.offsetDebit) || 0);
  }

  getTotalCredit(): number {
    return (parseFloat(this.entryData.mainCredit) || 0) + (parseFloat(this.entryData.offsetCredit) || 0);
  }

  isBalanced(): boolean {
    const totalDebit = this.getTotalDebit();
    const totalCredit = this.getTotalCredit();
    return totalDebit > 0 && totalCredit > 0 && Math.abs(totalDebit - totalCredit) < 0.01;
  }

  createJournalEntry() {
    if (!this.isBalanced()) {
      this.showNotification('Entry must be balanced (Total Debit = Total Credit).', 'error');
      return;
    }

    if (!this.entryData.offsetAccountId) {
      this.showNotification('Please select an offset account.', 'error');
      return;
    }

    const mainAccountId = String(this.selectedAccount?.id ?? this.selectedAccount?.accountId ?? '');
    const offsetAccountId = String(this.entryData.offsetAccountId ?? '');
    if (!mainAccountId || !offsetAccountId) {
      this.showNotification('Invalid account selection. Please reload and try again.', 'error');
      return;
    }

    // Create journal entry with two lines
    const journalEntry = {
      date: this.entryData.date,
      period: this.entryData.period,
      status: 'DRAFT',
      lines: [
        {
          accountId: mainAccountId,
          debit: parseFloat(this.entryData.mainDebit) || 0,
          credit: parseFloat(this.entryData.mainCredit) || 0,
          description: this.entryData.description
        },
        {
          accountId: offsetAccountId,
          debit: parseFloat(this.entryData.offsetDebit) || 0,
          credit: parseFloat(this.entryData.offsetCredit) || 0,
          description: this.entryData.description
        }
      ]
    };

    // Validate account IDs before creating journal
    const mainAccountExists = this.accounts.find(a => String(a.id ?? a.accountId ?? '') === mainAccountId);
    const offsetAccountExists = this.accounts.find(a => String(a.id ?? a.accountId ?? '') === offsetAccountId);
    
    if (!mainAccountExists || !offsetAccountExists) {
      this.showNotification('One or both accounts were not found. Please reload and try again.', 'error');
      return;
    }

    // Create the journal entry
    this.journalApi.create(journalEntry).subscribe({
      next: (response: any) => {
        console.log('Journal created:', response);
        
        // Approve and post automatically
        this.journalApi.approve(response.id).subscribe({
          next: () => {
            console.log('Journal approved:', response.id);
            
            this.journalApi.post(response.id).subscribe({
              next: () => {
                console.log('Journal posted:', response.id);
                this.showNotification(`Entry created and posted successfully. Journal ID: ${response.id}.`, 'success');
                this.closeEntryModal();
                this.load(); // Refresh to show updated balance
              },
              error: (err) => {
                console.error('Error posting journal:', err);
                this.showNotification(`Entry created and approved, but posting failed. Journal ID: ${response.id}. Error: ${err.error?.message || err.message || 'Unknown error'}`, 'error');
              }
            });
          },
          error: (err) => {
            console.error('Error approving journal:', err);
            this.showNotification(`Entry created but approval failed. Journal ID: ${response.id}. Error: ${err.error?.message || err.message || 'Unknown error'}`, 'error');
          }
        });
      },
      error: (err) => {
        console.error('Error creating entry:', err);
        this.showNotification(`Error creating journal entry. ${err.error?.message || err.message || 'Unknown error'}`, 'error');
      }
    });
  }

  exportAccounts() {
    if (!this.filteredAccounts || this.filteredAccounts.length === 0) {
      this.showNotification('No accounts to export. Please add accounts first.', 'info');
      return;
    }

    // Prepare data for export
    const exportData = this.filteredAccounts.map(account => ({
      'Account Code': account.code,
      'Account Name': account.name,
      'Type': account.type,
      'Sub Type': account.subType || '',
      'Balance': account.balance || 0,
      'Status': account.status,
      'Parent Account': account.parentId ? this.getAccountName(account.parentId) : ''
    }));

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(exportData);
    
    // Set column widths
    ws['!cols'] = [
      { wch: 15 }, // Account Code
      { wch: 30 }, // Account Name
      { wch: 12 }, // Type
      { wch: 20 }, // Sub Type
      { wch: 15 }, // Balance
      { wch: 10 }, // Status
      { wch: 30 }  // Parent Account
    ];

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Chart of Accounts');

    // Generate filename with current date
    const date = new Date().toISOString().split('T')[0];
    const filename = `Chart_of_Accounts_${date}.xlsx`;

    // Save file
    XLSX.writeFile(wb, filename);
  }

  getAccountName(id: number): string {
    const account = this.accounts.find(a => a.id === id);
    return account ? `${account.code} - ${account.name}` : '';
  }
}
