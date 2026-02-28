import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoggerService } from './logger.service';
import { StorageService } from './storage.service';

export interface AuthUser {
  id: number;
  email: string;
  role: string;
  first_name?: string;
  last_name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  user?: AuthUser;
  token?: string;
  data?: {
    user?: AuthUser;
    token?: string;
  };
}

export interface VerifyCodeResponse {
  success: boolean;
  message?: string;
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
    isActive: boolean;
    twofa_secret?: string;
    twofa_secret_createdAt?: string;
    created_at: string;
    updated_at: string;
  };
  token?: string;
}

export interface SignupAdminRequest {
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class UnifiedAuthService {
  private readonly apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);
  private readonly logger = inject(LoggerService);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);

  private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  readonly currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  readonly isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor() {
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    const token = this.getToken();
    const user = this.getStoredUser();

    if (token && user) {
      this.currentUserSubject.next(user);
      this.isAuthenticatedSubject.next(true);
      this.logger.info('Auth state restored', { userId: user.id });
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    this.logger.info('Login attempt', { email: credentials.email });

    return this.http
      .post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials)
      .pipe(
        tap((response) => {
          this.logger.info('Login response received', { success: response.success });
        }),
      );
  }

  verifyCode(code: string): Observable<VerifyCodeResponse> {
    this.logger.info('Verifying 2FA code');

    return this.http
      .post<VerifyCodeResponse>(`${this.apiUrl}/auth/verfieCode`, { code })
      .pipe(
        tap((response) => {
          if (response.success) {
            this.logger.info('2FA verification succeeded');
            if (response.token) {
              this.storage.setToken(response.token);
            }
            if (response.user) {
              this.storage.setUser(response.user);
              this.currentUserSubject.next(response.user);
            }
            this.isAuthenticatedSubject.next(true);
          }
        }),
      );
  }

  resendCode(): Observable<VerifyCodeResponse> {
    this.logger.info('Requesting 2FA code resend');
    return this.http.post<VerifyCodeResponse>(`${this.apiUrl}/auth/resendCode`, {});
  }

  isConnect(): Observable<{ isConnect: boolean }> {
    return this.http.get<{ isConnect: boolean }>(`${this.apiUrl}/auth/isConnect`);
  }

  signupAdmin(data: SignupAdminRequest): Observable<unknown> {
    const headers = this.getAuthHeaders();

    return this.http.post(`${this.apiUrl}/signupAdmin`, data, { headers }).pipe(
      tap(() => {
        this.logger.info('Admin signup succeeded');
      }),
    );
  }

  verifyJwtToken(token?: string): Observable<unknown> {
    const headers = token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : this.getAuthHeaders();

    return this.http.post(`${this.apiUrl}/auth/verify-token`, {}, { headers });
  }

  loadProfile(userId: number): Observable<AuthUser> {
    return this.http
      .get<{ user: AuthUser }>(`${this.apiUrl}/auth/profile/${userId}`)
      .pipe(
        map((response) => response.user),
        tap((user) => {
          this.currentUserSubject.next(user);
          this.storeUser(user);
        }),
      );
  }

  logout(): void {
    this.logger.info('User logout triggered');

    this.removeToken();
    this.removeUser();

    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);

    this.router.navigate(['/login/auth']);
  }

  setToken(token: string): void {
    this.storage.setToken(token);
  }

  getToken(): string | null {
    return this.storage.getToken();
  }

  removeToken(): void {
    this.storage.removeToken();
  }

  private storeUser(user: AuthUser): void {
    this.storage.setUser(user);
  }

  private getStoredUser(): AuthUser | null {
    return this.storage.getUser<AuthUser>();
  }

  private removeUser(): void {
    this.storage.removeUser();
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`,
      'Content-Type': 'application/json',
    });
  }

  get currentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  hasRole(role: string): boolean {
    const user = this.currentUser;
    return !!user && user.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole('admin');
  }
}
