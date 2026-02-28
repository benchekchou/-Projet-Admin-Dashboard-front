import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Slot } from '../pages/admin-dashboard/models/slot.model';
import { StorageService } from '../core/services/storage.service';

@Injectable({
  providedIn: 'root',
})
export class SlotsService {
  private readonly apiUrl = `${environment.apiUrl}/admin`;
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  getAllSlots(): Observable<Slot[]> {
    return this.http.get<Slot[]>(`${this.apiUrl}/slots`, {
      headers: this.getAuthHeaders(),
    });
  }

  addSlot(payload: Slot): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/addSlot`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  updateSlot(id: number, payload: Slot): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/${id}/update`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  deleteSlot(id: number): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}/delete`, {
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
