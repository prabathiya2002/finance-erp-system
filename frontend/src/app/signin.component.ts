import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="brand">ERP Finance</div>
        <h1>Welcome Back</h1>
        <p class="subtitle">Sign in to continue managing your finance operations.</p>

        <div class="alert" *ngIf="errorMessage">{{ errorMessage }}</div>

        <form (ngSubmit)="signIn()" #loginForm="ngForm" class="auth-form">
          <label for="username">Email or Username</label>
          <input id="username" name="username" [(ngModel)]="username" required autocomplete="username" placeholder="Enter your email or username" />

          <label for="password">Password</label>
          <input id="password" name="password" [(ngModel)]="password" required type="password" autocomplete="current-password" placeholder="Enter your password" />

          <button type="submit" [disabled]="isLoading || !loginForm.form.valid">{{ isLoading ? 'Signing In...' : 'Sign In' }}</button>
        </form>

        <a class="link" *ngIf="showSetupLink" routerLink="/signup">Create the first admin account</a>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
    }
    .auth-page {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      overflow: auto;
      background:
        radial-gradient(circle at 10% 20%, rgba(53, 109, 255, 0.2), transparent 35%),
        radial-gradient(circle at 90% 80%, rgba(10, 187, 181, 0.2), transparent 35%),
        linear-gradient(140deg, #071229, #10213f 52%, #0f2e3f);
      font-family: 'Poppins', 'Segoe UI', sans-serif;
    }
    .auth-card {
      width: min(460px, 100%);
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(6px);
      padding: 36px;
      box-shadow: 0 20px 40px rgba(2, 12, 35, 0.35);
    }
    .brand {
      color: #1a4fcf;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    h1 {
      margin: 0;
      color: #102244;
      font-size: 30px;
      font-family: 'Space Grotesk', 'Segoe UI', sans-serif;
    }
    .subtitle {
      margin: 10px 0 22px;
      color: #4f5f7c;
      font-size: 14px;
    }
    .auth-form { display: grid; gap: 10px; }
    label { font-weight: 600; color: #123055; font-size: 13px; }
    input {
      border: 1px solid #cdd5e6;
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 14px;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input:focus {
      outline: none;
      border-color: #1c5df0;
      box-shadow: 0 0 0 3px rgba(28, 93, 240, 0.2);
    }
    button {
      margin-top: 10px;
      border: none;
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 14px;
      font-weight: 700;
      color: #fff;
      cursor: pointer;
      background: linear-gradient(135deg, #1c5df0, #0db3ae);
      transition: transform 0.15s, opacity 0.2s;
    }
    button:hover:not(:disabled) { transform: translateY(-1px); }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .alert {
      margin-bottom: 14px;
      color: #a62020;
      background: #ffe8e8;
      border: 1px solid #f9b6b6;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 13px;
    }
    .link {
      display: inline-block;
      margin-top: 14px;
      color: #1c5df0;
      text-decoration: none;
      font-weight: 600;
      font-size: 13px;
    }
    .link:hover { text-decoration: underline; }
  `]
})
export class SigninComponent implements OnInit {
  username = '';
  password = '';
  errorMessage = '';
  isLoading = false;
  showSetupLink = false;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.authService.getBootstrapStatus().subscribe({
      next: (status) => {
        this.showSetupLink = status.requiresAdminSignup;
        if (status.requiresAdminSignup) {
          this.router.navigateByUrl('/signup');
        }
      }
    });
  }

  signIn(): void {
    this.errorMessage = '';
    this.isLoading = true;

    this.authService.signIn(this.username.trim(), this.password).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigateByUrl('/');
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.status === 401 ? 'Invalid username or password.' : 'Unable to sign in right now. Please try again.';
      }
    });
  }
}
