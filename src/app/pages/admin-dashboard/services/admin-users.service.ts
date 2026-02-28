import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { StorageService } from '../../../core/services/storage.service';
import {
  UserResponse,
  UserResponseAdmin,
} from '../../admin-dashboard/models/user.model';
import { UserDetailResponse } from '../../admin-dashboard/models/userDetails.model';

export interface User {
  id: string | number;
  walletAddress?: string;
  username?: string;
  email?: string;
  emailVerifiedAt?: string | null;
  displayName?: string;
  country?: string;
  isBlocked: boolean;
  isEarlyAccess?: boolean;
  createdAt: string;
  updatedAt: string;
  last_processus_bonus?: string | null;
  totalSpent?: number;
  packsPurchased?: number;
  nftsOwned?: number;
}

export interface UserPack {
  id: number;
  packId: number;
  packName: string;
  purchaseDate: string;
  price: number;
  status: 'active' | 'used' | 'expired';
}

export interface UserNft {
  id: number;
  nftId: number;
  nftName: string;
  nftImage: string;
  acquisitionDate: string;
  source: 'pack' | 'reward' | 'purchase';
}

export interface UserReward {
  id: number;
  type: 'nft' | 'boost' | 'early_access';
  description: string;
  value: string;
  grantedDate: string;
  isUsed: boolean;
}

export interface BlockUserRequest {
  isBlocked: boolean;
  reason?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AdminUsersService {
  private readonly apiUrl = `${environment.apiUrl}/admin`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getUserData(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.apiUrl}/users`, {
      headers: this.getHeaders(),
    });
  }

  getUserAdminData(): Observable<UserResponseAdmin> {
    return this.http.get<UserResponseAdmin>(`${this.apiUrl}/usersAdmin`, {
      headers: this.getHeaders(),
    });
  }

  getAdminLogs(id: number): Observable<unknown> {
    return this.http.get(`${this.apiUrl}/logs/${id}`, {
      headers: this.getHeaders(),
    });
  }

  getUserDetails(id: string | String): Observable<UserDetailResponse> {
    return this.http.get<UserDetailResponse>(
      `${this.apiUrl}/users/${id}/details`,
      { headers: this.getHeaders() },
    );
  }

  blockAndDeblockUser(
    userId: string | String,
  ): Observable<{ success: boolean; message: string }> {
    return this.http.patch<{ success: boolean; message: string }>(
      `${this.apiUrl}/${userId}/block`,
      {},
      { headers: this.getHeaders() },
    );
  }

  blockAndDeblockAdmin(
    adminId: string | number,
  ): Observable<{ success: boolean; message: string }> {
    return this.http.patch<{ success: boolean; message: string }>(
      `${this.apiUrl}/admins/${adminId}/block`,
      {},
      { headers: this.getHeaders() },
    );
  }

  getUserNfts(userId: number): Observable<UserNft[]> {
    return this.http.get<UserNft[]>(`${this.apiUrl}/user-nfts/list`, {
      headers: this.getHeaders(),
      params: { userId: String(userId) },
    });
  }

  getAllUserNfts(): Observable<UserNft[]> {
    return this.http.get<UserNft[]>(`${this.apiUrl}/user-nfts/list`, {
      headers: this.getHeaders(),
    });
  }

  createAdmin(payload: {
    email: string;
    role: string;
  }): Observable<{ success: boolean; message?: string; warning?: string; data?: { id: number; email: string; role: string } }> {
    const payloadForApi = {
      email: payload.email,
      role: this.mapRole(payload.role),
    };
    return this.http.post<{ success: boolean; message?: string; warning?: string; data?: { id: number; email: string; role: string } }>(
      `${this.apiUrl}/createAdmin`,
      payloadForApi,
      { headers: this.getHeaders() },
    );
  }

  updateAdminRole(
    adminId:  number,
    role: string,
  ): Observable<{ success: boolean; message?: string }> {
    return this.http.patch<{ success: boolean; message?: string }>(
      `${this.apiUrl}/users/${adminId}/role`,
      { role },
      { headers: this.getHeaders() },
    );
  }

  private getHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }

  private mapRole(role: string): string {
    // Adapter les rôles UI vers API
    if (role === 'invité') return 'viewer';
    return role;
  }
}
