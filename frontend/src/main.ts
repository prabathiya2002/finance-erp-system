import { bootstrapApplication } from '@angular/platform-browser';
import { CanActivateFn, Router, provideRouter, Routes, withHashLocation } from '@angular/router';
import { AppComponent } from './app/app.component';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpInterceptorFn } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { inject } from '@angular/core';
import { AuthService } from './app/auth.service';

function getApiBaseFromLocation(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const apiBase = (params.get('apiBase') || '').trim();
    return apiBase.replace(/\/$/, '');
  } catch {
    return '';
  }
}

const apiBaseInterceptor: HttpInterceptorFn = (req, next) => {
  const apiBase = getApiBaseFromLocation();

  if (apiBase && req.url.startsWith('/api/')) {
    const rewrittenReq = req.clone({ url: `${apiBase}${req.url}` });
    return next(rewrittenReq);
  }

  return next(req);
};

// Add Basic Auth credentials to all requests
const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Don't add auth to H2 console
  if (req.url.includes('/h2-console')) {
    return next(req);
  }
  
  // Get stored auth header
  const authHeader = sessionStorage.getItem('authHeader');
  
  // Add Basic Auth header
  const modifiedReq = req.clone({
    withCredentials: true,
    setHeaders: authHeader ? {
      'Authorization': authHeader
    } : {}
  });
  return next(modifiedReq);
};

const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/signin']);
};

const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.isAdmin()) {
    return true;
  }

  return router.createUrlTree(['/']);
};

const routes: Routes = [
  { path: 'signin', loadComponent: () => import('./app/signin.component').then(m => m.SigninComponent) },
  { path: 'signup', loadComponent: () => import('./app/signup.component').then(m => m.SignupComponent) },
  { path: '', canActivate: [authGuard], loadComponent: () => import('./app/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'accounts', canActivate: [authGuard], loadComponent: () => import('./app/accounts.component').then(m => m.AccountsComponent) },
  { path: 'general-ledger', canActivate: [authGuard], loadComponent: () => import('./app/general-ledger.component').then(m => m.GeneralLedgerComponent) },
  { path: 'trial-balance', canActivate: [authGuard], loadComponent: () => import('./app/trial-balance.component').then(m => m.TrialBalanceComponent) },
  { path: 'recon', canActivate: [authGuard], loadComponent: () => import('./app/recon.component').then(m => m.ReconComponent) },
  { path: 'accounts-payable', canActivate: [authGuard], loadComponent: () => import('./app/accounts-payable.component').then(m => m.AccountsPayableComponent) },
  { path: 'accounts-receivable', canActivate: [authGuard], loadComponent: () => import('./app/accounts-receivable.component').then(m => m.AccountsReceivableComponent) },
  { path: 'fixed-assets', canActivate: [authGuard], loadComponent: () => import('./app/fixed-assets.component').then(m => m.FixedAssetsComponent) },
  { path: 'budget', canActivate: [authGuard], loadComponent: () => import('./app/budget.component').then(m => m.BudgetComponent) },
  { path: 'financial-reports', canActivate: [authGuard], loadComponent: () => import('./app/financial-reports.component').then(m => m.FinancialReportsComponent) },
  { path: 'company-settings', canActivate: [authGuard], loadComponent: () => import('./app/company-settings.component').then(m => m.CompanySettingsComponent) },
  { path: 'invoice-templates', canActivate: [authGuard], loadComponent: () => import('./app/invoice-templates.component').then(m => m.InvoiceTemplatesComponent) },
  { path: 'user-management', canActivate: [authGuard, adminGuard], loadComponent: () => import('./app/user-management.component').then(m => m.UserManagementComponent) },
  { path: 'ui-showcase', canActivate: [authGuard], loadComponent: () => import('./app/ui-showcase.component').then(m => m.UiShowcaseComponent) },
  { path: '**', redirectTo: '' }
];

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes, withHashLocation()), 
    provideHttpClient(withInterceptors([apiBaseInterceptor, authInterceptor])),
    provideAnimations()
  ]
});
