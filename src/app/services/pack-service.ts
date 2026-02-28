import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AddPackContentRequest,
  AddPackRequest,
  PackResponse,
} from '../pages/admin-dashboard/models/pack.model';
import { environment } from 'src/environments/environment';
import { StorageService } from '../core/services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class PackService {
  private readonly apiUrl = `${environment.apiUrl}/packs/admin`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getPacks(): Observable<PackResponse> {
    return this.http.get<PackResponse>(`${this.apiUrl}/list`, {
      headers: this.getAuthHeaders(),
    });
  }

  addPack(payload: AddPackRequest): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/addPack`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  updatePack(id: number, payload: AddPackRequest): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/${id}/update`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  activatePack(id: number): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${id}/activate`, {}, {
      headers: this.getAuthHeaders(),
    });
  }

  addPackContent(payload: AddPackContentRequest): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/addPackContent`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  updatePackContent(
    id: number,
    payload: AddPackContentRequest,
  ): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/pack-contents/${id}/update`, payload, {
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
