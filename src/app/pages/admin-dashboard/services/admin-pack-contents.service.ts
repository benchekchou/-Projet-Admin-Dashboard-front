import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PackContent, UpdatePackContentRequest } from '../models/pack.model';
import { StorageService } from '../../../core/services/storage.service';

export interface CreatePackContentRequest {
  packId: number;
  slotId: number;
  nftId?: number;
  boostId?: number;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class AdminPackContentsService {
  private readonly apiUrl = `${environment.apiUrl}/admin`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getPackContents(packId: number): Observable<PackContent[]> {
    return this.http.get<PackContent[]>(
      `${this.apiUrl}/packs/pack-contents`,
      {
        headers: this.getHeaders(),
        params: { packId: String(packId) },
      },
    );
  }

  getAllPackContents(): Observable<PackContent[]> {
    return this.http.get<PackContent[]>(
      `${this.apiUrl}/pack-contents`,
      { headers: this.getHeaders() },
    );
  }

  getPackContentById(id: number): Observable<PackContent> {
    return this.http.get<PackContent>(
      `${this.apiUrl}/pack-contents/${id}`,
      { headers: this.getHeaders() },
    );
  }

  createPackContent(
    contentData: CreatePackContentRequest,
  ): Observable<PackContent> {
    return this.http.post<PackContent>(
      `${this.apiUrl}/addPackContents`,
      contentData,
      { headers: this.getHeaders() },
    );
  }

  updatePackContent(
    id: number,
    contentData: UpdatePackContentRequest,
  ): Observable<PackContent> {
    return this.http.put<PackContent>(
      `${this.apiUrl}/pack-contents/${id}`,
      contentData,
      { headers: this.getHeaders() },
    );
  }

  deletePackContent(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/pack-contents/${id}`,
      { headers: this.getHeaders() },
    );
  }

  createMultiplePackContents(
    contentsData: CreatePackContentRequest[],
  ): Observable<PackContent[]> {
    return this.http.post<PackContent[]>(
      `${this.apiUrl}/pack-contents/bulk`,
      contentsData,
      { headers: this.getHeaders() },
    );
  }

  updatePackContentsByPack(
    packId: number,
    contentsData: UpdatePackContentRequest[],
  ): Observable<PackContent[]> {
    return this.http.put<PackContent[]>(
      `${this.apiUrl}/pack-contents/pack/${packId}`,
      contentsData,
      { headers: this.getHeaders() },
    );
  }

  getPackContentStats(packId: number): Observable<unknown> {
    return this.http.get(
      `${this.apiUrl}/pack-contents/stats`,
      {
        headers: this.getHeaders(),
        params: { packId: String(packId) },
      },
    );
  }

  getAvailableNfts(): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.apiUrl}/nfts/available`,
      { headers: this.getHeaders() },
    );
  }

  getAvailableBoosts(): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.apiUrl}/boosts/available`,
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
}
