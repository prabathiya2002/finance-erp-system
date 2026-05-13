import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { AuthService, UserInfo } from './auth.service';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <ng-container *ngIf="showShell; else authOnly">
      <div class="sidebar">
        <div class="sidebar-header">
          <h2><i class="fas fa-university"></i> ERP Finance</h2>
        </div>
        <ul class="sidebar-menu">
          <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }"><i class="fas fa-home"></i><span>Dashboard</span></a></li>
          <li><a routerLink="/accounts" routerLinkActive="active"><i class="fas fa-book"></i><span>Chart of Accounts</span></a></li>
          <li><a routerLink="/general-ledger" routerLinkActive="active"><i class="fas fa-book"></i><span>General Ledger</span></a></li>
          <li><a routerLink="/accounts-payable" routerLinkActive="active"><i class="fas fa-file-invoice-dollar"></i><span>Accounts Payable</span></a></li>
          <li><a routerLink="/accounts-receivable" routerLinkActive="active"><i class="fas fa-hand-holding-usd"></i><span>Accounts Receivable</span></a></li>
          <li><a routerLink="/fixed-assets" routerLinkActive="active"><i class="fas fa-building"></i><span>Fixed Assets</span></a></li>
          <li><a routerLink="/budget" routerLinkActive="active"><i class="fas fa-chart-pie"></i><span>Budget</span></a></li>
          <li><a routerLink="/financial-reports" routerLinkActive="active"><i class="fas fa-file-alt"></i><span>Financial Reports</span></a></li>
          <li><a routerLink="/recon" routerLinkActive="active"><i class="fas fa-sync-alt"></i><span>Reconciliation</span></a></li>
          <li><a routerLink="/company-settings" routerLinkActive="active"><i class="fas fa-cog"></i><span>Company Settings</span></a></li>
          <li><a routerLink="/invoice-templates" routerLinkActive="active"><i class="fas fa-file-invoice"></i><span>Invoice Templates</span></a></li>
          <li><a routerLink="/ui-showcase" routerLinkActive="active"><i class="fas fa-palette"></i><span>UI Showcase</span></a></li>
          <li *ngIf="isAdmin()"><a routerLink="/user-management" routerLinkActive="active"><i class="fas fa-users-cog"></i><span>User Management</span></a></li>
        </ul>
      </div>

      <div class="main-content">
        <div class="topbar">
          <div class="page-title">
            <h1>ERP Finance Module</h1>
            <span class="subtitle">Complete Financial Management</span>
          </div>

          <div class="user-actions">
            <div class="notification">
              <i class="fas fa-bell"></i>
              <span class="notification-badge">3</span>
            </div>

            <div class="theme-toggle-wrapper" [attr.data-tooltip]="isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
              <div class="theme-toggle" (click)="toggleTheme()">
                <div class="theme-toggle-slider">
                  <i class="fas theme-toggle-icon" [class.fa-sun]="!isDarkMode" [class.fa-moon]="isDarkMode"></i>
                </div>
              </div>
            </div>

            <div class="user-profile">
              <div class="user-avatar">{{ currentUserInitials }}</div>
              <div class="user-info">
                <h4>{{ currentUsername || 'User' }}</h4>
                <p>{{ currentRoleLabel }}</p>
              </div>
            </div>

            <button class="logout-btn" (click)="signOut()">
              <i class="fas fa-sign-out-alt"></i>
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div class="content-area">
          <router-outlet></router-outlet>
        </div>
      </div>
    </ng-container>

    <ng-template #authOnly>
      <router-outlet></router-outlet>
    </ng-template>
  `,
  styles: [`
    .logout-btn {
      border: none;
      border-radius: 8px;
      background: #d9534f;
      color: #fff;
      padding: 8px 12px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      transition: background 0.2s;
    }

    .logout-btn:hover {
      background: #c9302c;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 10px;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.04);
    }

    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--primary), var(--success));
      color: #fff;
      font-weight: 700;
      font-size: 13px;
    }

    .user-info h4 {
      margin: 0;
      font-size: 14px;
    }

    .user-info p {
      margin: 0;
      font-size: 12px;
      color: var(--gray-600);
    }
  `]
})
export class AppComponent {
  isDarkMode = false;
  showShell = false;
  currentUsername = '';
  currentRoleLabel = 'Signed In';
  currentUserInitials = 'U';
  private readonly focusableSelector = 'input, textarea, select';

  constructor(
    private authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {
    this.themeService.darkMode$.subscribe((isDark) => {
      this.isDarkMode = isDark;
    });

    this.authService.currentUser$.subscribe((user) => {
      this.applyCurrentUser(user);
    });

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        const nav = event as NavigationEnd;
        this.updateShellVisibility(nav.urlAfterRedirects);

        document.querySelectorAll('.gl-portal-modal').forEach((node) => {
          if (node && node.parentNode) {
            node.parentNode.removeChild(node);
          }
        });

        const visibleModal = document.querySelector('.modal, .modal-overlay, .p-dialog-mask');
        if (!visibleModal) {
          document.body.classList.remove('modal-open');
        }
      });

    document.addEventListener(
      'click',
      (event) => {
        const target = event.target as HTMLElement | null;
        if (!target) return;

        const field = target.closest(this.focusableSelector) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
        if (!field) return;

        setTimeout(() => {
          if (document.activeElement !== field) {
            field.focus();
          }
        }, 0);
      },
      true
    );

    this.updateShellVisibility(this.router.url);
    if (this.authService.isAuthenticated()) {
      this.authService.loadCurrentUser();
    }
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  signOut() {
    this.authService.signOut();
    this.router.navigateByUrl('/signin');
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  private updateShellVisibility(url: string): void {
    const cleanUrl = (url || '').split('?')[0];
    const isAuthPage = cleanUrl === '/signin' || cleanUrl === '/signup';
    this.showShell = !isAuthPage && this.authService.isAuthenticated();
  }

  private applyCurrentUser(user: UserInfo | null): void {
    if (!user) {
      this.currentUsername = '';
      this.currentRoleLabel = 'Signed Out';
      this.currentUserInitials = 'U';
      return;
    }

    this.currentUsername = user.username;
    this.currentRoleLabel = this.mapRoleLabel(user.roles || []);
    const letters = user.username ? user.username.substring(0, 2).toUpperCase() : 'U';
    this.currentUserInitials = letters;
  }

  private mapRoleLabel(roles: string[]): string {
    if (roles.includes('ROLE_ADMIN') || roles.includes('ROLE_SYSTEM_ADMIN')) {
      return 'Admin';
    }
    if (roles.includes('ROLE_ACCOUNTANT')) {
      return 'Accountant';
    }
    return 'Assistant Accountant';
  }
}
