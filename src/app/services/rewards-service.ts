import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { StorageService } from '../core/services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class RewardsService {
  private readonly apiUrl = `${environment.apiUrl}/packs/rewards/admin/user-rewards`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getAllRewards(): Observable<unknown> {
    return this.http.get(`${this.apiUrl}/list`, {
      headers: this.getAuthHeaders(),
    });
  }

  getNftRewards(): Observable<unknown> {
    return this.http.get(`${this.apiUrl}/give-nft`, {
      headers: this.getAuthHeaders(),
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.storage.getToken() ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
}
