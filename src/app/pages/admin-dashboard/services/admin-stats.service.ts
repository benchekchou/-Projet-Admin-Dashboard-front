import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { StorageService } from '../../../core/services/storage.service';
import {
  StatsOverviewData,
  StatsOverviewResponse,
} from '../../admin-dashboard/models/stats.model';

export interface StatsOverview {
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  totalPacks: number;
  activePacks: number;
  totalPacksSold: number;
  totalRevenue: number;
  totalNftsMinted: number;
  totalRewardsGiven: number;
  earlyAccessUsers: number;
  lastUpdated: string;
}

export interface PackStats {
  packId: number;
  packName: string;
  packType: 'N1' | 'N2' | 'N3';
  totalSold: number;
  totalRevenue: number;
  averagePrice: number;
  lastSaleDate?: string;
  conversionRate: number;
}

export interface SlotStats {
  slotType: 'N1' | 'N2' | 'N3';
  totalSlots: number;
  activeSlots: number;
  usedSlots: number;
  totalBoosts: number;
  averageBoost: number;
  utilizationRate: number;
}

export interface UserStats {
  topBuyers: TopBuyer[];
  earlyAccessUsers: EarlyAccessUser[];
  userGrowth: UserGrowthData[];
  averageSpending: number;
  retentionRate: number;
}

export interface TopBuyer {
  userId: number;
  walletAddress: string;
  username?: string;
  totalSpent: number;
  packsPurchased: number;
  lastPurchaseDate: string;
}

export interface EarlyAccessUser {
  userId: number;
  walletAddress: string;
  username?: string;
  grantedDate: string;
  isActive: boolean;
}

export interface UserGrowthData {
  date: string;
  newUsers: number;
  totalUsers: number;
}

export interface RevenueStats {
  totalRevenue: number;
  monthlyRevenue: MonthlyRevenue[];
  revenueByPackType: RevenueByPackType[];
  averageOrderValue: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  packsSold: number;
}

export interface RevenueByPackType {
  packType: 'N1' | 'N2' | 'N3';
  revenue: number;
  percentage: number;
}

@Injectable({
  providedIn: 'root',
})
export class AdminStatsService {
  private readonly apiUrl = `${environment.apiUrl}/admin`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getStatsOverviewData(): Observable<StatsOverviewResponse> {
    return this.http.get<StatsOverviewResponse>(`${this.apiUrl}/stats/`, {
      headers: this.getHeaders(),
    });
  }

  getPacksStats(): Observable<PackStats[]> {
    return this.http.get<PackStats[]>(`${this.apiUrl}/stats/packs`, {
      headers: this.getHeaders(),
    });
  }

  getPackStatsById(packId: number): Observable<PackStats> {
    return this.http.get<PackStats>(`${this.apiUrl}/stats/packs/${packId}`, {
      headers: this.getHeaders(),
    });
  }

  getSlotsStats(): Observable<SlotStats[]> {
    return this.http.get<SlotStats[]>(`${this.apiUrl}/stats/slots`, {
      headers: this.getHeaders(),
    });
  }

  getUsersStats(): Observable<UserStats> {
    return this.http.get<UserStats>(`${this.apiUrl}/stats/users`, {
      headers: this.getHeaders(),
    });
  }

  getRevenueStats(): Observable<RevenueStats> {
    return this.http.get<RevenueStats>(`${this.apiUrl}/stats/revenue`, {
      headers: this.getHeaders(),
    });
  }

  getStatsByDateRange(
    startDate: string,
    endDate: string,
  ): Observable<StatsOverviewData> {
    return this.http.get<StatsOverviewData>(
      `${this.apiUrl}/stats/range`,
      {
        headers: this.getHeaders(),
        params: {
          start: startDate,
          end: endDate,
        },
      },
    );
  }

  private getHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }
}
