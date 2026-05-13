import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { forkJoin } from 'rxjs';
import { AccountsService, JournalsService } from './services';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule, RouterModule, CardModule, ButtonModule],
  styleUrl: './dashboard.component.css',
  template: `
    <div class="dashboard-wrapper">
      <div class="dashboard-topbar">
        <div class="topbar-left">
          <h1 class="dashboard-title">
            <i class="fas fa-chart-pie"></i>
            Financial Overview
          </h1>
          <span class="dashboard-subtitle">Welcome back!</span>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="dashboard-left">
          <div class="kpi-row">
            <div class="kpi-card kpi-primary">
              <div class="kpi-icon-wrapper">
                <i class="fas fa-wallet"></i>
              </div>
              <div class="kpi-content">
                <span class="kpi-label">Total Assets</span>
                <h2 class="kpi-value">&#36;{{ totalAssets | number:'1.2-2' }}</h2>
                <div class="kpi-trend" [class.positive]="assetsTrendPct >= 0" [class.negative]="assetsTrendPct < 0">
                  <i [class]="trendIcon(assetsTrendPct)"></i>
                  <span>{{ formatTrend(assetsTrendPct) }}</span>
                </div>
              </div>
            </div>

            <div class="kpi-card kpi-success">
              <div class="kpi-icon-wrapper">
                <i class="fas fa-chart-line"></i>
              </div>
              <div class="kpi-content">
                <span class="kpi-label">Monthly Revenue</span>
                <h2 class="kpi-value">&#36;{{ monthlyRevenue | number:'1.2-2' }}</h2>
                <div class="kpi-trend" [class.positive]="revenueTrendPct >= 0" [class.negative]="revenueTrendPct < 0">
                  <i [class]="trendIcon(revenueTrendPct)"></i>
                  <span>{{ formatTrend(revenueTrendPct) }}</span>
                </div>
              </div>
            </div>

            <div class="kpi-card kpi-warning">
              <div class="kpi-icon-wrapper">
                <i class="fas fa-credit-card"></i>
              </div>
              <div class="kpi-content">
                <span class="kpi-label">Total Expenses</span>
                <h2 class="kpi-value">&#36;{{ monthlyExpenses | number:'1.2-2' }}</h2>
                <div class="kpi-trend" [class.positive]="expenseTrendPct <= 0" [class.negative]="expenseTrendPct > 0">
                  <i [class]="trendIcon(expenseTrendPct)"></i>
                  <span>{{ formatTrend(expenseTrendPct) }}</span>
                </div>
              </div>
            </div>

            <div class="kpi-card kpi-info">
              <div class="kpi-icon-wrapper">
                <i class="fas fa-dollar-sign"></i>
              </div>
              <div class="kpi-content">
                <span class="kpi-label">Net Income</span>
                <h2 class="kpi-value">&#36;{{ netIncome | number:'1.2-2' }}</h2>
                <div class="kpi-trend" [class.positive]="netIncome >= 0" [class.negative]="netIncome < 0">
                  <i [class]="netIncome >= 0 ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'"></i>
                  <span>{{ netIncome >= 0 ? 'Profitable' : 'Loss' }}</span>
                </div>
              </div>
            </div>
          </div>

          <p-card class="chart-message">
            <h3>📊 Dashboard Loaded Successfully!</h3>
            <p>The dashboard component is working. Charts will be added back once we confirm stability.</p>
            <p-button label="View All Transactions" [routerLink]="'/general-ledger'" styleClass="p-button-outlined"></p-button>
          </p-card>
        </div>

        <div class="dashboard-right">
          <p-card class="quick-actions-card">
            <ng-template pTemplate="header">
              <div class="card-header-custom">
                <h3><i class="fas fa-bolt"></i> Quick Actions</h3>
              </div>
            </ng-template>
            <div class="quick-actions-list">
              <button class="action-btn action-primary" [routerLink]="'/general-ledger'">
                <i class="fas fa-plus-circle"></i>
                <span>New Journal Entry</span>
              </button>
              <button class="action-btn action-success" [routerLink]="'/accounts'">
                <i class="fas fa-book"></i>
                <span>Manage Accounts</span>
              </button>
              <button class="action-btn action-info" [routerLink]="'/financial-reports'">
                <i class="fas fa-file-contract"></i>
                <span>Generate Report</span>
              </button>
            </div>
          </p-card>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  totalAssets = 0;
  monthlyRevenue = 0;
  monthlyExpenses = 0;
  netIncome = 0;
  assetsTrendPct = 0;
  revenueTrendPct = 0;
  expenseTrendPct = 0;

  constructor(
    private accountsApi: AccountsService,
    private journalsApi: JournalsService
  ) {}

  ngOnInit() {
    forkJoin({
      accounts: this.accountsApi.list(),
      journals: this.journalsApi.list()
    }).subscribe({
      next: ({ accounts, journals }) => {
        this.calculateKpis(accounts || [], journals || []);
      },
      error: () => {
        this.resetKpis();
      }
    });
  }

  private calculateKpis(accounts: any[], journals: any[]) {
    const accountTypeById = new Map<string, string>();
    accounts.forEach((account) => {
      const rawId = account?.id ?? account?.accountId;
      if (rawId != null) {
        accountTypeById.set(String(rawId), String(account.type || '').toUpperCase());
      }
    });

    this.totalAssets = this.sumAccountsByType(accounts, 'ASSET');

    const currentMonth = this.getMonthKey(new Date());
    const prevMonth = this.getMonthKey(this.shiftMonth(new Date(), -1));

    const revenueCurrent = this.sumJournalByType(journals, accountTypeById, 'REVENUE', currentMonth);
    const revenuePrev = this.sumJournalByType(journals, accountTypeById, 'REVENUE', prevMonth);
    const expenseCurrent = this.sumJournalByType(journals, accountTypeById, 'EXPENSE', currentMonth);
    const expensePrev = this.sumJournalByType(journals, accountTypeById, 'EXPENSE', prevMonth);

    const assetDeltaCurrent = this.sumJournalByType(journals, accountTypeById, 'ASSET', currentMonth);
    const assetDeltaPrev = this.sumJournalByType(journals, accountTypeById, 'ASSET', prevMonth);

    this.monthlyRevenue = revenueCurrent;
    this.monthlyExpenses = expenseCurrent;
    this.netIncome = revenueCurrent - expenseCurrent;

    this.revenueTrendPct = this.calcPctChange(revenueCurrent, revenuePrev);
    this.expenseTrendPct = this.calcPctChange(expenseCurrent, expensePrev);
    this.assetsTrendPct = this.calcPctChange(assetDeltaCurrent, assetDeltaPrev);
  }

  private sumAccountsByType(accounts: any[], type: string): number {
    const target = type.toUpperCase();
    return accounts.reduce((sum, account) => {
      if (String(account?.type || '').toUpperCase() !== target) return sum;
      const balance = Number(account?.balance || 0);
      return sum + (isFinite(balance) ? balance : 0);
    }, 0);
  }

  private sumJournalByType(
    journals: any[],
    accountTypeById: Map<string, string>,
    type: string,
    monthKey: string
  ): number {
    const target = type.toUpperCase();
    return journals.reduce((total, journal) => {
      if (!this.isPosted(journal)) return total;
      if (this.getMonthKey(this.getJournalDate(journal)) !== monthKey) return total;

      const lines = Array.isArray(journal?.lines) ? journal.lines : [];
      const journalTotal = lines.reduce((sum, line) => {
        const accountId = String(line?.accountId || line?.account?.id || '');
        const accountType = accountTypeById.get(accountId) || '';
        if (accountType !== target) return sum;

        const debit = Number(line?.debit || 0);
        const credit = Number(line?.credit || 0);
        if (!isFinite(debit) || !isFinite(credit)) return sum;

        if (target === 'REVENUE') {
          return sum + (credit - debit);
        }
        if (target === 'EXPENSE' || target === 'ASSET') {
          return sum + (debit - credit);
        }
        return sum;
      }, 0);

      return total + journalTotal;
    }, 0);
  }

  private isPosted(journal: any): boolean {
    const status = String(journal?.status || '').toUpperCase();
    return status === '' || status === 'POSTED';
  }

  private getJournalDate(journal: any): Date {
    const dateValue = journal?.date || journal?.entryDate || journal?.journalDate;
    const parsed = dateValue ? new Date(dateValue) : new Date();
    return isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  private getMonthKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  private shiftMonth(date: Date, offset: number): Date {
    return new Date(date.getFullYear(), date.getMonth() + offset, 1);
  }

  private calcPctChange(current: number, previous: number): number {
    const prev = Number(previous || 0);
    const curr = Number(current || 0);
    if (!isFinite(prev) || !isFinite(curr)) return 0;
    if (prev === 0) return curr === 0 ? 0 : 100;
    return ((curr - prev) / Math.abs(prev)) * 100;
  }

  trendIcon(value: number): string {
    return value >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down';
  }

  formatTrend(value: number): string {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}% this month`;
  }

  private resetKpis() {
    this.totalAssets = 0;
    this.monthlyRevenue = 0;
    this.monthlyExpenses = 0;
    this.netIncome = 0;
    this.assetsTrendPct = 0;
    this.revenueTrendPct = 0;
    this.expenseTrendPct = 0;
  }
}
