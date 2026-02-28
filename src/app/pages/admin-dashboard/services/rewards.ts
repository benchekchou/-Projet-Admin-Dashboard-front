import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { StorageService } from '../../../core/services/storage.service';

export interface Reward {
  id: number;
  userId: number;
  userWalletAddress: string;
  type: 'nft' | 'boost' | 'early_access';
  description: string;
  value: string;
  grantedDate: string;
  isUsed: boolean;
  grantedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface GiveNftRequest {
  userId: number;
  nftId: number;
  description?: string;
}

export interface GiveBoostRequest {
  userId: number;
  boostType: string;
  boostValue: number;
  description?: string;
}

export interface GiveEarlyAccessRequest {
  userId: number;
  description?: string;
}

export interface RewardUserSummary {
  id: string;
  email: string | null;
  emailVerifiedAt?: string | null;
  displayName: string;
  country: string;
  isBlock: boolean;
  createdAt: string;
  updatedAt: string;
  last_processus_bonus?: string | null;
}

export interface UserReward {
  id: number;
  reward_type: 'nft' | 'boost' | 'early_access';
  reward_value: string;
  user_id: string;
  claimed: boolean;
  generated_at: string;
  updated_at: string;
  status?: string;
  user?: RewardUserSummary;
}

export interface UserRewardsResponse {
  success: boolean;
  rewards: UserReward[];
}

@Injectable({
  providedIn: 'root',
})
export class AdminRewardsService {
  private readonly apiUrl = `${environment.apiUrl}/admin`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getRewardsList(): Observable<UserReward[]> {
    return this.http
      .get<UserRewardsResponse>(`${this.apiUrl}/rewards/user-rewards/list`, {
        headers: this.getHeaders(),
      })
      .pipe(map((response) => response?.rewards ?? []));
  }

  getRewardsByType(type: 'nft' | 'boost' | 'early_access'): Observable<UserReward[]> {
    return this.http
      .get<UserRewardsResponse>(`${this.apiUrl}/rewards/user-rewards/list`, {
        headers: this.getHeaders(),
        params: { type },
      })
      .pipe(map((response) => response?.rewards ?? []));
  }

  getRewardsByUser(userId: string | number): Observable<UserReward[]> {
    return this.http
      .get<UserRewardsResponse>(`${this.apiUrl}/rewards/user-rewards/list`, {
        headers: this.getHeaders(),
        params: { userId: String(userId) },
      })
      .pipe(map((response) => response?.rewards ?? []));
  }

  giveNft(nftData: GiveNftRequest): Observable<Reward> {
    return this.http.post<Reward>(
      `${this.apiUrl}/rewards/give-nft`,
      nftData,
      { headers: this.getHeaders() },
    );
  }

  giveBoost(boostData: GiveBoostRequest): Observable<Reward> {
    return this.http.post<Reward>(
      `${this.apiUrl}/rewards/give-boost`,
      boostData,
      { headers: this.getHeaders() },
    );
  }

  giveEarlyAccess(
    earlyAccessData: GiveEarlyAccessRequest,
  ): Observable<Reward> {
    return this.http.post<Reward>(
      `${this.apiUrl}/rewards/give-early-access`,
      earlyAccessData,
      { headers: this.getHeaders() },
    );
  }

  updateRewardStatus(id: number, isUsed: boolean): Observable<Reward> {
    return this.http.patch<Reward>(
      `${this.apiUrl}/rewards/${id}/status`,
      { isUsed },
      { headers: this.getHeaders() },
    );
  }

  deleteReward(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/rewards/${id}`, {
      headers: this.getHeaders(),
    });
  }

  private getHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }
}
