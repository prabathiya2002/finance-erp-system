import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="badge">System Setup</div>
        <h1>Create Admin Account</h1>
        <p class="subtitle">Only the first administrator can sign up here. After setup, admins create all other users with roles.</p>

        <div class="alert" *ngIf="message">{{ message }}</div>

        <form (ngSubmit)="signUp()" #signupForm="ngForm" class="auth-form" *ngIf="canSignUp">
          <label for="fullName">Full Name</label>
          <input id="fullName" name="fullName" [(ngModel)]="fullName" required placeholder="Finance Administrator" />

          <label for="email">Email</label>
          <input id="email" name="email" type="email" [(ngModel)]="email" required autocomplete="email" placeholder="admin@company.com" />

          <label for="password">Password</label>
          <input id="password" name="password" type="password" [(ngModel)]="password" required minlength="6" autocomplete="new-password" placeholder="At least 6 characters" />

          <button type="submit" [disabled]="isLoading || !signupForm.form.valid">{{ isLoading ? 'Creating...' : 'Create Admin Account' }}</button>
        </form>

        <a class="link" routerLink="/signin">Back to sign in</a>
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
        radial-gradient(circle at 18% 16%, rgba(255, 147, 70, 0.25), transparent 33%),
        radial-gradient(circle at 84% 78%, rgba(31, 169, 198, 0.22), transparent 36%),
        linear-gradient(130deg, #1f283a, #162a50 50%, #144a4f);
      font-family: 'Poppins', 'Segoe UI', sans-serif;
    }
    .auth-card {
      width: min(500px, 100%);
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(6px);
      padding: 34px;
      box-shadow: 0 18px 38px rgba(4, 15, 34, 0.35);
    }
    .badge {
      display: inline-block;
      margin-bottom: 10px;
      padding: 4px 10px;
      border-radius: 999px;
      background: #ecefff;
      color: #2d4fd3;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    h1 {
      margin: 0;
      color: #102244;
      font-family: 'Space Grotesk', 'Segoe UI', sans-serif;
      font-size: 30px;
    }
    .subtitle {
      margin: 10px 0 22px;
      color: #4d607e;
      font-size: 14px;
    }
    .auth-form { display: grid; gap: 10px; }
    label { font-weight: 600; color: #193559; font-size: 13px; }
    input {
      border: 1px solid #ccd5e7;
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 14px;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input:focus {
      outline: none;
      border-color: #2d4fd3;
      box-shadow: 0 0 0 3px rgba(45, 79, 211, 0.2);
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
      background: linear-gradient(135deg, #2d4fd3, #f58a2f);
      transition: transform 0.15s, opacity 0.2s;
    }
    button:hover:not(:disabled) { transform: translateY(-1px); }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .alert {
      margin-bottom: 14px;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 13px;
      background: #edf8ff;
      color: #1b4c7c;
      border: 1px solid #c8e5fb;
    }
    .link {
      display: inline-block;
      margin-top: 14px;
      color: #2d4fd3;
      text-decoration: none;
      font-weight: 600;
      font-size: 13px;
    }
    .link:hover { text-decoration: underline; }
  `]
})
export class SignupComponent implements OnInit {
  fullName = '';
  email = '';
  password = '';

  message = '';
  isLoading = false;
  canSignUp = true;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.authService.getBootstrapStatus().subscribe({
      next: (status) => {
        this.canSignUp = status.requiresAdminSignup;
        if (!status.requiresAdminSignup) {
          this.message = 'Admin account is already configured. Please sign in.';
        }
      },
      error: () => {
        this.message = 'Unable to check setup status. Please try again.';
      }
    });
  }

  signUp(): void {
    this.message = '';
    this.isLoading = true;

    this.authService.signUpAdmin({
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        this.isLoading = false;
        this.message = 'Admin account created. Sign in with your email and password.';
        this.router.navigateByUrl('/signin');
      },
      error: (error) => {
        this.isLoading = false;
        this.message = error?.error?.message || 'Unable to create admin account.';
      }
    });
  }
}
