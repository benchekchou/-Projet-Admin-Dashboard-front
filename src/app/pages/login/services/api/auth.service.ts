import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { environment } from 'src/environments/environment';

type RoleIdentifier =
  | 'SUPERADMIN'
  | 'ADMIN'
  | 'MANAGER'
  | 'VIEWER'
  | string;

type JwtPayload = {
  exp?: number;
  role?: unknown;
  roles?: unknown;
  authority?: unknown;
  authorities?: unknown;
  user?: {
    role?: unknown;
    roles?: unknown;
  };
  data?: {
    user?: {
      role?: unknown;
      roles?: unknown;
    };
  };
  [key: string]: unknown;
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);
  private cachedRole: RoleIdentifier | null = null;

  async signOut(): Promise<void> {
    // Placeholder for native sign-out workflow if required later.
  }

  login(data: any): Observable<any> {
    return this.http.post<{
      success?: boolean;
      message?: string;
      user?: unknown;
      token?: string;
      data?: {
        user?: unknown;
        token?: string;
      };
    }>(`${this.apiUrl}/auth/login`, data);
  }

  verifyCode(code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/verfieCode`, { code }).pipe(
      tap((response: any) => {
        if (response?.success && response?.token) {
          this.saveToken(response.token);
        }
      }),
    );
  }

  saveToken(token: string): void {
    this.cachedRole = null;

    try {
      localStorage.setItem('token', token);
    } catch {}
    try {
      sessionStorage.setItem('token', token);
    } catch {}
    try {
      localStorage.setItem('authToken', token);
    } catch {}
  }

  removeToken(): void {
    this.cachedRole = null;

    try {
      localStorage.removeItem('token');
    } catch {}
    try {
      sessionStorage.removeItem('token');
    } catch {}
    try {
      localStorage.removeItem('authToken');
    } catch {}
  }

  resendCode(): Observable<{ success: boolean; message?: string }> {
    return this.http.post<{ success: boolean; message?: string }>(
      `${this.apiUrl}/auth/resendCode`,
      {},
    );
  }

  isConnect(): Observable<{ isConnect: boolean }> {
    return this.http.get<{ isConnect: boolean }>(`${this.apiUrl}/auth/isConnect`);
  }

  getProfileById(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/auth/profile/${id}`);
  }

  verifyJwtToken(token?: string): Observable<{
    success?: boolean;
    valid: boolean;
    decoded?: any;
    message?: string;
    email?: string;
  }> {
    const bearer =
      token || sessionStorage.getItem('token') || localStorage.getItem('token') || '';
    const useBody = !!token;
    const headers: Record<string, string> = {};

    if (!useBody && bearer) {
      headers['Authorization'] = `Bearer ${bearer}`;
    }

    return this.http.post<{
      success?: boolean;
      valid: boolean;
      decoded?: any;
      message?: string;
      email?: string;
    }>(
      `${this.apiUrl}/auth/verify-token`,
      useBody ? { token: bearer } : {},
      { headers },
    );
  }

  verifyToken(token: string): Observable<{ valid: boolean; message?: string; email?: string }> {
    return this.http.post<{ valid: boolean; message?: string; email?: string }>(
      `${this.apiUrl}/auth/verifyToken`,
      { token },
    );
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    const decoded = this.decodeToken();
    if (decoded?.exp && decoded.exp * 1000 < Date.now()) {
      this.removeToken();
      return false;
    }

    return true;
  }

  signupAdmin(payload: { password: string }, token?: string): Observable<{
    success: boolean;
    message?: string;
  }> {
    const bearer =
      token || sessionStorage.getItem('token') || localStorage.getItem('token') || '';
    const headers = bearer
      ? new HttpHeaders({ Authorization: `Bearer ${bearer}` })
      : new HttpHeaders();

    return this.http.post<{ success: boolean; message?: string }>(
      `${this.apiUrl}/admin/signupAdmin`,
      payload,
      { headers },
    );
  }

  getToken(): string {
    const fromLocal = localStorage.getItem('token');
    if (fromLocal) {
      return fromLocal;
    }
    const fromSession = sessionStorage.getItem('token');
    if (fromSession) {
      return fromSession;
    }
    const legacy = localStorage.getItem('authToken');
    return legacy ? legacy : '';
  }

  activeCompte(token: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/activateCompte/${token}`);
  }

  decodeToken(): JwtPayload | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    try {
      return jwtDecode<JwtPayload>(token);
    } catch (error) {
      console.log('Erreur decodage JWT : ', error);
      return null;
    }
  }

  verfieTOkenReset(token: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/verfieTokenReset`, { token });
  }

  getUserRole(): RoleIdentifier | null {
    if (this.cachedRole) {
      return this.cachedRole;
    }

    const decoded = this.decodeToken();
    const roleFromToken = this.extractRoleFromPayload(decoded);
    if (roleFromToken) {
      this.cachedRole = roleFromToken;
      return roleFromToken;
    }

    const roleFromStorage = this.readRoleFromStoredUser();
    if (roleFromStorage) {
      this.cachedRole = roleFromStorage;
      return roleFromStorage;
    }

    return null;
  }

  hasRole(role: RoleIdentifier): boolean {
    return this.hasAnyRole([role]);
  }

  hasAnyRole(roles: ReadonlyArray<RoleIdentifier>): boolean {
    const currentRole = this.getUserRole();
    if (!currentRole) {
      return false;
    }

    const normalizedCurrent = this.normalizeRole(currentRole);
    if (!normalizedCurrent) {
      return false;
    }

    return roles
      .map((role) => this.normalizeRole(role))
      .filter((role): role is string => !!role)
      .includes(normalizedCurrent);
  }

  private extractRoleFromPayload(payload: JwtPayload | null): RoleIdentifier | null {
    if (!payload) {
      return null;
    }

    const candidates: unknown[] = [
      payload.role,
      this.firstFromUnknown(payload.roles),
      payload.authority,
      this.firstFromUnknown(payload.authorities),
      payload.user?.role,
      this.firstFromUnknown(payload.user?.roles),
      payload.data?.user?.role,
      this.firstFromUnknown(payload.data?.user?.roles),
    ];

    for (const candidate of candidates) {
      const normalized = this.normalizeRole(candidate);
      if (normalized) {
        return normalized;
      }
    }

    return null;
  }

  private readRoleFromStoredUser(): RoleIdentifier | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const storageCandidates: Array<[Storage, string[]]> = [
      [window.sessionStorage, ['user', 'currentUser']],
      [window.localStorage, ['user', 'currentUser', 'authUser']],
    ];

    for (const [storage, keys] of storageCandidates) {
      for (const key of keys) {
        try {
          const raw = storage.getItem(key);
          if (!raw) {
            continue;
          }
          const parsed = JSON.parse(raw);
          const normalized =
            this.normalizeRole(parsed?.role) ??
            this.normalizeRole(this.firstFromUnknown(parsed?.roles));
          if (normalized) {
            return normalized;
          }
        } catch {
          continue;
        }
      }
    }

    return null;
  }

  private normalizeRole(role: unknown): string | null {
    if (typeof role === 'string' && role.trim().length > 0) {
      return role.trim().toUpperCase();
    }
    return null;
  }

  private firstFromUnknown(value: unknown): unknown {
    if (Array.isArray(value) && value.length > 0) {
      return value[0];
    }
    return null;
  }
}
