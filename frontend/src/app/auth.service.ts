import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap } from 'rxjs/operators';
import { catchError } from 'rxjs/operators';

export interface UserInfo {
  username: string;
  roles: string[];
  canEdit: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api/auth';
  private currentUserSubject = new BehaviorSubject<UserInfo | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  public authenticated$ = new BehaviorSubject<boolean>(this.hasStoredAuth());

  constructor(private http: HttpClient) {
    if (this.hasStoredAuth()) { 
      this.loadCurrentUser();
    }
  }

  getBootstrapStatus(): Observable<{ requiresAdminSignup: boolean; hasUsers: boolean }> {
    return this.http.get<{ requiresAdminSignup: boolean; hasUsers: boolean }>(`${this.apiUrl}/bootstrap-status`);
  }

  signUpAdmin(payload: { email: string; password: string; fullName?: string; username?:  string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/signup`, payload);
  }

  signIn(username: string, password: string): Observable<UserInfo> {
    const authHeader = 'Basic ' + btoa(`${username}:${password}`);
    sessionStorage.setItem('authHeader', authHeader);

    return this.http.get<UserInfo>(`${this.apiUrl}/me`).pipe(
      tap((user) => {
        this.currentUserSubject.next(user);
        this.authenticated$.next(true);
      }),
      catchError((error) => {
        this.signOut();
        return throwError(() => error);
      })
    );
  }

  signOut(): void {
    sessionStorage.removeItem('authHeader');
    this.currentUserSubject.next(null);
    this.authenticated$.next(false);
  }

  isAuthenticated(): boolean {
    return this.authenticated$.value && this.hasStoredAuth();
  }

  loadCurrentUser(): void {
    this.http.get<UserInfo>(`${this.apiUrl}/me`).subscribe({
      next: (user) => {
        this.currentUserSubject.next(user);
        this.authenticated$.next(true);
      },
      error: () => this.signOut()
    });
  }

  getCurrentUser(): Observable<UserInfo> {
    return this.http.get<UserInfo>(`${this.apiUrl}/me`).pipe(
      tap((user) => {
        this.currentUserSubject.next(user);
        this.authenticated$.next(true);
      }),
      catchError((error) => {
        this.signOut();
        return throwError(() => error);
      })
    );
  }

  canEdit(): boolean {
    const user = this.currentUserSubject.value;
    return !!user?.canEdit;
  }

  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return !!user?.roles?.includes('ROLE_ADMIN') || !!user?.roles?.includes('ROLE_SYSTEM_ADMIN');
  }

  getUsername(): string {
    const user = this.currentUserSubject.value;
    return user?.username || '';
  }

  private hasStoredAuth(): boolean {
    return !!sessionStorage.getItem('authHeader');
  }
}
